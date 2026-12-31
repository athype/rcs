import { Controller, Get, Inject, Param } from "@nestjs/common";
import { ClansService } from "./clans.service";

@Controller()
export class ClansController {
  constructor(@Inject(ClansService) private readonly clans: ClansService) {}

  @Get("clans")
  getDirectory() {
    return this.clans.getDirectory();
  }

  @Get("clans/:slug")
  getClanBySlug(@Param("slug") slug: string) {
    return this.clans.getClanBySlug(slug);
  }

  @Get("family-clans")
  listFamilyClans() {
    return this.clans.listFamilyClans();
  }
}
