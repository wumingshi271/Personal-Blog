import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: process.env.SITE_URL || "http://localhost:4321/",
    title: "wumingshi271 的博客",
    description: "这里记录项目中的技术取舍、排查过程和验证结果，也收录我的随笔。",
    author: "wumingshi271",
    lang: "zh-CN",
    timezone: "Asia/Singapore",
    ogImage: "cover.png",
  },
  features: { dynamicOgImage: false, editPost: { enabled: false } },
});
