import { Module } from "@nestjs/common";
import { AdminController } from "./admin/admin.controller";
import { AuthModule } from "./auth/auth.module";
import { HealthController } from "./health.controller";

@Module({
  imports: [AuthModule],
  controllers: [HealthController, AdminController],
})
export class AppModule {}
