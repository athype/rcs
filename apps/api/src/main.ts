import { existsSync } from "node:fs";
import { resolve } from "node:path";
import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";
import { AuthConfigService } from "./auth/auth.config";
import { ensureDatabaseUrl } from "./prisma/database-url";

const envPath = resolve(__dirname, "..", ".env");
if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}
ensureDatabaseUrl();

async function bootstrap(): Promise<void> {
  const logger = new Logger("Bootstrap");
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(AuthConfigService);

  app.set("trust proxy", 1);
  app.setGlobalPrefix("api");
  app.use(cookieParser());
  app.enableCors({
    origin: config.frontendUrl,
    credentials: true,
  });

  await app.listen(config.port);
  logger.log(`RCS Clans API listening on port ${config.port}`);
}

// oxlint-disable-next-line unicorn/prefer-top-level-await -- CommonJS build for Node/Coolify
bootstrap().catch((error: unknown) => {
  const logger = new Logger("Bootstrap");
  logger.error(
    "Failed to start RCS Clans API",
    error instanceof Error ? error.stack : String(error),
  );
  process.exitCode = 1;
});
