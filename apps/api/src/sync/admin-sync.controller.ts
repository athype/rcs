import { Body, Controller, Get, Inject, Post, UseGuards } from "@nestjs/common";
import { RequireRoles } from "../auth/decorators/require-roles.decorator";
import { RolesGuard } from "../auth/guards/roles.guard";
import { SessionAuthGuard } from "../auth/guards/session-auth.guard";
import { CocSyncService } from "./coc-sync.service";
import { RedditWikiSyncService } from "./reddit-wiki-sync.service";

function parseReason(body: unknown): string {
  if (typeof body === "object" && body !== null && "reason" in body) {
    return typeof body.reason === "string" ? body.reason : "";
  }
  return "";
}

@Controller("admin/sync")
@UseGuards(SessionAuthGuard, RolesGuard)
@RequireRoles("admin")
export class AdminSyncController {
  constructor(
    @Inject(CocSyncService) private readonly cocSync: CocSyncService,
    @Inject(RedditWikiSyncService) private readonly redditSync: RedditWikiSyncService,
  ) {}

  @Get("status")
  getStatus() {
    return this.redditSync.getStatus();
  }

  @Post("coc")
  runCocSync() {
    return this.cocSync.syncAllClans();
  }

  @Post("reddit")
  pushToReddit(@Body() body: unknown) {
    return this.redditSync.pushToReddit(parseReason(body));
  }
}
