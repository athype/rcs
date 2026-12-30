import { Body, Controller, Inject, Param, Patch, Req, UseGuards } from "@nestjs/common";
import type { AuthenticatedRequest } from "../auth/auth.types";
import { RequireRoles } from "../auth/decorators/require-roles.decorator";
import { RolesGuard } from "../auth/guards/roles.guard";
import { SessionAuthGuard } from "../auth/guards/session-auth.guard";
import { parseUpdateWikiPageBody, WikiService } from "./wiki.service";

@Controller("admin/wiki")
@UseGuards(SessionAuthGuard, RolesGuard)
@RequireRoles("admin")
export class AdminWikiController {
  constructor(@Inject(WikiService) private readonly wiki: WikiService) {}

  @Patch(":slug")
  updatePage(@Param("slug") slug: string, @Body() body: unknown, @Req() req: AuthenticatedRequest) {
    const revisedBy = req.user?.username ?? req.user?.displayName ?? "moderator";
    return this.wiki.updatePage(slug, parseUpdateWikiPageBody(body), revisedBy);
  }
}
