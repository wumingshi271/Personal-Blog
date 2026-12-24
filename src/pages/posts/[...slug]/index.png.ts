import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import config from "@/config";
import { getPostSlug } from "@/utils/getPostPaths";
import { postFilter } from "@/utils/postFilter";
import { renderSocialImage } from "@/utils/renderSocialImage";

export async function getStaticPaths() {
  if (!config.features.dynamicOgImage) return [];
  const posts = await getCollection("posts", postFilter);
  return posts
    .filter(post => !post.data.ogImage)
    .map(({ id, filePath, data }) => ({
      params: { slug: getPostSlug(id, filePath) },
      props: {
        title: data.title,
        highlight: data.ogHighlight ?? data.tags.slice(0, 3).join(" · "),
      },
    }));
}

export const GET: APIRoute = ({ props }) =>
  renderSocialImage(config.site.author, props.title, props.highlight);
