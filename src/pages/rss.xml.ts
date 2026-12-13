import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { getSortedPosts } from "@/utils/getSortedPosts";
import { getPostUrl } from "@/utils/getPostPaths";
import { getAssetPath } from "@/utils/withBase";
import { markdownToRssHtml } from "@/utils/rssContent";
import config from "@/config";

export async function GET() {
  const posts = await getCollection("posts");
  const sortedPosts = getSortedPosts(posts);

  return rss({
    title: config.site.title,
    description: config.site.description,
    site: config.site.url,
    stylesheet: getAssetPath("rss.xsl"),
    customData: "<language>zh-CN</language>",
    items: sortedPosts.map(({ data, id, filePath, body }) => {
      const link = new URL(
        getPostUrl(id, filePath, config.site.lang),
        config.site.url
      ).href;
      return {
        link,
        title: data.title,
        description: data.description,
        pubDate: new Date(data.pubDatetime),
        categories: data.tags,
        content: markdownToRssHtml(body, link),
      };
    }),
  });
}
