import { Body, Controller, Get, Inject, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import type { AuthenticatedRequest } from "../auth/auth.types";
import { RequireRoles } from "../auth/decorators/require-roles.decorator";
import { RolesGuard } from "../auth/guards/roles.guard";
import { SessionAuthGuard } from "../auth/guards/session-auth.guard";
import { parseUpdateWikiPageBody, WikiService } from "./wiki.service";

function moderatorName(req: AuthenticatedRequest): string {
  return req.user?.username ?? req.user?.displayName ?? "moderator";
}

@Controller("admin/wiki")
@UseGuards(SessionAuthGuard, RolesGuard)
@RequireRoles("admin")
export class AdminWikiController {
  constructor(@Inject(WikiService) private readonly wiki: WikiService) {}

  @Patch(":slug")
  updatePage(@Param("slug") slug: string, @Body() body: unknown, @Req() req: AuthenticatedRequest) {
    return this.wiki.updatePage(slug, parseUpdateWikiPageBody(body), moderatorName(req));
  }

  @Get(":slug/revisions")
  listRevisions(@Param("slug") slug: string) {
    return this.wiki.listRevisions(slug);
  }

  @Get(":slug/revisions/:revisionId")
  getRevision(@Param("slug") slug: string, @Param("revisionId") revisionId: string) {
    return this.wiki.getRevision(slug, revisionId);
  }

  @Post(":slug/revisions/:revisionId/restore")
  restoreRevision(
    @Param("slug") slug: string,
    @Param("revisionId") revisionId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.wiki.restoreRevision(slug, revisionId, moderatorName(req));
  }
}
