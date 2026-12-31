import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { slugifyName, toClanDto, toFamilyClanDto } from "./clans.types";
import type {
  CreateClanInput,
  CreateFamilyClanInput,
  UpdateClanInput,
  UpdateFamilyClanInput,
} from "./clans.types";

@Injectable()
export class ClansService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async getDirectory() {
    const [clans, familyClans] = await Promise.all([
      this.prisma.clan.findMany({
        orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
      }),
      this.prisma.familyClan.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    ]);

    let latestTimestamp = 0;
    for (const clan of clans) {
      latestTimestamp = Math.max(
        latestTimestamp,
        clan.updatedAt.getTime(),
        clan.lastCocSyncAt?.getTime() ?? 0,
      );
    }
    for (const family of familyClans) {
      latestTimestamp = Math.max(
        latestTimestamp,
        family.updatedAt.getTime(),
        family.lastCocSyncAt?.getTime() ?? 0,
      );
    }

    const lastUpdated =
      latestTimestamp > 0
        ? new Date(latestTimestamp).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);

    return {
      clans: clans.map(toClanDto),
      familyClans: familyClans.map(toFamilyClanDto),
      lastUpdated,
    };
  }

  async getClanBySlug(slug: string) {
    const clan = await this.prisma.clan.findUnique({ where: { slug } });
    if (!clan) {
      throw new NotFoundException(`Clan not found: ${slug}`);
    }
    const familyClans = await this.prisma.familyClan.findMany({
      where: {
        OR: [{ homeClanId: clan.id }, { homeClanName: { equals: clan.name, mode: "insensitive" } }],
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return {
      clan: toClanDto(clan),
      familyClans: familyClans.map(toFamilyClanDto),
    };
  }

  async listFamilyClans() {
    const familyClans = await this.prisma.familyClan.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return { familyClans: familyClans.map(toFamilyClanDto) };
  }

  async createClan(input: CreateClanInput) {
    const slug = await this.uniqueClanSlug(input.name);
    const created = await this.prisma.clan.create({
      data: {
        slug,
        name: input.name,
        tag: input.tag,
        category: input.category,
        leader: input.leader,
        members: input.members,
        status: input.status,
        hasFamily: input.hasFamily,
        notes: input.notes,
        socials: input.socials.map((item) => ({ label: item.label, href: item.href })),
      },
    });
    await this.markRulesPendingSync();
    return toClanDto(created);
  }

  async updateClan(id: string, input: UpdateClanInput) {
    const existing = await this.prisma.clan.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Clan not found: ${id}`);
    }
    const data: Prisma.ClanUpdateInput = {};
    if (input.name !== undefined) {
      data.name = input.name;
    }
    if (input.tag !== undefined) {
      data.tag = input.tag;
    }
    if (input.category !== undefined) {
      data.category = input.category;
    }
    if (input.leader !== undefined) {
      data.leader = input.leader;
    }
    if (input.members !== undefined) {
      data.members = input.members;
    }
    if (input.status !== undefined) {
      data.status = input.status;
    }
    if (input.hasFamily !== undefined) {
      data.hasFamily = input.hasFamily;
    }
    if (input.notes !== undefined) {
      data.notes = input.notes;
    }
    if (input.socials !== undefined) {
      data.socials = input.socials.map((item) => ({ label: item.label, href: item.href }));
    }
    const updated = await this.prisma.clan.update({
      where: { id },
      data,
    });
    await this.markRulesPendingSync();
    return toClanDto(updated);
  }

  async deleteClan(id: string) {
    const existing = await this.prisma.clan.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Clan not found: ${id}`);
    }
    await this.prisma.clan.delete({ where: { id } });
    await this.markRulesPendingSync();
    return { ok: true as const };
  }

  async createFamilyClan(input: CreateFamilyClanInput) {
    const slug = await this.uniqueFamilySlug(input.name);
    const homeClanId = await this.resolveHomeClanId(input.homeClanName);
    const created = await this.prisma.familyClan.create({
      data: {
        slug,
        homeClanId,
        homeClanName: input.homeClanName,
        name: input.name,
        tag: input.tag,
        members: input.members,
        contact: input.contact,
        discordUrl: input.discordUrl,
        notes: input.notes,
      },
    });
    await this.markRulesPendingSync();
    return toFamilyClanDto(created);
  }

  async updateFamilyClan(id: string, input: UpdateFamilyClanInput) {
    const existing = await this.prisma.familyClan.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Family clan not found: ${id}`);
    }
    const data: Prisma.FamilyClanUncheckedUpdateInput = {};
    if (input.homeClanName !== undefined) {
      data.homeClanName = input.homeClanName;
      data.homeClanId = await this.resolveHomeClanId(input.homeClanName);
    }
    if (input.name !== undefined) {
      data.name = input.name;
    }
    if (input.tag !== undefined) {
      data.tag = input.tag;
    }
    if (input.members !== undefined) {
      data.members = input.members;
    }
    if (input.contact !== undefined) {
      data.contact = input.contact;
    }
    if (input.discordUrl !== undefined) {
      data.discordUrl = input.discordUrl;
    }
    if (input.notes !== undefined) {
      data.notes = input.notes;
    }
    const updated = await this.prisma.familyClan.update({
      where: { id },
      data,
    });
    await this.markRulesPendingSync();
    return toFamilyClanDto(updated);
  }

  async deleteFamilyClan(id: string) {
    const existing = await this.prisma.familyClan.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Family clan not found: ${id}`);
    }
    await this.prisma.familyClan.delete({ where: { id } });
    await this.markRulesPendingSync();
    return { ok: true as const };
  }

  private async resolveHomeClanId(homeClanName: string): Promise<string | null> {
    const match = await this.prisma.clan.findFirst({
      where: { name: { equals: homeClanName, mode: "insensitive" } },
      select: { id: true },
    });
    return match?.id ?? null;
  }

  private async uniqueClanSlug(name: string): Promise<string> {
    const base = slugifyName(name);
    let candidate = base;
    let suffix = 2;
    while (
      await this.prisma.clan.findUnique({ where: { slug: candidate }, select: { id: true } })
    ) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    return candidate;
  }

  private async uniqueFamilySlug(name: string): Promise<string> {
    const base = slugifyName(name);
    let candidate = base;
    let suffix = 2;
    while (
      await this.prisma.familyClan.findUnique({ where: { slug: candidate }, select: { id: true } })
    ) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    return candidate;
  }

  private async markRulesPendingSync(): Promise<void> {
    await this.prisma.wikiPage.updateMany({
      where: { slug: "rules" },
      data: { pendingSync: true },
    });
  }
}
