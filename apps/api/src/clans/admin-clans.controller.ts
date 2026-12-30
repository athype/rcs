import { Body, Controller, Delete, Inject, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { RequireRoles } from "../auth/decorators/require-roles.decorator";
import { RolesGuard } from "../auth/guards/roles.guard";
import { SessionAuthGuard } from "../auth/guards/session-auth.guard";
import { ClansService } from "./clans.service";
import {
  parseCreateClanBody,
  parseCreateFamilyClanBody,
  parseUpdateClanBody,
  parseUpdateFamilyClanBody,
} from "./clans.types";

@Controller("admin")
@UseGuards(SessionAuthGuard, RolesGuard)
@RequireRoles("admin")
export class AdminClansController {
  constructor(@Inject(ClansService) private readonly clans: ClansService) {}

  @Post("clans")
  createClan(@Body() body: unknown) {
    return this.clans.createClan(parseCreateClanBody(body));
  }

  @Patch("clans/:id")
  updateClan(@Param("id") id: string, @Body() body: unknown) {
    return this.clans.updateClan(id, parseUpdateClanBody(body));
  }

  @Delete("clans/:id")
  deleteClan(@Param("id") id: string) {
    return this.clans.deleteClan(id);
  }

  @Post("family-clans")
  createFamilyClan(@Body() body: unknown) {
    return this.clans.createFamilyClan(parseCreateFamilyClanBody(body));
  }

  @Patch("family-clans/:id")
  updateFamilyClan(@Param("id") id: string, @Body() body: unknown) {
    return this.clans.updateFamilyClan(id, parseUpdateFamilyClanBody(body));
  }

  @Delete("family-clans/:id")
  deleteFamilyClan(@Param("id") id: string) {
    return this.clans.deleteFamilyClan(id);
  }
}
