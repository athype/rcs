import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AdminSyncController } from "./admin-sync.controller";
import { CocSyncService } from "./coc-sync.service";
import { RedditWikiSyncService } from "./reddit-wiki-sync.service";

@Module({
  imports: [AuthModule],
  controllers: [AdminSyncController],
  providers: [CocSyncService, RedditWikiSyncService],
  exports: [CocSyncService, RedditWikiSyncService],
})
export class SyncModule {}
