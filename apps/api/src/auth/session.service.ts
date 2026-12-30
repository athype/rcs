import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import type { CookieOptions } from "express";
import { AuthConfigService } from "./auth.config";
import type { OAuthIdentity, SessionUser } from "./auth.types";

export const SESSION_COOKIE_NAME = "rcs_session";
export const OAUTH_STATE_COOKIE_NAME = "rcs_oauth_state";
const STATE_TTL_MS = 10 * 60 * 1000;

export function readCookie(cookies: unknown, name: string): string | undefined {
  if (typeof cookies !== "object" || cookies === null) {
    return undefined;
  }
  for (const [key, value] of Object.entries(cookies)) {
    if (key === name && typeof value === "string") {
      return value;
    }
  }
  return undefined;
}

interface StoredOAuthState {
  nonce: string;
  provider: string;
  redirect: string;
  exp: number;
}

function isSessionUser(value: unknown): value is SessionUser {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (
    "provider" in value &&
    typeof value.provider === "string" &&
    "providerAccountId" in value &&
    typeof value.providerAccountId === "string" &&
    "username" in value &&
    typeof value.username === "string" &&
    "displayName" in value &&
    typeof value.displayName === "string" &&
    "roles" in value &&
    Array.isArray(value.roles) &&
    "exp" in value &&
    typeof value.exp === "number"
  );
}

function isStoredOAuthState(value: unknown): value is StoredOAuthState {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (
    "nonce" in value &&
    typeof value.nonce === "string" &&
    "provider" in value &&
    typeof value.provider === "string" &&
    "redirect" in value &&
    typeof value.redirect === "string" &&
    "exp" in value &&
    typeof value.exp === "number"
  );
}

@Injectable()
export class SessionService {
  constructor(@Inject(AuthConfigService) private readonly config: AuthConfigService) {}

  getSessionCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: "lax",
      secure: this.config.isProduction,
      path: "/",
      maxAge: this.config.sessionTtlSeconds * 1000,
    };
  }

  getStateCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: "lax",
      secure: this.config.isProduction,
      path: "/",
      maxAge: STATE_TTL_MS,
    };
  }

  getClearCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: "lax",
      secure: this.config.isProduction,
      path: "/",
    };
  }

  signSession(identity: OAuthIdentity, nowMs = Date.now()): string {
    const iat = Math.floor(nowMs / 1000);
    const exp = iat + this.config.sessionTtlSeconds;
    const payload: SessionUser = { ...identity, iat, exp };
    return this.signPayload(payload);
  }

  verifySession(token: string | undefined, nowMs = Date.now()): SessionUser | null {
    const payload = this.verifyPayload(token, isSessionUser);
    if (!payload) {
      return null;
    }
    if (payload.exp <= Math.floor(nowMs / 1000)) {
      return null;
    }
    return payload;
  }

  createOAuthState(provider: string, redirect: string, nowMs = Date.now()) {
    const nonce = randomBytes(24).toString("base64url");
    const state: StoredOAuthState = {
      nonce,
      provider,
      redirect,
      exp: nowMs + STATE_TTL_MS,
    };
    return { nonce, cookieValue: this.signPayload(state) };
  }

  verifyOAuthState(
    cookieValue: string | undefined,
    returnedNonce: string | undefined,
    provider: string,
    nowMs = Date.now(),
  ): { redirect: string } | null {
    if (!returnedNonce) {
      return null;
    }
    const stored = this.verifyPayload(cookieValue, isStoredOAuthState);
    if (!stored) {
      return null;
    }
    if (stored.provider !== provider || stored.exp <= nowMs) {
      return null;
    }
    if (!this.safeEqualStrings(stored.nonce, returnedNonce)) {
      return null;
    }
    return { redirect: stored.redirect };
  }

  private signPayload(payload: SessionUser | StoredOAuthState): string {
    const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const signature = this.computeSignature(encoded);
    return `${encoded}.${signature}`;
  }

  private verifyPayload<T extends SessionUser | StoredOAuthState>(
    token: string | undefined,
    guard: (value: unknown) => value is T,
  ): T | null {
    if (!token) {
      return null;
    }
    const dotIndex = token.indexOf(".");
    if (dotIndex <= 0) {
      return null;
    }
    const encoded = token.slice(0, dotIndex);
    const providedSig = token.slice(dotIndex + 1);
    const expectedSig = this.computeSignature(encoded);
    if (!this.safeEqualStrings(providedSig, expectedSig)) {
      return null;
    }
    try {
      const parsed: unknown = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
      return guard(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  private computeSignature(encoded: string): string {
    return createHmac("sha256", this.config.sessionSecret).update(encoded).digest("base64url");
  }

  private safeEqualStrings(a: string, b: string): boolean {
    const bufA = Buffer.from(a, "utf8");
    const bufB = Buffer.from(b, "utf8");
    if (bufA.length !== bufB.length) {
      return false;
    }
    return timingSafeEqual(bufA, bufB);
  }
}
