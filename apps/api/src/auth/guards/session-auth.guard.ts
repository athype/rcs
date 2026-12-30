import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import type { CanActivate, ExecutionContext } from "@nestjs/common";
import type { AuthenticatedRequest } from "../auth.types";
import { readCookie, SESSION_COOKIE_NAME, SessionService } from "../session.service";

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(@Inject(SessionService) private readonly sessions: SessionService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = readCookie(request.cookies, SESSION_COOKIE_NAME);
    const user = this.sessions.verifySession(token);
    if (!user) {
      throw new UnauthorizedException("Authentication required");
    }
    request.user = user;
    return true;
  }
}
