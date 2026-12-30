import { Controller, Get, Inject, Param } from "@nestjs/common";
import { WikiService } from "./wiki.service";

@Controller("wiki")
export class WikiController {
  constructor(@Inject(WikiService) private readonly wiki: WikiService) {}

  @Get()
  listPages() {
    return this.wiki.listPages();
  }

  @Get(":slug")
  getPage(@Param("slug") slug: string) {
    return this.wiki.getPage(slug);
  }
}
