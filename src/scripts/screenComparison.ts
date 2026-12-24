import "@/styles/screenComparison.css";

function enhanceComparison(group: HTMLElement) {
  const table = group.querySelector("table");
  const headings = table?.tHead?.rows[0]?.cells;
  const images = table?.tBodies[0]?.rows[0]?.querySelectorAll("img");
  if (!table || headings?.length !== 2 || images?.length !== 2) return;

  const controls = document.createElement("div");
  controls.className = "comparison-switch";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", "选择对照截图");
  const buttons = Array.from(headings, (heading, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = heading.textContent;
    button.addEventListener("click", () => select(index));
    // Keep the focused desktop image visible when the viewport narrows.
    images[index].addEventListener("focus", () => select(index));
    controls.append(button);
    return button;
  });

  function select(index: number) {
    group.dataset.view = index === 0 ? "before" : "after";
    buttons.forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index))
    );
  }

  // Both columns fit without scrolling. Tab should go straight to the image.
  table.closest(".table-wrapper")?.removeAttribute("tabindex");
  group.prepend(controls);
  select(1);
}

document.addEventListener("astro:page-load", () => {
  document
    .querySelectorAll<HTMLElement>(
      "#article [data-screen-comparison]:not([data-view])"
    )
    .forEach(enhanceComparison);
});
