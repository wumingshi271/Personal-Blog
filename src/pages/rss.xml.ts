import mdxRenderer from "@astrojs/mdx/server.js";
import rss from "@astrojs/rss";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { getCollection, render } from "astro:content";
import { getSortedPosts } from "@/utils/getSortedPosts";
import { getPostUrl } from "@/utils/getPostPaths";
import { getAssetPath } from "@/utils/withBase";
import { renderedPostToRssHtml } from "@/utils/rssContent";
import config from "@/config";

export async function GET() {
  const posts = getSortedPosts(await getCollection("posts"));
  const container = await AstroContainer.create({
    astroConfig: { site: config.site.url },
  });
  container.addServerRenderer({ renderer: mdxRenderer });
  const items = [];
  for (const post of posts) {
    const { data, id, filePath } = post;
    const link = new URL(
      getPostUrl(id, filePath, config.site.lang),
      config.site.url
    ).href;
    const { Content } = await render(post);
    const html = await container.renderToString(Content, {
      request: new Request(link),
    });
    items.push({
      link,
      title: data.title,
      description: data.description,
      pubDate: data.pubDatetime,
      categories: data.tags,
      content: renderedPostToRssHtml(html, link, config.site.url),
    });
  }

  return rss({
    title: config.site.title,
    description: config.site.description,
    site: config.site.url,
    stylesheet: getAssetPath("rss.xsl"),
    customData: "<language>zh-CN</language>",
    items,
  });
}
