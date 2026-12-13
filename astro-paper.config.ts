import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: process.env.SITE_URL || "http://localhost:4321/",
    title: "wumingshi271 的博客",
    description: "这里记录项目中的技术取舍、排查过程和验证结果，也收录我的随笔。",
    author: "wumingshi271",
    profile: "https://github.com/wumingshi271",
    lang: "zh-CN",
    timezone: "Asia/Singapore",
    ogImage: "cover.png",
  },
  features: {
    dynamicOgImage: true,
    showShelf: true,
    editPost: { enabled: false },
    comments: {
      provider: "giscus",
      repo: "wumingshi271/Personal-Blog",
      repoId: process.env.PUBLIC_GISCUS_REPO_ID ?? "",
      category: process.env.PUBLIC_GISCUS_CATEGORY ?? "Announcements",
      categoryId: process.env.PUBLIC_GISCUS_CATEGORY_ID ?? "",
      mapping: "pathname",
      reactionsEnabled: true,
      inputPosition: "top",
      lang: "zh-CN",
    },
  },
  socials: [
    {
      name: "github",
      url: "https://github.com/wumingshi271",
      linkTitle: "GitHub · wumingshi271",
    },
  ],
});
