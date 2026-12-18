type ShareMode = "url" | "markdown" | "section";

/** Only keep state that restores a view, never tracking parameters. */
export function listingUrl(current: URL, base: string) {
  const url = new URL(base, current);
  for (const key of ["q", "cat", "status"]) {
    const value = current.searchParams.get(key);
    if (value) url.searchParams.set(key, value);
  }
  url.hash = current.hash;
  return url;
}

export function formatReference(
  mode: ShareMode,
  current: URL,
  canonical: string,
  title: string,
  isPost: boolean
) {
  const url = isPost
    ? new URL(canonical, current)
    : listingUrl(current, canonical);
  if (mode === "section") url.hash = current.hash;
  if (mode !== "markdown") return url.href;

  const label = title.replace(/[\\[\]]/g, "\\$&");
  const href = url.href.replace(/\(/g, "%28").replace(/\)/g, "%29");
  return `[${label}](${href})`;
}

export function pageReference(mode: ShareMode) {
  const postTitle =
    document.querySelector<HTMLElement>("[data-post-title]")?.dataset.postTitle;
  const canonical = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );
  return formatReference(
    mode,
    new URL(location.href),
    canonical?.href ?? location.pathname,
    postTitle || document.title,
    Boolean(postTitle)
  );
}

export function hasSelectedSection() {
  return !!document.querySelector("#article :is(h2,h3,h4,h5,h6):target");
}
