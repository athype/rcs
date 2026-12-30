import { Controller, Get, Req, UseGuards } from "@nestjs/common";
import type { AuthenticatedRequest } from "../auth/auth.types";
import { RequireRoles } from "../auth/decorators/require-roles.decorator";
import { RolesGuard } from "../auth/guards/roles.guard";
import { SessionAuthGuard } from "../auth/guards/session-auth.guard";

@Controller("admin")
@UseGuards(SessionAuthGuard, RolesGuard)
@RequireRoles("admin")
export class AdminController {
  @Get("status")
  getStatus(@Req() req: AuthenticatedRequest) {
    return {
      ok: true,
      user: req.user,
    };
  }
}
