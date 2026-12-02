import type { PhotoFraming } from "@/lib/photoFraming";

export const newsCategories = [
  "Vulnerabilities",
  "Cybersecurity",
  "Cyber Attacks",
  "Data Breaches",
  "AI Security",
  "Malware & Ransomware",
  "Vulnerabilities & CVEs",
  "Cloud Security",
  "Digital Privacy",
  "Network Security",
  "Research",
  "Threat Intelligence",
] as const;

export type NewsCategory = (typeof newsCategories)[number];

export interface NewsArticleSection {
  heading: string;
  paragraphs: string[];
  points?: string[];
}

export interface NewsItem {
  id: string;
  title: string;
  category: NewsCategory | (string & {});
  publishedDate: string;
  publishedAt: string;
  excerpt: string; // Level 1: 1-2 lines concise summary for homepage / listing cards
  content: string[];
  sections?: NewsArticleSection[];
  keyHighlights?: string[];
  technicalInformation?: string[]; // Level 2: Technical analysis & attack vectors
  affectedSystems?: string[]; // Level 2: Affected products, protocols, or infrastructure
  securityRecommendations?: string[]; // Level 2: Defensive mitigation steps
  image: string;
  imageAlt: string;
  publisher: string;
  author?: string;
  sourceUrl?: string;
  sourceName?: string;
  readingTimeMinutes?: number;
  linkUrl?: string;
  photoSettings?: PhotoFraming;
  featured?: boolean;
  trending?: boolean;
}

export function getReadingTimeMinutes(article: NewsItem) {
  if (typeof article.readingTimeMinutes === "number" && article.readingTimeMinutes > 0) {
    return article.readingTimeMinutes;
  }

  const sectionText =
    article.sections
      ?.flatMap((section) => [
        section.heading,
        ...section.paragraphs,
        ...(section.points ?? []),
      ])
      .join(" ") ?? "";
  const extraText = [
    ...(article.technicalInformation ?? []),
    ...(article.affectedSystems ?? []),
    ...(article.securityRecommendations ?? []),
    ...(article.keyHighlights ?? []),
  ].join(" ");

  const words = `${article.title} ${article.excerpt} ${(article.content ?? []).join(" ")} ${sectionText} ${extraText}`
    .trim()
    .split(/\s+/).length;

  return Math.max(1, Math.ceil(words / 220));
}

export const newsData: NewsItem[] = [
  {
    id: "news-php2shell",
    title: "Critical PHP2Shell flaws put web servers at risk as scanning begins before patches land",
    category: "Vulnerabilities",
    publishedDate: "December 01, 2026",
    publishedAt: "2026-12-01T00:00:00.000Z",
    excerpt:
      "Two critical PHP vulnerabilities, nicknamed PHP2Shell, allow unauthenticated remote code execution. Attackers began scanning for them hours before fixes were released.",
    content: [],
    keyHighlights: [
      "Both flaws carry a CVSS score of 9.2 and can allow unauthenticated remote code execution.",
      "More than 100 source IPs had used PHP2Shell-branded tooling by the time the coordinated patch release went out.",
      "PHP 8.1 and older receive no upstream fix, so those servers need to be upgraded.",
    ],
    sections: [
      {
        heading: "Two Flaws, One Nickname",
        paragraphs: [
          "CVE-2026-109618 involves an out-of-memory condition that can interrupt PHP while request data is only partly set up, after which cleanup trusts the broken data. CVE-2026-109619 lets internal state outlive the memory behind it, so a later request on the same worker picks it up.",
          "The PHP project says every installation serving web requests is affected, including PHP-FPM, Apache mod_php, php-cgi, FrankenPHP and LiteSpeed, with mod_php rated highest.",
        ],
      },
      {
        heading: "A Messy Disclosure and Early Scanning",
        paragraphs: [
          "The CVE IDs began circulating on forums on October 20 with the wrong release time and an incorrect CVSS score of 10.0, and PHP moved its coordinated release up to October 21. That evening, the firm Calif mistakenly published a video of its proof of concept, which was deleted but copied.",
          "Fastly saw tools named after the bug scanning more than nine hours before the release. Through midday October 22, it logged about 250,000 requests from roughly 3,200 public IPs, though not all of it was hostile: about a third of the traffic labeled itself as defensive, such as patch-state checks.",
        ],
      },
    ],
    technicalInformation: [
      "Successful exploitation works by crashing or corrupting a PHP worker, so successful and failed attempts can look identical from the network edge.",
      "Two look-alike campaigns, React2Shell and the WordPress flaw wp2shell, can inflate counts if they are not ruled out first.",
      "The scanning kits send one or two requests per host to raw IP addresses, which points to mass scanning rather than targeted campaigns.",
    ],
    affectedSystems: [
      "PHP 8.2 to 8.5 web deployments (PHP-FPM, Apache mod_php, php-cgi, FrankenPHP, LiteSpeed)",
      "Unsupported PHP 8.1 and older installations, which get no upstream fix",
    ],
    securityRecommendations: [
      "Upgrade to PHP 8.5.12, 8.4.27, 8.3.36 or 8.2.35.",
      "Migrate any PHP 8.1 or older servers to a supported version.",
      "Check origin logs, such as PHP-FPM and Apache error logs showing worker crashes, since edge logs cannot confirm success.",
      "Monitor for unexpected outbound connections from PHP workers.",
    ],
    image: "/news/php2shell.jpg",
    imageAlt: "PHP2Shell critical PHP vulnerabilities artwork",
    publisher: "SLTC ISACA Student Group",
    author: "Kalindu Himasara",
    readingTimeMinutes: 2,
    sourceUrl: "https://www.fastly.com/blog/how-fastly-detected-and-built-a-coordinated-response-to-php2shell",
    sourceName: "Fastly, “PHP2Shell: Finding the Needles in a 250,000 Request Haystack”",
    featured: true,
    trending: true,
  },
];
