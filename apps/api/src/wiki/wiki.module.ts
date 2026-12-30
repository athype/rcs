import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AdminWikiController } from "./admin-wiki.controller";
import { WikiController } from "./wiki.controller";
import { WikiService } from "./wiki.service";

@Module({
  imports: [AuthModule],
  controllers: [WikiController, AdminWikiController],
  providers: [WikiService],
  exports: [WikiService],
})
export class WikiModule {}
