import { listingUrl } from "@/utils/shareReference";

export function rememberListing() {
  const path =
    document.querySelector<HTMLElement>("main[data-backurl]")?.dataset.backurl;
  if (!path) return;
  const url = listingUrl(new URL(location.href), path);
  try {
    sessionStorage.setItem("backUrl", url.pathname + url.search + url.hash);
  } catch {
    // BackButton keeps its home link if browser storage is unavailable.
  }
}
