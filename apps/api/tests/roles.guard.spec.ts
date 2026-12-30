import { ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ExecutionContextHost } from "@nestjs/core/helpers/execution-context-host";
import { describe, expect, it, vi } from "vite-plus/test";
import type { AppRole } from "../src/auth/auth.types";
import { RolesGuard } from "../src/auth/guards/roles.guard";

class DummyController {}

function dummyHandler() {
  return undefined;
}

function createContext(roles: Array<AppRole>): ExecutionContextHost {
  return new ExecutionContextHost([{ user: { roles } }], DummyController, dummyHandler);
}

describe("RolesGuard", () => {
  it("allows users who possess a required role", () => {
    const reflector = new Reflector();
    vi.spyOn(reflector, "getAllAndOverride").mockReturnValue(["admin"]);
    const guard = new RolesGuard(reflector);

    expect(guard.canActivate(createContext(["admin", "member"]))).toBe(true);
  });

  it("throws ForbiddenException when user lacks required role", () => {
    const reflector = new Reflector();
    vi.spyOn(reflector, "getAllAndOverride").mockReturnValue(["admin"]);
    const guard = new RolesGuard(reflector);

    expect(() => guard.canActivate(createContext(["member"]))).toThrow(ForbiddenException);
  });
});
