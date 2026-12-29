import {
  COC_RECRUITMENT_THREADS_URL,
  COC_RECRUIT_SUBREDDIT_URL,
  RCS_DISCORD_URL,
  RCS_MODMAIL_URL,
  RCS_RETIREMENT_FORM_URL,
  RCS_SUBREDDIT_URL,
  RCS_WIKI_BASE_URL,
  SUPERCELL_TOS_URL,
} from "@/constants/links";
import type { RecruitmentStatus } from "@/stores/clans";

export type TextSegment =
  | string
  | { type: "strong"; text: string }
  | { type: "link"; text: string; to: string }
  | { type: "external"; text: string; href: string };

export type InlineContent = Array<TextSegment>;

export type WikiBlock =
  | { type: "paragraph"; content: InlineContent }
  | { type: "unordered-list"; items: Array<InlineContent> }
  | { type: "ordered-list"; items: Array<InlineContent> }
  | { type: "callout"; variant: "rule" | "warning"; content: InlineContent }
  | {
      type: "status-legend";
      items: Array<{ status: RecruitmentStatus; label: string; description: string }>;
    }
  | {
      type: "directory-cta";
      heading: string;
      description: string;
      to: string;
      buttonLabel: string;
    };

export interface WikiSection {
  id: string;
  heading: string;
  level: 2 | 3 | 4;
  blocks: Array<WikiBlock>;
}

export interface WikiPage {
  slug: string;
  title: string;
  eyebrow: string;
  lastRevised: string;
  revisedBy: string;
  sourceUrl: string;
  introBlocks: Array<WikiBlock>;
  sections: Array<WikiSection>;
}

const CLAN_LEADER_AGREEMENT_ITEMS: Array<InlineContent> = [
  [
    "You will be fair, mature, and honest in all actions and interactions with your clan members and with the RCS.",
  ],
  [
    "You will work to foster and maintain a Reddit Clan that is positive, helpful, and active, that enforces Fair Play, and is free from bullying, harassment or discrimination.",
  ],
  [
    "Your clan will display the RCS badge, and require the Reddit password as found in ",
    { type: "link", text: "wiki", to: "/wiki/rules" },
    " before accepting any join requests.",
  ],
  [
    "You will maintain open communications with the RCS, join and respond to messages in the leader's chat on the RCS discord.",
  ],
  [
    "You will either maintain your own discord server, or have a shared server available to facilitate communications within your clan. In the event you require assistance, we can help. Many of our RCS servers were set up in-house. You will also offer the ",
    { type: "external", text: "RCS discord", href: RCS_DISCORD_URL },
    " to your members.",
  ],
  [
    "You will endeavor to maintain a healthy and functional clan of at least 35 active members. If you encounter difficulties for an extended period, you agree to accept help from the RCS Council in resolving matters before they deteriorate. You may, of course, reach out at any time for assistance from RCS.",
  ],
  [
    "If you are no longer able to lead effectively, you agree to step down and promote a willing and able candidate who will abide by our Clan Leader Agreement. You will introduce your successor to the RCS Council before the transfer of leadership is complete.",
  ],
  [
    "If you decide to retire or step down from leadership but do not have an intended successor, you will reach out to the Council before deciding to dispose of the clan.",
  ],
  [
    "We, the RCS, will provide a positive, helpful and active environment for all members of all Reddit Clans and offer opportunities for participation in the larger community. Members will have access to our RCS wide chats, events, promotions and resources. We will do our best to work with you to help you run your clan and maintain it to whatever extent you request and we are able. We welcome all RCS leaders and their clan members to reach out to the whole of RCS at any time.",
  ],
];

export const WIKI_PAGES: Array<WikiPage> = [
  {
    slug: "rules",
    title: "Official Clan System & Rules",
    eyebrow: "r/RedditClanSystem Wiki",
    lastRevised: "2026-11-08",
    revisedBy: "clashingdofd",
    sourceUrl: `${RCS_WIKI_BASE_URL}/official_reddit_clan_system/`,
    introBlocks: [],
    sections: [
      {
        id: "the-reddit-clan-system",
        heading: "1. The Reddit Clan System",
        level: 2,
        blocks: [
          {
            type: "paragraph",
            content: [
              "We are a community of fun, active clans, each with our own leadership, game play focus, and direction. We have competitive, all-TH16 war clans, farm war clans, social clans that war casually, chill clans that don’t war at all, clans for lower TH development, large family clans, small independent clans, and so many more.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "We offer every member of every RCS clan access to our discord, our community-wide events, contests, and giveaways, and an opportunity to be a part of a large, well-organized alliance for clashers. We offer leaders a dedicated discord channel for sharing, support, chats and inter-clan exchanges.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "If you’d like to join us in an RCS clan, please take a look at our verified RCS clan list below. Confirm you meet the requirements of the clan you’d like to join, and follow the directions in Section 3 “How to Join a Verified Clan.”",
            ],
          },
        ],
      },
      {
        id: "clan-rules",
        heading: "2. Clan Rules",
        level: 2,
        blocks: [
          {
            type: "paragraph",
            content: [
              "While clans may maintain their own distinct set of clan specific rules, the following applies to every clan in the RCS",
            ],
          },
          {
            type: "unordered-list",
            items: [
              ["Be mature"],
              ["Be polite"],
              ["No hate speech"],
              ["No disruptive behavior"],
              [
                "Be active; whenever possible, advise clan leadership of any periods of extended inactivity",
              ],
              [
                "FairPlay We enforce the game’s terms of service, and the use of any mod, hack or exploit that facilitates cheating or illegal game play is prohibited. This includes but is not limited to unauthorized third party apps that interact directly with the game, and the use of copies of the game running on third party servers. Members found using any form of prohibited game play will face disciplinary action up to and including being kicked from the clan and a ban from the Reddit Clan System. Please refer to the ",
                { type: "external", text: "SuperCell Terms of Service", href: SUPERCELL_TOS_URL },
                " for details",
              ],
              [
                "All membership and roster determinations are the sole purview of each clan, and autonomously adjudicated. If a member is expelled and believes there is cause for complaint, and is unable or unwilling to discuss the matter with the clan leadership, we are willing to address concerns ",
                { type: "external", text: "message the mods", href: RCS_MODMAIL_URL },
              ],
              [
                "All RCS clans require the RCS password for entry. The password is ",
                { type: "strong", text: "fox" },
                " and in-game join requests missing the password will be denied",
              ],
              [
                "All members have access to the ",
                { type: "external", text: "RCS discord", href: RCS_DISCORD_URL },
              ],
            ],
          },
        ],
      },
      {
        id: "clan-leader-agreement",
        heading: "Clan Leader Agreement",
        level: 3,
        blocks: [
          {
            type: "paragraph",
            content: [
              "All leaders of RCS clans must enforce and abide by our following rules. Failure will result in penalties up to and including the nullification of your verification.",
            ],
          },
          {
            type: "ordered-list",
            items: CLAN_LEADER_AGREEMENT_ITEMS,
          },
        ],
      },
      {
        id: "how-to-join",
        heading: "3. How to Join a Verified Clan",
        level: 2,
        blocks: [
          {
            type: "paragraph",
            content: [
              "All RCS clans are set to “Invite Only” and require the RCS password (as detailed above) in all join requests. However, every RCS clan maintains its own requirements for entry and judges each applicant independently.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Please take note of each clan’s requirements, and be advised there may be a variety of reasons a clan may accept or deny applicants.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Every verified RCS clan is listed below. You may either request to join in-game, or you may join the clan’s or the RCS’s discord to communicate with leadership with questions and join requests. Please be sure to confirm the clan's requirements for entry, as many do not accept in-game requests, and will require that you join their discord server.",
            ],
          },
          {
            type: "paragraph",
            content: [
              'Please be aware not all clans with "Reddit" in their name are in the RCS. If uncertain, check the leader name against our list of verified clans, or click the “Clan Tag” to be taken directly in-game.',
            ],
          },
          {
            type: "status-legend",
            items: [
              {
                status: "open",
                label: "Accepting",
                description: "Currently accepting new member applications",
              },
              {
                status: "contact",
                label: "Contact",
                description: "Contact the clan with inquiries regarding new member applications",
              },
              {
                status: "closed",
                label: "Not accepting",
                description:
                  "Not actively accepting new member applications, contact directly with inquiries",
              },
            ],
          },
        ],
      },
      {
        id: "competitive-war-clans",
        heading: "Competitive War Clans",
        level: 3,
        blocks: [
          {
            type: "paragraph",
            content: [
              "Clans that take wars seriously, and require members to war with strategy and three-star intention. Will often push into higher leagues for CWL. RCS event participation rate is frequent, clan games are completed every month, and clan capitals are well developed. Typically will carry only higher town hall levels in wars.",
            ],
          },
        ],
      },
      {
        id: "social-clans",
        heading: "Social Clans",
        level: 3,
        blocks: [
          {
            type: "paragraph",
            content: [
              "Clans that may take war seriously or expect 100% participation from members and tend to participate heavily in RCS events or events with other clans. These clans complete clan games every season and participate in Supercell Clan War Leagues but may not be pushing for higher leagues. Social Clans have a wider variety of town halls in their clan and wars.",
            ],
          },
        ],
      },
      {
        id: "clan-focused-clans",
        heading: "Clan Focused Clans",
        level: 3,
        blocks: [
          {
            type: "paragraph",
            content: [
              "Clans that focus on their own cultures and experience. War frequency may vary from clan to clan. Clan games are completed every season. Members of these clans may socialize with the rest of the RCS community, but event participation (and advertising of these events) may be limited. These clans may be for a variety of town hall levels.",
            ],
          },
        ],
      },
      {
        id: "war-farm-clans",
        heading: "War Farm Clans",
        level: 3,
        blocks: [
          {
            type: "paragraph",
            content: [
              "Clans that war for loot in coordinated syncs within closed alliances. Every war spin is 50v50. Inquire with each specific clan about opening up roster spots, participation in Clan War Leagues, clan games, and Clan Capital.",
            ],
          },
        ],
      },
      {
        id: "official-family-clans",
        heading: "Official Family Clans",
        level: 3,
        blocks: [
          {
            type: "paragraph",
            content: [
              "Official family clans are recognized by the RCS as connected to a verified clan, but are not verified themselves. They are run by a subset of the verified clan's leadership, may operate closely with the verified clan, and are generally a sister or feeder to the verified clan.",
            ],
          },
          {
            type: "directory-cta",
            heading: "Verified Clan Directory",
            description:
              "Browse Competitive War, Social, Clan Focused, War Farm, and Official Family Clans in the interactive directory.",
            to: "/clans",
            buttonLabel: "Open clan directory",
          },
        ],
      },
      {
        id: "how-to-become-a-reddit-clan",
        heading: "4. How To Become a Reddit Clan",
        level: 2,
        blocks: [
          {
            type: "paragraph",
            content: [
              "The RCS is happy to welcome new clans that would like to be part of our family! If the above information sounds good to you and you think your clan could benefit from being part of our community, ",
              {
                type: "link",
                text: "please read here for more information on how to apply for verification",
                to: "/wiki/prospective-clans",
              },
              ".",
            ],
          },
          {
            type: "callout",
            variant: "warning",
            content: [
              "If you do not have a clan but would like to start one: BE WARNED!!! Starting a new clan is incredibly difficult in the day and age of Clan Levels and you will be expected to recruit and build the clan yourself before applying for verification. You will be unable to apply until you are level 5 and have 35+ members.",
            ],
          },
        ],
      },
      {
        id: "retiring-from-leadership",
        heading: "5. When Retiring from Leadership",
        level: 2,
        blocks: [
          {
            type: "paragraph",
            content: [
              "If you feel you are unable to fulfill the requirements of being a clan leader any longer, please be proactive in retiring. Several clan leaders have retired already due to real world time constraints. A replacement leader should promoted from within the clan and the mods should be contacted. Pick someone who would make a good leader and (if possible) agrees to lead ahead of time. You can then promote them and either continue being a member or leave if quitting Clash of Clans. Please recall the ",
              {
                type: "link",
                text: "Clan Leader Agreement",
                to: "/wiki/rules#clan-leader-agreement",
              },
              ". Your successor should be willing to agree to it also. If you don't have a successor, but need to step down, you agree to ",
              { type: "external", text: "contact us", href: RCS_RETIREMENT_FORM_URL },
              ".",
            ],
          },
          {
            type: "paragraph",
            content: [
              "If you were promoted to leader you should read ",
              { type: "link", text: "this page", to: "/wiki/promoted-leaders" },
              ".",
            ],
          },
          {
            type: "paragraph",
            content: [
              "All new leaders must message the mods to have the clan's information updated! Failure to do so may result in removal of verification.",
            ],
          },
        ],
      },
      {
        id: "other-information",
        heading: "6. Other information",
        level: 2,
        blocks: [
          {
            type: "paragraph",
            content: [
              'Note: Any "Reddit [something]" clan not listed on this page is not official and not associated with us in any way, even if they have the same shield or even same name -- check who the leader is before joining. If you are a leader of one of these clans, feel free to contact the moderators about making your clan verified.',
            ],
          },
          {
            type: "paragraph",
            content: [
              "Is your clan leader inactive? Has there been an issue they have not been able to resolve? ",
              { type: "external", text: "Click here", href: RCS_MODMAIL_URL },
              " to message the moderators of the subreddit and get them on the job. If possible, please provide screenshots of abuse or offensive behavior.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Have a clan you would like to advertise? Are you a player looking for alternative clans? Look for our periodic ",
              {
                type: "external",
                text: "clan recruitment threads",
                href: COC_RECRUITMENT_THREADS_URL,
              },
              " or ",
              { type: "external", text: "/r/ClashOfClansRecruit", href: COC_RECRUIT_SUBREDDIT_URL },
              "!",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "prospective-clans",
    title: "How to Become a Reddit Clan",
    eyebrow: "r/RedditClanSystem Guide",
    lastRevised: "2025-02-19",
    revisedBy: "clashingdofd",
    sourceUrl: `${RCS_WIKI_BASE_URL}/prospective_clans/`,
    introBlocks: [
      {
        type: "paragraph",
        content: [
          "So your clan is interested in becoming a member of the Reddit Clan System! Great!",
        ],
      },
      {
        type: "paragraph",
        content: [
          "This will entitle your members to participate in all our events (pushes, special wars, tournaments, etc) and our main chats with other RCS members about the game, strategy and general socialization. It also entitles you to be part of our leadership chat, access our resources and other leaders, and to post to our recruitment posts on ",
          { type: "external", text: "r/RedditClanSystem", href: RCS_SUBREDDIT_URL },
          ". It also allows your clan to be listed in our wiki.",
        ],
      },
      {
        type: "paragraph",
        content: [
          "This process is outlined you will have to be organized and responsible. If your clan becomes verified, those responsibilities will grow. We expect a lot out of our clan leaders. Most of all we ask that our leaders lead responsibly and keep their clan a quality place to clash.",
        ],
      },
      {
        type: "paragraph",
        content: ["Take this seriously and be realistic, please."],
      },
      {
        type: "callout",
        variant: "rule",
        content: [
          "Clans must be active and established with their own rules and culture and a stable membership. (>35 members, not including inactive accounts, Minimum Clan Level 5)",
        ],
      },
    ],
    sections: [
      {
        id: "step-one-preliminary-requirements",
        heading: "Step One: The Preliminary Requirements",
        level: 2,
        blocks: [
          {
            type: "paragraph",
            content: [
              "Please read the requirements below to confirm your eligibility before you begin the application process.",
            ],
          },
          {
            type: "unordered-list",
            items: [
              ["Read the entirety of this page and agree to all our rules and tenets"],
              ["You have an active and valid discord account"],
              [
                "Your clan has at least 35 active members that are not alts or minis (Please do not ask us to help you recruit if you fail to meet this requirement; the requirement is one you must meet before you can apply for membership)",
              ],
              ["Your clan is at least level 5"],
              [
                "You and your clan are conversant in English, and it must be the dominant language in your in-game chat",
              ],
              [
                "If you have ever been a member of a RCS clan, the respective clan leader must support your application for membership",
              ],
              [
                "You must be in good standing with RCS leaders and moderators, and there must be no unexplained negative reports about you or your clan",
              ],
            ],
          },
        ],
      },
      {
        id: "prospective-leader-agreement",
        heading: "Clan Leader Agreement",
        level: 3,
        blocks: [
          {
            type: "paragraph",
            content: [
              "All leaders of RCS clans must enforce and abide by our following rules. Failure will result in penalties up to and including the nullification of your verification.",
            ],
          },
          {
            type: "ordered-list",
            items: CLAN_LEADER_AGREEMENT_ITEMS,
          },
        ],
      },
      {
        id: "step-two-clan-name",
        heading: "Step Two: Clan Name",
        level: 2,
        blocks: [
          {
            type: "paragraph",
            content: ["Your clan should have a name that is appropriate."],
          },
          {
            type: "paragraph",
            content: ["DO NOT have a name that"],
          },
          {
            type: "unordered-list",
            items: [
              [
                "Is taken by a current Reddit clan (check the list of ",
                { type: "link", text: "Verified", to: "/clans" },
                " Reddit Clans.)",
              ],
              ["Could be considered offensive by anyone"],
            ],
          },
          {
            type: "paragraph",
            content: ["Your clan name MUST :"],
          },
          {
            type: "unordered-list",
            items: [["Be pronounceable"], ["Be in English"]],
          },
          {
            type: "paragraph",
            content: ['A name with "Reddit" in the title is not required.'],
          },
          {
            type: "paragraph",
            content: ["If you aren't sure if a name is acceptable, CHECK WITH THE MODERATORS!"],
          },
        ],
      },
      {
        id: "clan-settings",
        heading: "Clan Settings",
        level: 3,
        blocks: [
          {
            type: "paragraph",
            content: [
              "Your clan shield must resemble all other Reddit clans once you join (ideally during verification as well): white background with small red squares on the top half. You may use any border you like as long as the main badge is the same as the other RCS clans.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Permissions should be set to “invite only”--Players will apply to join (you should not invite them). ONLY accept people with the Reddit password, found on the ",
              { type: "link", text: "official directory page", to: "/wiki/rules" },
              ". Do not accept those who forgot to include the password in their message , no matter what excuse they may give. Do not invite your friends and tell them the password.",
            ],
          },
          {
            type: "paragraph",
            content: [
              'Clan description should read as follows: "Member of the RCS. Password to join at Reddit.com',
              { type: "external", text: "/r/RedditClanSystem", href: RCS_SUBREDDIT_URL },
              ".” You may use any extra space after that to include whatever information you want--the clan’s donation minimums per season, for example.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "We ask you to keep your clan settings as such. This is to create a common theme throughout the entire Reddit Clan System and allow Clans to be identified easily in game.",
            ],
          },
          {
            type: "paragraph",
            content: ["Although it is optional, most of our clans set their location to Nieu."],
          },
          {
            type: "paragraph",
            content: [
              "When considering being listed on the ",
              { type: "link", text: "official wiki", to: "/wiki/rules" },
              ", you should think about which category your clan best fits in.",
            ],
          },
        ],
      },
      {
        id: "accepting-new-members",
        heading: "Accepting New Members",
        level: 3,
        blocks: [
          {
            type: "paragraph",
            content: ["Do Not:"],
          },
          {
            type: "unordered-list",
            items: [
              [
                "Give out the password or accept people whose messages do not contain it--everyone must read the rules first! This is to ensure they can follow directions and understand what being in a Reddit Clan means.",
              ],
            ],
          },
          {
            type: "paragraph",
            content: [
              "Sister/brother clans are allowed for Reddit Clans. RCS clans are each allowed to have a feeder clan. Brother/sister clans would have to apply separately if they also want verification benefits. Members of an official feeder may receive benefits if the feeder also uses the RCS badge and password and follows RCS rules",
            ],
          },
          {
            type: "callout",
            variant: "warning",
            content: [
              "If we see you violating the above rules regarding recruitment, we reserve the right to void your clan’s bid for verification without warning.",
            ],
          },
        ],
      },
      {
        id: "elders-and-co-leaders",
        heading: "Elders and Co-Leaders",
        level: 3,
        blocks: [
          {
            type: "paragraph",
            content: [
              "A good number of elders/co-leaders to have for a clan is 3-6. You may exercise your own discretion on whom to promote, but be careful--don’t promote people you don’t know well, because they could bring the clan down very easily. However, you should also be prepared for clan growth; even if you only need two elders at the beginning, your clan could expand quickly and if you do not know who to promote, your clan will run into problems, since a couple elders can’t be on all the time and clan applications/problems will go ignored for hours.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "As part of the scouting process, we will look to see that leaders are training co-leaders, that co-leaders are training elders, and that elders are training members. You will not lead this clan forever and you should be training your replacement(s) at all times.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "If your clan is verified, the Reddit Clan System will not recognize your co-leader(s) as equal to the leader. There must be one leader Point of Contact and only this person will have access to our leader chat. All members will be allowed in the main Discord. The leader may designate additional members to participate in event chats.",
            ],
          },
        ],
      },
      {
        id: "step-three-verification",
        heading: "Step Three: Verification",
        level: 2,
        blocks: [
          {
            type: "paragraph",
            content: [
              "Once you’ve followed all the above instructions and created your clan, you’re ready to start the important stuff!",
            ],
          },
          {
            type: "unordered-list",
            items: [
              [
                "Familiarize yourself with the ",
                { type: "link", text: "Reddit clans page", to: "/wiki/rules" },
                ". Read everything. Did you read it? Really? Go read it again and come back here.",
              ],
              [
                "Follow the rules for recruitment and gain members. (Don’t cheat--we’ll find out. We often encourage current leaders to visit prospective clans) When you've reached more than 35 members and the clan is stable--that is, people are staying, everyone gets along, there’s no drama, the turnover rate is low, things are going well--then you can move on with the rest of the steps.",
              ],
              [
                "After you have that in order, and once you’ve followed every single step above, you may ",
                {
                  type: "external",
                  text: "message the prospective team",
                  href: RCS_RETIREMENT_FORM_URL,
                },
                " to apply for your clan’s verification.",
              ],
            ],
          },
          {
            type: "paragraph",
            content: ["When contacted you should be able to provide:"],
          },
          {
            type: "unordered-list",
            items: [
              ["Your Clan Name"],
              ["Your (Leader) IGN - In Game Name"],
              ["Your (Leader) Reddit Username"],
              ["The type of clan you will be leading (General, Competitive or War)"],
              ["Any requirements you will have in your clan"],
            ],
          },
          {
            type: "paragraph",
            content: [
              "Once the team has received your verification application then the following steps will occur:",
            ],
          },
          {
            type: "unordered-list",
            items: [
              [
                "You will be sent a survey about your clan and an invitation to our discord server for applicant clans.",
              ],
              [
                "A Member of the Prospective Clan Team will join your clan for an extended visit. This to ensure that your clan is following and enforcing the rules set by the clan and also to check whether the clan will be a good fit in the Reddit Clan System. This visit will be about 2 weeks in length. They are expected to learn and follow your clan rules, chat with you, and potentially war with you. They should be treated as a real member for the duration of their stay.",
              ],
              [
                "While in your clan, they will look to see if the clan enforces the advertised rules, if there is a vibrant and active community, and that the leadership team works well together and treats everyone with respect.",
              ],
              [
                "You will have the opportunity to ask any questions and may be asked additional questions. You will receive a final survey after the visit.",
              ],
              [
                "The council will discuss your clan at the monthly meeting (occasionally we do this mid-month, but in general assume that we will meet the first week of each month). Finally you will be told the decision. If your clan is accepted, you'll be added to the wiki, your leader added to the chat and your members eligible for anything the RCS offers other members!",
              ],
            ],
          },
          {
            type: "paragraph",
            content: ["Good luck!"],
          },
          {
            type: "paragraph",
            content: [
              "(Note: If you have any further questions or require clarification on any of the points listed here, please do not hesitate to ",
              { type: "external", text: "message the mods", href: RCS_MODMAIL_URL },
              ", we would be happy to help or offer advice.)",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "promoted-leaders",
    title: "Promoted Leaders",
    eyebrow: "r/RedditClanSystem Guide: Leading a Clan",
    lastRevised: "2018-01-17",
    revisedBy: "DragonBard_Z",
    sourceUrl: `${RCS_WIKI_BASE_URL}/promoted_leaders/`,
    introBlocks: [
      {
        type: "paragraph",
        content: ["If you were promoted to lead a Reddit clan, this page is for you."],
      },
      {
        type: "paragraph",
        content: ["You should decide:"],
      },
      {
        type: "unordered-list",
        items: [
          [
            "If you want to remain leader, and agree to the ",
            {
              type: "link",
              text: "Clan Leader Agreement",
              to: "/wiki/rules#clan-leader-agreement",
            },
            ", you should ",
            { type: "external", text: "contact the moderators", href: RCS_MODMAIL_URL },
            " and explain the circumstances of your promotion and that you wish to remain clan leader.",
          ],
          [
            "You will also need to join the discord: ",
            { type: "external", text: RCS_DISCORD_URL, href: RCS_DISCORD_URL },
          ],
          [
            "If you don't wish to be clan leader, please hand it off to someone who is active and mature. That person should be willing to lead and agree to the agreement terms.",
          ],
        ],
      },
    ],
    sections: [],
  },
];
