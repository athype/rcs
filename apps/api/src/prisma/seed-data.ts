import type { ClanCategory, RecruitmentStatus } from "@prisma/client";

export interface SeedSocialLink {
  label: string;
  href: string;
}

export interface SeedClan {
  name: string;
  tag: string;
  category: ClanCategory;
  leader: string;
  members: number;
  status: RecruitmentStatus;
  hasFamily: boolean;
  notes: string;
  socials: Array<SeedSocialLink>;
}

export interface SeedFamilyClan {
  homeClanName: string;
  name: string;
  tag: string;
  members: number;
  contact: string;
  discordUrl?: string;
  notes: string;
}

export interface SeedWikiPage {
  slug: string;
  redditSlug: string;
  title: string;
  eyebrow: string;
  revisedBy: string;
  lastRevisedAt: string;
  markdown: string;
}

export const SEED_CLANS: Array<SeedClan> = [
  // Competitive War (17)
  {
    category: "COMPETITIVE_WAR",
    name: "Reddit Argon",
    status: "contact",
    tag: "#2CVLP0P0",
    leader: "Lavi",
    members: 44,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/redditargon" },
      { label: "Discord", href: "https://discord.gg/BvAyZn8" },
    ],
    notes:
      "Required: TH12: 50/50/20 TH13: 65/65/40 TH14: 70/70/50/20 Discord Link. MLCW AQL Champions. Currently participating in: MLCW AQL",
    hasFamily: false,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Reddit Eclipse",
    status: "closed",
    tag: "#9RVVPG2J",
    leader: "Luigi",
    members: 47,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/Redditeclipse" },
      { label: "Discord", href: "https://discord.gg/u9jkT8U3hT" },
    ],
    notes:
      "Accepting competitive TH16s. No in-game requests accepted. Apply through Discord. Lower TH? Check out our sister clan The Hidden Sun!",
    hasFamily: true,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Centuriates",
    status: "closed",
    tag: "#2YVLCV0PY",
    leader: "Mr. Mac",
    members: 49,
    socials: [{ label: "Discord", href: "https://discord.com/invite/6nSPwbQ" }],
    notes: "ALL TOWNHALL 13! Apply via Discord: Invite",
    hasFamily: true,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Reddit Ares",
    status: "contact",
    tag: "#UPVV99V",
    leader: "zo0316",
    members: 42,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/RedditAres" },
      { label: "Discord", href: "https://discord.gg/QBn9hY8" },
    ],
    notes: "TH11+ non rushed Invite",
    hasFamily: false,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "NOVA OZ FC",
    status: "contact",
    tag: "#2YL0GYC0",
    leader: "jdwestover",
    members: 43,
    socials: [{ label: "Discord", href: "https://discord.gg/R8U3FKN" }],
    notes: "TH10+ Not Rushed. Discord: Invite",
    hasFamily: true,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Reddit Foxtrot",
    status: "contact",
    tag: "#29Q9809",
    leader: "breesus",
    members: 43,
    socials: [{ label: "Discord", href: "https://discord.gg/rt9y4HwaDA" }],
    notes:
      "Competitive war and cwl clan looking for active/experienced th12+ members. War 3 times a week, max clan games, two cwl (max th14s champs 3, and everyone else in high crystal/low masters). Apply on Discord",
    hasFamily: false,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "TheMaroonSpoons",
    status: "contact",
    tag: "#9P098JRQ",
    leader: "ItsMe",
    members: 43,
    socials: [{ label: "Discord", href: "https://discord.gg/XTQ6cc5" }],
    notes:
      "Non-rushed TH11+. Optional wars but must use both attacks. Competitive & friendly, max clan games, 1400+ raid medals weekly. Discord: Invite",
    hasFamily: false,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "WAFfles",
    status: "contact",
    tag: "#LQRPQ2Q2",
    leader: "DragonK",
    members: 43,
    socials: [{ label: "Discord", href: "https://discord.gg/PDuJz6W" }],
    notes:
      "Accepting th14-16s that want to complete clan games and get juicy medals at CWL. If you love waffles, then this is the place for you! Discord: Invite",
    hasFamily: false,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Reddit Pirates",
    status: "contact",
    tag: "#9RCRVL8V",
    leader: "Peter’sBeard",
    members: 50,
    socials: [{ label: "Discord", href: "https://discord.gg/T4Cv7Kd" }],
    notes:
      "th17+. Arr! Discord: Invite Lower TH? See our family clans below: Parallax and Royal Pirates. Rushed? See our GFL Rogue Pirates.",
    hasFamily: true,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Reddit Zen",
    status: "contact",
    tag: "#22J8ULLL",
    leader: "Knight",
    members: 45,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/ClanZen" },
      { label: "Discord", href: "https://discord.gg/mQ3u9cps3G" },
    ],
    notes:
      "Max and Top performing TH16s only. We keep a chill atmosphere while maintaining competitive strategy and game-play. We run Mandatory Wars twice a month, usually 40v40. Apply on Discord",
    hasFamily: true,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Reddit Electrum",
    status: "contact",
    tag: "#GVJ2RQC",
    leader: "Demoknight",
    members: 46,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/redditelectrum" },
      { label: "Discord", href: "https://discord.gg/CnRmU9G" },
    ],
    notes: "TH13+. Always War. Discord: Invite",
    hasFamily: true,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Lethal Demise",
    status: "open",
    tag: "#9QJJU9J8",
    leader: "MyDanes",
    members: 47,
    socials: [{ label: "Discord", href: "https://discord.gg/6VJ56cJ" }],
    notes:
      "Accepting th15+. Looking for active, competitive players looking to join our team to help build a new WS! Recently coming off a 115 win streak. Discord",
    hasFamily: true,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Reddit Ace",
    status: "closed",
    tag: "#8J8QJ2LV",
    leader: "Cain Hubris 7",
    members: 48,
    socials: [
      { label: "Twitter", href: "https://www.twitter.com/RedditAceClash" },
      { label: "Subreddit", href: "https://www.reddit.com/r/redditacecoc" },
      { label: "Discord", href: "https://discord.gg/m2ppRKp" },
    ],
    notes: "Recruiting TH12+ apply in Discord, not in game. Invite",
    hasFamily: false,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Reddit Alpha",
    status: "contact",
    tag: "#JYVRY0L",
    leader: "Rubicant",
    members: 42,
    socials: [{ label: "Discord", href: "https://discord.gg/HD2eusU" }],
    notes: "Adults only. Apply in game age and password. Discord: Invite",
    hasFamily: false,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "reddit warriors",
    status: "open",
    tag: "#2C8JV0PG",
    leader: "Raijin",
    members: 48,
    socials: [
      { label: "YouTube", href: "https://goo.gl/tqIzdn" },
      { label: "Subreddit", href: "https://www.reddit.com/r/RedditWarriors" },
      { label: "Discord", href: "https://discord.gg/MtnwASTH7e" },
    ],
    notes:
      "TH11+ Apply through Discord: click here to join the mighty Reddit Warriors! (We welcome newly upgraded town halls.)",
    hasFamily: true,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Reddit Alchemy",
    status: "open",
    tag: "#VJYRCG",
    leader: "Secant",
    members: 43,
    socials: [{ label: "Discord", href: "https://discord.gg/gMdsnz3fWS" }],
    notes: "TH15+ or anyone with 500+ war stars. Discord",
    hasFamily: false,
  },
  {
    category: "COMPETITIVE_WAR",
    name: "Ash Clan",
    status: "open",
    tag: "#2JURGGPR",
    leader: "Aswin",
    members: 48,
    socials: [{ label: "Discord", href: "https://discord.gg/NWGPnmh" }],
    notes:
      "Th15+ / CWL: M3 / CC: Legends (Competitive, so two shot districts is appreciated / Est. 2016 / Join our discord",
    hasFamily: false,
  },
  // Social (10)
  {
    category: "SOCIAL",
    name: "Reddit",
    status: "contact",
    tag: "#G88CYQP",
    leader: "gromit",
    members: 37,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/CoCReddit" },
      { label: "Discord", href: "https://discord.gg/a7HePyP" },
    ],
    notes:
      "TH11+ non-rushed, must use both war attacks or opt out. TH10 and below welcome in Reddit 2.0. Discord: Invite",
    hasFamily: true,
  },
  {
    category: "SOCIAL",
    name: "Reddit Oak",
    status: "contact",
    tag: "#CVCJR89",
    leader: "StuLax18",
    members: 37,
    socials: [
      { label: "Twitter", href: "http://www.twitter.com/redditoak" },
      { label: "Subreddit", href: "https://www.reddit.com/r/coc_RedditOak" },
      { label: "Discord", href: "https://discord.me/redditoak" },
    ],
    notes: "All townhall levels are welcome. Please join us on Discord: Invite",
    hasFamily: false,
  },
  {
    category: "SOCIAL",
    name: "Reddit Chi",
    status: "contact",
    tag: "#P9UUJLV",
    leader: "Corncat",
    members: 39,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/RedditChi" },
      { label: "Discord", href: "https://discord.gg/UYpupSU" },
    ],
    notes: "TH9+, non-rushed. Discord: Invite",
    hasFamily: false,
  },
  {
    category: "SOCIAL",
    name: "Dartaholics",
    status: "contact",
    tag: "#8V8UU9V",
    leader: "M’lady",
    members: 42,
    socials: [{ label: "Discord", href: "https://discord.gg/VmMVfM8Ckd" }],
    notes:
      "Adult Fair Play RCS Clan. Now accepting non-rushed TH14+. We do 3 wars a week. We also have two clans for CWL. Please join through Discord and follow the directions given. Discord: Invite",
    hasFamily: false,
  },
  {
    category: "SOCIAL",
    name: "Reddit Hunters",
    status: "contact",
    tag: "#8GUY820R",
    leader: "Elocuencia",
    members: 42,
    socials: [
      { label: "Twitter", href: "https://www.twitter.com/reddithunters" },
      { label: "Discord", href: "https://discord.gg/jWvVKhg" },
    ],
    notes: "Social-War & Player Development Clan, Seeking TH12 and up, Discord: Invite",
    hasFamily: false,
  },
  {
    category: "SOCIAL",
    name: "Reddit Elements",
    status: "contact",
    tag: "#RUJYCVL",
    leader: "DerEisenDrache",
    members: 44,
    socials: [{ label: "Discord", href: "https://discord.gg/M573Y6trRN" }],
    notes:
      "TH3-11 lower town hall learning, development and war, including CWL. Max games, clan capital and donations. New players, veterans, and alts are welcome, discord required Discord: Invite",
    hasFamily: true,
  },
  {
    category: "SOCIAL",
    name: "Bleach",
    status: "closed",
    tag: "#2YYP2UVG",
    leader: "CARAMELPOP",
    members: 48,
    socials: [{ label: "Discord", href: "https://discord.gg/vQCceeVJpW" }],
    notes: "Accepting TH12+, 165+ Combined Heroes. Must join Discord to apply: Invite",
    hasFamily: false,
  },
  {
    category: "SOCIAL",
    name: "Reddit Freeze",
    status: "closed",
    tag: "#2PYVUPV8",
    leader: "nku",
    members: 49,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/redditfreeze" },
      { label: "Discord", href: "https://discord.gg/peRQumh" },
    ],
    notes: "TH7 Not rushed. Discord: Invite",
    hasFamily: false,
  },
  {
    category: "SOCIAL",
    name: "Reddit Indy",
    status: "closed",
    tag: "#YU88PCR",
    leader: "Jerry",
    members: 49,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/RedditIndy" },
      { label: "Discord", href: "https://discord.gg/4QD6DAn" },
    ],
    notes: "Th12+ Discord: Invite",
    hasFamily: false,
  },
  {
    category: "SOCIAL",
    name: "Reddit Upsilon",
    status: "closed",
    tag: "#YPCCUR8",
    leader: "JerseyDiablo",
    members: 49,
    socials: [
      { label: "Twitter", href: "https://www.twitter.com/Reddit_Upsilon" },
      { label: "YouTube", href: "https://www.youtube.com/channel/UCuh4b9hxHDgCHrhHkFymSmg" },
      { label: "Subreddit", href: "https://www.reddit.com/r/RedditUpsilon" },
      { label: "Discord", href: "https://discord.gg/9xgX7Au" },
    ],
    notes:
      "Active TH12+ looking to grow w/ us and participate in competitive & arranged wars! Discord required Invite",
    hasFamily: true,
  },
  // Clan Focused (15)
  {
    category: "CLAN_FOCUSED",
    name: "Reddit Mercury",
    status: "contact",
    tag: "#8UL9CCY2",
    leader: "Dave",
    members: 35,
    socials: [{ label: "Subreddit", href: "https://www.reddit.com/r/RedditMercury" }],
    notes: "TH8+, level 75+",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Arcane Shadows",
    status: "contact",
    tag: "#LY2UJ02C",
    leader: "++boston++",
    members: 36,
    socials: [{ label: "Discord", href: "https://discord.gg/UYpBPWy" }],
    notes:
      "All townhall levels welcome! Friendly casual clan. Apply in game with password. Discord: Invite",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Reddit Apex",
    status: "open",
    tag: "#82U2UVU9",
    leader: "lukemc.20",
    members: 30,
    socials: [{ label: "Discord", href: "https://discord.gg/WCeTgcDF7p" }],
    notes: "Th15+, non-rushed, casually competitive, 3x war/week. Say hello in our discord!",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Reddit Storm",
    status: "contact",
    tag: "#2UGVGR2J",
    leader: "King Of Rice",
    members: 36,
    socials: [{ label: "Subreddit", href: "https://www.reddit.com/r/redditstorm" }],
    notes: "Occasional no-pressure wars. Social clan. Love to farm. Love to do clan games.",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Reddit Frost",
    status: "contact",
    tag: "#9RPU22RU",
    leader: "Kettelbear",
    members: 37,
    socials: [{ label: "Discord", href: "https://discord.gg/quP9dvscjH" }],
    notes: "TH12+, non-rushed heroes, 40/40 minimum. Discord: Invite",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Nextgen Exiles",
    status: "contact",
    tag: "#8UG8UPLL",
    leader: "Gazbrewer",
    members: 42,
    socials: [{ label: "Discord", href: "https://discord.gg/V8M5FyW" }],
    notes: "TH11+ Discord",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Reddit Pi",
    status: "contact",
    tag: "#2JU0P82U",
    leader: "Maren",
    members: 44,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/CocRedditPi" },
      { label: "Discord", href: "https://discord.gg/jpkeyvt" },
    ],
    notes: "TH10+, Discord: Invite",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Reddit Light",
    status: "contact",
    tag: "#8YYRVUYC",
    leader: "Sarah",
    members: 45,
    socials: [
      { label: "Subreddit", href: "https://www.reddit.com/r/RedditLight" },
      { label: "Discord", href: "https://discord.gg/VNgvjvS" },
    ],
    notes: "TH13+ Discord: Invite",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Reddit Iota",
    status: "closed",
    tag: "#98QR9LJJ",
    leader: "Grognorator",
    members: 43,
    socials: [
      { label: "Website", href: "https://sites.google.com/view/reddit-iota" },
      { label: "Requirements", href: "https://sites.google.com/view/reddit-iota/requirements" },
      { label: "Discord", href: "https://discord.gg/ZFbKMP8" },
    ],
    notes:
      "Adults Only. All TH Levels accepted. TH9+ recommended, TH10+ for CWL. Non-rushed/non-engineered. Complete Checklist. Discord Invite.",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Ninja Killers",
    status: "closed",
    tag: "#CU8YQYCG",
    leader: "DoggyBelly",
    members: 48,
    socials: [
      { label: "Clan Link", href: "https://clashofclans.com/clans/clan?clanTag=CU8YQYCG" },
      { label: "Discord", href: "https://discord.gg/C82tNZQ" },
    ],
    notes:
      "Serious social war clan recruiting non-rushed TH10+ (with reasonable heroes). Please visit Discord server for more information. Rushed and lower TH's are welcome in Faceless Ninjas. Discord: Invite",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Reddit Juliet",
    status: "closed",
    tag: "#Q2PP8VY",
    leader: "Malfesto",
    members: 49,
    socials: [{ label: "Subreddit", href: "https://www.reddit.com/r/RedditJuliet/" }],
    notes: "Archers 3+ and max TH6+",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Reddit Snow",
    status: "closed",
    tag: "#22GLCR9Q",
    leader: "Toyz",
    members: 49,
    socials: [{ label: "Subreddit", href: "https://www.reddit.com/r/RedditSnow" }],
    notes: "All TH levels welcome! Social and friendly clan, optional wars and clan games.",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Find the Cat!",
    status: "closed",
    tag: "#2YYCLU9LJ",
    leader: "ASBO no.5",
    members: 50,
    socials: [],
    notes: "Recruiting non-rushed TH12s+",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Team Boom",
    status: "closed",
    tag: "#9L2PRL0U",
    leader: "Mawbie",
    members: 47,
    socials: [{ label: "Discord", href: "https://discord.gg/GkYNCqU" }],
    notes: "TH9+, Discord is mandatory. Discord: Invite",
    hasFamily: false,
  },
  {
    category: "CLAN_FOCUSED",
    name: "Reddit Whiskey",
    status: "closed",
    tag: "#202GG92Q",
    leader: "BigBadDad",
    members: 50,
    socials: [
      { label: "Twitter", href: "https://twitter.com/redditwhiskey" },
      { label: "Subreddit", href: "https://www.reddit.com/r/RedditWhiskey" },
      { label: "Discord", href: "https://discord.gg/rNtt95A" },
    ],
    notes:
      "Th8 or higher. War troops upgraded to current TH lvl, heroes at least 1/2 max lvl of current TH. Discord: Invite",
    hasFamily: false,
  },
  // War Farm (10)
  {
    category: "WAR_FARM",
    name: "Dazmos",
    status: "closed",
    tag: "#902PQVRL",
    leader: "Vincent D",
    members: 50,
    socials: [{ label: "Discord", href: "https://discord.gg/Vmpd47C" }],
    notes: "TH9+, FWA/CWL Farming, No Downers! Mandatory Discord: Invite",
    hasFamily: false,
  },
  {
    category: "WAR_FARM",
    name: "Reddit X-ray",
    status: "open",
    tag: "#2922CY2R",
    leader: "BumblinMumbler",
    members: 50,
    socials: [{ label: "Discord", href: "https://discord.gg/PEj9Bab" }],
    notes: "TH12+ FWA, also participates in CWL. Provide application through discord.",
    hasFamily: true,
  },
  {
    category: "WAR_FARM",
    name: "Reddit Olympus",
    status: "contact",
    tag: "#2QG9GJVY9",
    leader: "DerEisenDracula",
    members: 50,
    socials: [{ label: "Discord", href: "https://discord.gg/M573Y6trRN" }],
    notes: "Official FWA, 50v50 spins, TH13+, competitive CWL. Mandatory discord",
    hasFamily: false,
  },
  {
    category: "WAR_FARM",
    name: "Rogue Pirates",
    status: "contact",
    tag: "#2YCLYPPL8",
    leader: "Peter’sBeard",
    members: 50,
    socials: [{ label: "Discord", href: "https://discord.gg/T4Cv7Kd" }],
    notes:
      "GFL. th13s+; rushed bases allowed. Entry based on availability of spots for specific town halls. Apply via Discord: Invite",
    hasFamily: false,
  },
  {
    category: "WAR_FARM",
    name: "Reddit FWA",
    status: "contact",
    tag: "#2QR20LPPQ",
    leader: "Knight",
    members: 50,
    socials: [{ label: "Discord", href: "https://discord.gg/mQ3u9cps3G" }],
    notes: "Accepting TH12-17. GFL. Apply on Discord",
    hasFamily: false,
  },
  {
    category: "WAR_FARM",
    name: "Farming Zen",
    status: "contact",
    tag: "#2YCLYPPL8",
    leader: "Knight",
    members: 50,
    socials: [{ label: "Discord", href: "https://discord.gg/mQ3u9cps3G" }],
    notes: "Accepting TH12-17. GFL. Apply on Discord",
    hasFamily: false,
  },
  {
    category: "WAR_FARM",
    name: "Reddit Rise",
    status: "open",
    tag: "#2GGCRC90",
    leader: "Josh",
    members: 50,
    socials: [{ label: "Discord", href: "https://discord.gg/WJMzAk8Af2" }],
    notes: "TH14+, FWA + CWL. Join Rise Lounge if full. Mandatory Discord",
    hasFamily: false,
  },
  {
    category: "WAR_FARM",
    name: "BEST WAR CLAN",
    status: "open",
    tag: "#2Y9JU0UYV",
    leader: "Lv.99 Smoker",
    members: 50,
    socials: [{ label: "Discord", href: "https://discord.gg/EXwqEyPEQ3" }],
    notes: "Official FWA. 50v50 wars. Lazy CWL. Recruiting TH13+. Discord mandatory",
    hasFamily: false,
  },
  {
    category: "WAR_FARM",
    name: "Lethal Demise 3",
    status: "open",
    tag: "#9Q9LVL29",
    leader: "MyDanes",
    members: 50,
    socials: [],
    notes: "Accepting th12+",
    hasFamily: false,
  },
  {
    category: "WAR_FARM",
    name: "Lethal Origins",
    status: "open",
    tag: "#LY2CU9YR",
    leader: "MyDanes",
    members: 50,
    socials: [],
    notes: "Accepting th12+",
    hasFamily: false,
  },
];

export const SEED_FAMILY_CLANS: Array<SeedFamilyClan> = [
  {
    homeClanName: "Centuriates",
    name: "Senators Clan",
    tag: "#RRJ0JUC",
    members: 45,
    contact: "Mr. Mac",
    discordUrl: "https://discord.com/invite/6nSPwbQ",
    notes: "ALL TOWNHALL 13! Apply via Discord: Invite",
  },
  {
    homeClanName: "NOVA OZ FC",
    name: "SUB NOVA OZ FC",
    tag: "#LQRPYCPC",
    members: 29,
    contact: "jdwestover",
    notes: "",
  },
  {
    homeClanName: "Reddit",
    name: "Reddit 2.0",
    tag: "#GJ9PJYCV",
    members: 46,
    contact: "gromit",
    discordUrl: "https://discord.gg/a7HePyP",
    notes:
      "All TH levels welcome (esp th9 and below). Rushed bases may be excluded from war. Discord: Invite",
  },
  {
    homeClanName: "Reddit Electrum",
    name: "The Red Arrows",
    tag: "#8PQGQC8",
    members: 44,
    contact: "Demoknight",
    notes: "Accepting TH 9-13",
  },
  {
    homeClanName: "Reddit Apex",
    name: "Reddit Altitude",
    tag: "#288L8GQ2P",
    members: 33,
    contact: "lukemc.20",
    discordUrl: "https://discord.gg/WCeTgcDF7p",
    notes:
      "Reddit Apex family clan, Th12+ rushed & alt accounts welcome! Say hello in our discord!",
  },
  {
    homeClanName: "Reddit Elements",
    name: "Reddit Spartans",
    tag: "#29PVJU2R",
    members: 34,
    contact: "DerEisenDrache",
    discordUrl: "https://discord.gg/M573Y6trRN",
    notes:
      "TH12+ war clan. Learn and master three-star war strategies at the mid-levels that will take you all the way to max Discord",
  },
  {
    homeClanName: "Reddit Elements",
    name: "ElementsEvents",
    tag: "#2YUOYORGO",
    members: 42,
    contact: "DerEisenDrache",
    discordUrl: "https://discord.gg/M573Y6trRN",
    notes:
      "All TH levels welcome for continuous heroes down wars (that we win) and maxed games Discord",
  },
  {
    homeClanName: "Reddit Elements",
    name: "NightWatch65",
    tag: "#J8JUUGP",
    members: 41,
    contact: "dun",
    discordUrl: "https://discord.gg/M573Y6trRN",
    notes: "TH15+. Low-key, heroes down wars, but not for CWL. Discord.",
  },
  {
    homeClanName: "Reddit Pirates",
    name: "Royal Pirates",
    tag: "#GYR0RRJ",
    members: 39,
    contact: "Peter’sBeard",
    discordUrl: "https://discord.gg/T4Cv7Kd",
    notes: "TH9-TH13s welcome. Discord: Invite",
  },
  {
    homeClanName: "Reddit Pirates",
    name: "Parallax",
    tag: "#2Y09LV28",
    members: 46,
    contact: "Peter’sBeard",
    discordUrl: "https://discord.gg/T4Cv7Kd",
    notes: "TH14-TH16s welcome. Discord: Invite",
  },
  {
    homeClanName: "Reddit Upsilon",
    name: "Reddit Demons",
    tag: "#20CCR22U",
    members: 24,
    contact: "JerseyDiablo",
    discordUrl: "https://discordapp.com/invite/9xgX7Au",
    notes:
      "Recruiting Non-Rushed, Active TH9s and up. TH9 minimum heroes 20/20 and Discord app. required. Part of the Reddit Upsilon-Rho-Jrs mini family. Discord server shared with Reddit Upsilon - Discord: Invite",
  },
  {
    homeClanName: "Reddit Upsilon",
    name: "Reddit Jr's",
    tag: "#8JL9QP8Y",
    members: 28,
    contact: "JerseyDiablo",
    discordUrl: "https://discord.gg/cUZH2qw",
    notes:
      "Recruiting Non-Rushed, Active TH8.5s (new TH9s without xbows placed) and up. Part of the Reddit Upsilon-Rho-Jrs mini family. Mandatory Discord: Invite",
  },
  {
    homeClanName: "reddit warriors",
    name: "Reddit Worriers",
    tag: "#GU8LQ2YJ",
    members: 44,
    contact: "Raijin",
    discordUrl: "https://discord.gg/MtnwASTH7e",
    notes: "TH8+ Discord",
  },
  {
    homeClanName: "Reddit Eclipse",
    name: "The Hidden Sun",
    tag: "#LYPUC82Y",
    members: 44,
    contact: "Odin",
    discordUrl: "https://discord.gg/u9jkT8U3hT",
    notes: "Accepting Competitive TH13-15. No in-game requests accepted. Apply through discord",
  },
  {
    homeClanName: "Lethal Demise",
    name: "Lethal Demise 2",
    tag: "#PR0LQ2VR",
    members: 37,
    contact: "Lethal Z (Zach)",
    notes:
      "Mixed war clan looking for active th15+ players! We’ve recently restructured leadership and the clan is finding its groove as we look to put our efforts into building this war log and win streak up",
  },
  {
    homeClanName: "Lethal Demise",
    name: "Lethal War Vets",
    tag: "#2L29920PQ",
    members: 35,
    contact: "MyDanes",
    notes:
      "Social war clan for Lethal Demise and Reddit Zen accepting active players looking to improve their game! We’ve recently opened this clan to give players a chance to learn new strategies and improving hit rates before jumping back in to the competitive war clans of LD, LD2 and RZ",
  },
  {
    homeClanName: "Bleach",
    name: "Blob Fish",
    tag: "#29QQYLLR9",
    members: 34,
    contact: "caramelpop",
    notes: "Top Tier Breeders",
  },
  {
    homeClanName: "Bleach",
    name: "The Riff",
    tag: "#2LG0ULP9Y",
    members: 44,
    contact: "Rainbow",
    discordUrl: "https://discord.gg/vQCceeVJpW",
    notes: "AAAAAAAAAAAA TH11+ Discord",
  },
  {
    homeClanName: "Reddit Rise",
    name: "Rise Lounge",
    tag: "#2GP282YUP",
    members: 37,
    contact: "Josh",
    discordUrl: "https://discord.gg/WJMzAk8Af2",
    notes: "Overflow clan for Reddit Rise. Low-stakes, War/CWL. Discord",
  },
  {
    homeClanName: "Reddit Zen",
    name: "Zen Dynasty",
    tag: "#2QLL9LOJO",
    members: 39,
    contact: "Knight",
    discordUrl: "https://discord.gg/mQ3u9cps3G",
    notes: "Progressing TH16s. Apply on Discord",
  },
  {
    homeClanName: "Reddit Zen",
    name: "Reddit Zenith",
    tag: "#VPVPC080",
    members: 48,
    contact: "Knight",
    discordUrl: "https://discord.gg/mQ3u9cps3G",
    notes: "TH15 and new TH16s. Non-Rushed Heroes, Lab, Defenses. Apply on Discord",
  },
  {
    homeClanName: "Reddit Zen",
    name: "Zen Dojo",
    tag: "#92GC0RUL",
    members: 49,
    contact: "Knight",
    discordUrl: "https://discord.gg/mQ3u9cps3G",
    notes: "TH13.5-14. Non-Rushed Heroes, Lab, Defenses. Apply on Discord",
  },
  {
    homeClanName: "Reddit Zen",
    name: "Zen Academy",
    tag: "#29QLY92Y2",
    members: 44,
    contact: "Knight",
    discordUrl: "https://discord.gg/mQ3u9cps3G",
    notes: "TH12-13. Non-Rushed Heroes, Lab, Defenses. Apply on Discord",
  },
  {
    homeClanName: "Reddit Zen",
    name: "Zen Seekers",
    tag: "#2G2LJUYGV",
    members: 48,
    contact: "Knight",
    discordUrl: "https://discord.gg/mQ3u9cps3G",
    notes: "TH10-12. Non-Rushed Heroes, Lab, Defenses. Apply on Discord",
  },
];

export const SEED_WIKI_PAGES: Array<SeedWikiPage> = [
  {
    slug: "rules",
    redditSlug: "official_reddit_clan_system",
    title: "Official Clan System & Rules",
    eyebrow: "r/RedditClanSystem Wiki",
    revisedBy: "clashingdofd",
    lastRevisedAt: "2026-11-08T22:13:40.000Z",
    markdown: `## 1. The Reddit Clan System

We are a community of fun, active clans, each with our own leadership, game play focus, and direction. We have competitive, all-TH16 war clans, farm war clans, social clans that war casually, chill clans that don’t war at all, clans for lower TH development, large family clans, small independent clans, and so many more.

We offer every member of every RCS clan access to our discord, our community-wide events, contests, and giveaways, and an opportunity to be a part of a large, well-organized alliance for clashers. We offer leaders a dedicated discord channel for sharing, support, chats and inter-clan exchanges.

If you’d like to join us in an RCS clan, please take a look at our verified RCS clan list below. Confirm you meet the requirements of the clan you’d like to join, and follow the directions in Section 3 “How to Join a Verified Clan.”

## 2. Clan Rules

While clans may maintain their own distinct set of clan specific rules, the following applies to every clan in the RCS

- Be mature
- Be polite
- No hate speech
- No disruptive behavior
- Be active; whenever possible, advise clan leadership of any periods of extended inactivity
- FairPlay We enforce the game’s terms of service, and the use of any mod, hack or exploit that facilitates cheating or illegal game play is prohibited. This includes but is not limited to unauthorized third party apps that interact directly with the game, and the use of copies of the game running on third party servers. Members found using any form of prohibited game play will face disciplinary action up to and including being kicked from the clan and a ban from the Reddit Clan System. Please refer to the [SuperCell Terms of Service](https://supercell.com/en/terms-of-service/) for details
- All membership and roster determinations are the sole purview of each clan, and autonomously adjudicated. If a member is expelled and believes there is cause for complaint, and is unable or unwilling to discuss the matter with the clan leadership, we are willing to address concerns [message the mods](https://www.reddit.com/message/compose?to=%2Fr%2FRedditClanSystem)
- All RCS clans require the RCS password for entry. The password is **fox** and in-game join requests missing the password will be denied
- All members have access to the [RCS discord](https://discord.gg/X8U9XjD)

### Clan Leader Agreement

All leaders of RCS clans must enforce and abide by our following rules. Failure will result in penalties up to and including the nullification of your verification.

1. You will be fair, mature, and honest in all actions and interactions with your clan members and with the RCS.
2. You will work to foster and maintain a Reddit Clan that is positive, helpful, and active, that enforces Fair Play, and is free from bullying, harassment or discrimination.
3. Your clan will display the RCS badge, and require the Reddit password as found in [wiki](/wiki/rules) before accepting any join requests.
4. You will maintain open communications with the RCS, join and respond to messages in the leader's chat on the RCS discord.
5. You will either maintain your own discord server, or have a shared server available to facilitate communications within your clan. In the event you require assistance, we can help. Many of our RCS servers were set up in-house. You will also offer the [RCS discord](https://discord.gg/X8U9XjD) to your members.
6. You will endeavor to maintain a healthy and functional clan of at least 35 active members. If you encounter difficulties for an extended period, you agree to accept help from the RCS Council in resolving matters before they deteriorate. You may, of course, reach out at any time for assistance from RCS.
7. If you are no longer able to lead effectively, you agree to step down and promote a willing and able candidate who will abide by our Clan Leader Agreement. You will introduce your successor to the RCS Council before the transfer of leadership is complete.
8. If you decide to retire or step down from leadership but do not have an intended successor, you will reach out to the Council before deciding to dispose of the clan.
9. We, the RCS, will provide a positive, helpful and active environment for all members of all Reddit Clans and offer opportunities for participation in the larger community. Members will have access to our RCS wide chats, events, promotions and resources. We will do our best to work with you to help you run your clan and maintain it to whatever extent you request and we are able. We welcome all RCS leaders and their clan members to reach out to the whole of RCS at any time.

## 3. How to Join a Verified Clan

All RCS clans are set to “Invite Only” and require the RCS password (as detailed above) in all join requests. However, every RCS clan maintains its own requirements for entry and judges each applicant independently.

Please take note of each clan’s requirements, and be advised there may be a variety of reasons a clan may accept or deny applicants.

Every verified RCS clan is listed below. You may either request to join in-game, or you may join the clan’s or the RCS’s discord to communicate with leadership with questions and join requests. Please be sure to confirm the clan's requirements for entry, as many do not accept in-game requests, and will require that you join their discord server.

Please be aware not all clans with "Reddit" in their name are in the RCS. If uncertain, check the leader name against our list of verified clans, or click the “Clan Tag” to be taken directly in-game.

- **Accepting**: Currently accepting new member applications
- **Contact**: Contact the clan with inquiries regarding new member applications
- **Not accepting**: Not actively accepting new member applications, contact directly with inquiries

<!-- RCS_CLAN_TABLES -->

## 4. How To Become a Reddit Clan

The RCS is happy to welcome new clans that would like to be part of our family! If the above information sounds good to you and you think your clan could benefit from being part of our community, [please read here for more information on how to apply for verification](/wiki/prospective-clans).

> **Warning:** If you do not have a clan but would like to start one: BE WARNED!!! Starting a new clan is incredibly difficult in the day and age of Clan Levels and you will be expected to recruit and build the clan yourself before applying for verification. You will be unable to apply until you are level 5 and have 35+ members.

## 5. When Retiring from Leadership

If you feel you are unable to fulfill the requirements of being a clan leader any longer, please be proactive in retiring. Several clan leaders have retired already due to real world time constraints. A replacement leader should promoted from within the clan and the mods should be contacted. Pick someone who would make a good leader and (if possible) agrees to lead ahead of time. You can then promote them and either continue being a member or leave if quitting Clash of Clans. Please recall the [Clan Leader Agreement](/wiki/rules#clan-leader-agreement). Your successor should be willing to agree to it also. If you don't have a successor, but need to step down, you agree to [contact us](https://docs.google.com/forms/d/e/1FAIpQLSeRcXRi0RPcISJIEIGeOHhKuCn2rcx50Bp8EDGRsaV0bUfVQw/viewform?usp=send_form).

If you were promoted to leader you should read [this page](/wiki/promoted-leaders).

All new leaders must message the mods to have the clan's information updated! Failure to do so may result in removal of verification.

## 6. Other information

Note: Any "Reddit [something]" clan not listed on this page is not official and not associated with us in any way, even if they have the same shield or even same name -- check who the leader is before joining. If you are a leader of one of these clans, feel free to contact the moderators about making your clan verified.

Is your clan leader inactive? Has there been an issue they have not been able to resolve? [Click here](https://www.reddit.com/message/compose?to=%2Fr%2FRedditClanSystem) to message the moderators of the subreddit and get them on the job. If possible, please provide screenshots of abuse or offensive behavior.

Have a clan you would like to advertise? Are you a player looking for alternative clans? Look for our periodic [clan recruitment threads](https://www.reddit.com/r/ClashOfClans/search?q=clan+recruitment+thread&sort=new&restrict_sr=on) or [/r/ClashOfClansRecruit](https://www.reddit.com/r/ClashOfClansRecruit/)!`,
  },
  {
    slug: "prospective-clans",
    redditSlug: "prospective_clans",
    title: "How to Become a Reddit Clan",
    eyebrow: "r/RedditClanSystem Guide",
    revisedBy: "clashingdofd",
    lastRevisedAt: "2025-02-19T20:19:42.000Z",
    markdown: `So your clan is interested in becoming a member of the Reddit Clan System! Great!

This will entitle your members to participate in all our events (pushes, special wars, tournaments, etc) and our main chats with other RCS members about the game, strategy and general socialization. It also entitles you to be part of our leadership chat, access our resources and other leaders, and to post to our recruitment posts on [r/RedditClanSystem](https://www.reddit.com/r/RedditClanSystem/). It also allows your clan to be listed in our wiki.

This process is outlined you will have to be organized and responsible. If your clan becomes verified, those responsibilities will grow. We expect a lot out of our clan leaders. Most of all we ask that our leaders lead responsibly and keep their clan a quality place to clash.

Take this seriously and be realistic, please.

> Clans must be active and established with their own rules and culture and a stable membership. (>35 members, not including inactive accounts, Minimum Clan Level 5)

## Step One: The Preliminary Requirements

Please read the requirements below to confirm your eligibility before you begin the application process.

- Read the entirety of this page and agree to all our rules and tenets
- You have an active and valid discord account
- Your clan has at least 35 active members that are not alts or minis (Please do not ask us to help you recruit if you fail to meet this requirement; the requirement is one you must meet before you can apply for membership)
- Your clan is at least level 5
- You and your clan are conversant in English, and it must be the dominant language in your in-game chat
- If you have ever been a member of a RCS clan, the respective clan leader must support your application for membership
- You must be in good standing with RCS leaders and moderators, and there must be no unexplained negative reports about you or your clan

### Clan Leader Agreement

All leaders of RCS clans must enforce and abide by our following rules. Failure will result in penalties up to and including the nullification of your verification.

1. You will be fair, mature, and honest in all actions and interactions with your clan members and with the RCS.
2. You will work to foster and maintain a Reddit Clan that is positive, helpful, and active, that enforces Fair Play, and is free from bullying, harassment or discrimination.
3. Your clan will display the RCS badge, and require the Reddit password as found in [wiki](/wiki/rules) before accepting any join requests.
4. You will maintain open communications with the RCS, join and respond to messages in the leader's chat on the RCS discord.
5. You will either maintain your own discord server, or have a shared server available to facilitate communications within your clan. In the event you require assistance, we can help. Many of our RCS servers were set up in-house. You will also offer the [RCS discord](https://discord.gg/X8U9XjD) to your members.
6. You will endeavor to maintain a healthy and functional clan of at least 35 active members. If you encounter difficulties for an extended period, you agree to accept help from the RCS Council in resolving matters before they deteriorate. You may, of course, reach out at any time for assistance from RCS.
7. If you are no longer able to lead effectively, you agree to step down and promote a willing and able candidate who will abide by our Clan Leader Agreement. You will introduce your successor to the RCS Council before the transfer of leadership is complete.
8. If you decide to retire or step down from leadership but do not have an intended successor, you will reach out to the Council before deciding to dispose of the clan.
9. We, the RCS, will provide a positive, helpful and active environment for all members of all Reddit Clans and offer opportunities for participation in the larger community. Members will have access to our RCS wide chats, events, promotions and resources. We will do our best to work with you to help you run your clan and maintain it to whatever extent you request and we are able. We welcome all RCS leaders and their clan members to reach out to the whole of RCS at any time.

## Step Two: Clan Name

Your clan should have a name that is appropriate.

DO NOT have a name that

- Is taken by a current Reddit clan (check the list of [Verified](/clans) Reddit Clans.)
- Could be considered offensive by anyone

Your clan name MUST :

- Be pronounceable
- Be in English

A name with "Reddit" in the title is not required.

If you aren't sure if a name is acceptable, CHECK WITH THE MODERATORS!

### Clan Settings

Your clan shield must resemble all other Reddit clans once you join (ideally during verification as well): white background with small red squares on the top half. You may use any border you like as long as the main badge is the same as the other RCS clans.

Permissions should be set to “invite only”--Players will apply to join (you should not invite them). ONLY accept people with the Reddit password, found on the [official directory page](/wiki/rules). Do not accept those who forgot to include the password in their message , no matter what excuse they may give. Do not invite your friends and tell them the password.

Clan description should read as follows: "Member of the RCS. Password to join at Reddit.com[/r/RedditClanSystem](https://www.reddit.com/r/RedditClanSystem/).” You may use any extra space after that to include whatever information you want--the clan’s donation minimums per season, for example.

We ask you to keep your clan settings as such. This is to create a common theme throughout the entire Reddit Clan System and allow Clans to be identified easily in game.

Although it is optional, most of our clans set their location to Nieu.

When considering being listed on the [official wiki](/wiki/rules), you should think about which category your clan best fits in.

### Accepting New Members

Do Not:

- Give out the password or accept people whose messages do not contain it--everyone must read the rules first! This is to ensure they can follow directions and understand what being in a Reddit Clan means.

Sister/brother clans are allowed for Reddit Clans. RCS clans are each allowed to have a feeder clan. Brother/sister clans would have to apply separately if they also want verification benefits. Members of an official feeder may receive benefits if the feeder also uses the RCS badge and password and follows RCS rules

> **Warning:** If we see you violating the above rules regarding recruitment, we reserve the right to void your clan’s bid for verification without warning.

### Elders and Co-Leaders

A good number of elders/co-leaders to have for a clan is 3-6. You may exercise your own discretion on whom to promote, but be careful--don’t promote people you don’t know well, because they could bring the clan down very easily. However, you should also be prepared for clan growth; even if you only need two elders at the beginning, your clan could expand quickly and if you do not know who to promote, your clan will run into problems, since a couple elders can’t be on all the time and clan applications/problems will go ignored for hours.

As part of the scouting process, we will look to see that leaders are training co-leaders, that co-leaders are training elders, and that elders are training members. You will not lead this clan forever and you should be training your replacement(s) at all times.

If your clan is verified, the Reddit Clan System will not recognize your co-leader(s) as equal to the leader. There must be one leader Point of Contact and only this person will have access to our leader chat. All members will be allowed in the main Discord. The leader may designate additional members to participate in event chats.

## Step Three: Verification

Once you’ve followed all the above instructions and created your clan, you’re ready to start the important stuff!

- Familiarize yourself with the [Reddit clans page](/wiki/rules). Read everything. Did you read it? Really? Go read it again and come back here.
- Follow the rules for recruitment and gain members. (Don’t cheat--we’ll find out. We often encourage current leaders to visit prospective clans) When you've reached more than 35 members and the clan is stable--that is, people are staying, everyone gets along, there’s no drama, the turnover rate is low, things are going well--then you can move on with the rest of the steps.
- After you have that in order, and once you’ve followed every single step above, you may [message the prospective team](https://docs.google.com/forms/d/e/1FAIpQLSeRcXRi0RPcISJIEIGeOHhKuCn2rcx50Bp8EDGRsaV0bUfVQw/viewform?usp=send_form) to apply for your clan’s verification.

When contacted you should be able to provide:

- Your Clan Name
- Your (Leader) IGN - In Game Name
- Your (Leader) Reddit Username
- The type of clan you will be leading (General, Competitive or War)
- Any requirements you will have in your clan

Once the team has received your verification application then the following steps will occur:

- You will be sent a survey about your clan and an invitation to our discord server for applicant clans.
- A Member of the Prospective Clan Team will join your clan for an extended visit. This to ensure that your clan is following and enforcing the rules set by the clan and also to check whether the clan will be a good fit in the Reddit Clan System. This visit will be about 2 weeks in length. They are expected to learn and follow your clan rules, chat with you, and potentially war with you. They should be treated as a real member for the duration of their stay.
- While in your clan, they will look to see if the clan enforces the advertised rules, if there is a vibrant and active community, and that the leadership team works well together and treats everyone with respect.
- You will have the opportunity to ask any questions and may be asked additional questions. You will receive a final survey after the visit.
- The council will discuss your clan at the monthly meeting (occasionally we do this mid-month, but in general assume that we will meet the first week of each month). Finally you will be told the decision. If your clan is accepted, you'll be added to the wiki, your leader added to the chat and your members eligible for anything the RCS offers other members!

Good luck!

(Note: If you have any further questions or require clarification on any of the points listed here, please do not hesitate to [message the mods](https://www.reddit.com/message/compose?to=%2Fr%2FRedditClanSystem), we would be happy to help or offer advice.)`,
  },
  {
    slug: "promoted-leaders",
    redditSlug: "promoted_leaders",
    title: "Promoted Leaders",
    eyebrow: "r/RedditClanSystem Guide: Leading a Clan",
    revisedBy: "DragonBard_Z",
    lastRevisedAt: "2018-01-17T03:15:43.000Z",
    markdown: `If you were promoted to lead a Reddit clan, this page is for you.

You should decide:

- If you want to remain leader, and agree to the [Clan Leader Agreement](/wiki/rules#clan-leader-agreement), you should [contact the moderators](https://www.reddit.com/message/compose?to=%2Fr%2FRedditClanSystem) and explain the circumstances of your promotion and that you wish to remain clan leader.
- You will also need to join the discord: [https://discord.gg/X8U9XjD](https://discord.gg/X8U9XjD)
- If you don't wish to be clan leader, please hand it off to someone who is active and mature. That person should be willing to lead and agree to the agreement terms.`,
  },
];
