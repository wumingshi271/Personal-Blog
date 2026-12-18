import sanitizeHtml from "sanitize-html";

/** Keep the rendered article readable in clients without the site's CSS or JS. */
export function renderedPostToRssHtml(
  html: string,
  postUrl: string,
  siteUrl: string
): string {
  const base = new URL(siteUrl).pathname.replace(/\/+$/, "");
  const absoluteUrl: sanitizeHtml.Transformer = (tagName, attribs) => {
    const key = tagName === "img" ? "src" : "href";
    const value = attribs[key]?.trim();
    if (value && URL.canParse(value, postUrl)) {
      const url = new URL(value, postUrl);
      // Astro's generated assets already include the base. Raw site-relative
      // links in Markdown may still need it when hosted under a project path.
      if (
        value.startsWith("/") &&
        !value.startsWith("//") &&
        base &&
        url.pathname !== base &&
        !url.pathname.startsWith(base + "/")
      ) {
        url.pathname = base + url.pathname;
      }
      attribs[key] = url.href;
    } else {
      delete attribs[key];
    }
    return { tagName, attribs };
  };

  return sanitizeHtml(html, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img",
      "del",
      "details",
      "summary",
    ],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["src", "alt", "title"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
      ol: ["start"],
      span: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    transformTags: { a: absoluteUrl, img: absoluteUrl },
    exclusiveFilter(frame) {
      // Strip Shiki's wrappers and the filename appended to the code sample.
      if (frame.tag === "span") {
        return frame.attribs.class === "code-filename" ? true : "excludeTag";
      }
      if (frame.tag === "a" && !frame.attribs.href) return "excludeTag";
      return frame.tag === "img" && !frame.attribs.src;
    },
  });
}
