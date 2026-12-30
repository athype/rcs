import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AdminClansController } from "./admin-clans.controller";
import { ClansController } from "./clans.controller";
import { ClansService } from "./clans.service";

@Module({
  imports: [AuthModule],
  controllers: [ClansController, AdminClansController],
  providers: [ClansService],
  exports: [ClansService],
})
export class ClansModule {}
