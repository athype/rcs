import { Controller, Get, Inject } from "@nestjs/common";
import { ClansService } from "./clans.service";

@Controller()
export class ClansController {
  constructor(@Inject(ClansService) private readonly clans: ClansService) {}

  @Get("clans")
  getDirectory() {
    return this.clans.getDirectory();
  }

  @Get("family-clans")
  listFamilyClans() {
    return this.clans.listFamilyClans();
  }
}
