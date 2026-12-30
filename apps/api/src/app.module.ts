import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { AdminController } from "./admin/admin.controller";
import { AuthModule } from "./auth/auth.module";
import { ClansModule } from "./clans/clans.module";
import { HealthController } from "./health.controller";
import { PrismaModule } from "./prisma/prisma.module";
import { SyncModule } from "./sync/sync.module";
import { WikiModule } from "./wiki/wiki.module";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    ClansModule,
    WikiModule,
    SyncModule,
  ],
  controllers: [HealthController, AdminController],
})
export class AppModule {}
