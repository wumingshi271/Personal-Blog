/**
 * CustomShiki transformer that adds file name labels to code blocks.
 *
 * This transformer looks for the `file="filename"` meta attribute in code blocks
 * and creates a label rendered inside the code window title bar.
 *
 * @param {Object} [options] - Retained for astro.config.ts compatibility
 * @param {string} [options.style="v2"]
 * @param {boolean} [options.hideDot=false]
 */
export const transformerFileName = ({ style = "v2", hideDot = false } = {}) => {
  void style;
  void hideDot;

  return {
    pre(node) {
      const raw = this.options.meta?.__raw?.split(" ");
      if (!raw) return;

      const metaMap = new Map();
      for (const item of raw) {
        const [key, value] = item.split("=");
        if (!key || !value) continue;
        metaMap.set(key, value.replace(/["'`]/g, ""));
      }

      const file = metaMap.get("file");
      if (!file) return;

      node.children.push({
        type: "element",
        tagName: "span",
        properties: {
          class: ["code-filename"],
        },
        children: [
          {
            type: "text",
            value: file,
          },
        ],
      });
    },
  };
};
