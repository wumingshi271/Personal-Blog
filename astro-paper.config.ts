import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: process.env.SITE_URL || "http://localhost:4321/",
    title: "wumingshi271 的博客",
    description: "这里收录我的技术记录、项目复盘和随笔。",
    author: "wumingshi271",
    lang: "zh-CN",
    timezone: "Asia/Singapore",
    ogImage: "cover.png",
  },
  features: { dynamicOgImage: false, editPost: { enabled: false } },
});
