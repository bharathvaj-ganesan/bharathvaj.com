export const SITE = {
  website: "https://bharathvaj.com/", // replace this with your deployed domain
  author: "Bharathvaj Ganesan",
  profile: "https://bharathvaj.com/",
  desc: "Bharathvaj Ganesan leads AI Engineering at Chargebee and writes about AI agents, security, JavaScript and building software.",
  title: "Bharathvaj Ganesan",
  lightAndDarkMode: true,
  postPerIndex: 8,
  postPerPage: 4,
  minPostsToIndexTag: 3, // tag pages with fewer posts are hidden from search engines
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
  showArchives: true,
  showBackButton: true, // show back button in post detail
  editPost: {
    enabled: true,
    text: "Suggest Changes",
    url: "https://github.com/bharathvaj-ganesan/bharathvaj.com/edit/main/",
  },
  dynamicOgImage: true,
  lang: "en", // html lang code. Set this empty and default will be "en"
  timezone: "Asia/Kolkata", // Default global timezone (IANA format) https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
} as const;
