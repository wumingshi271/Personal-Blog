function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderInline(text: string): string {
  let out = escapeHtml(text);
  // Inline code
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // Links [label](https://...)
  out = out.replace(
    /\[([^\]]+)]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2">$1</a>'
  );
  return out;
}

/**
 * Converts Markdown post body into clean, XML-safe HTML for full-text RSS readers
 * without requiring extra runtime markdown parser dependencies.
 */
export function markdownToRssHtml(
  markdown: string | undefined,
  postUrl: string
): string {
  if (!markdown) return "";

  const blocks: string[] = [];
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("<div") || trimmed === "</div>") {
      i++;
      continue;
    }

    // Fenced code blocks
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(
        `<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`
      );
      continue;
    }

    // Headings
    const headingMatch = /^(#{2,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      blocks.push(`<h${level}>${renderInline(headingMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    // Skip markdown tables cleanly with a link back to the web post
    if (trimmed.startsWith("|")) {
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        i++;
      }
      blocks.push(
        `<p><em>（此处包含数据或对照表格，请<a href="${escapeHtml(postUrl)}">前往原文页面</a>查看完整排版）</em></p>`
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(
          `<li>${renderInline(lines[i].trim().replace(/^[-*]\s+/, ""))}</li>`
        );
        i++;
      }
      blocks.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        `<blockquote><p>${renderInline(quoteLines.join(" "))}</p></blockquote>`
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !/^#{2,4}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("|") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith(">") &&
      !lines[i].trim().startsWith("<div") &&
      lines[i].trim() !== "</div>"
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length) {
      const joined = paraLines.join(" ");
      // Omit relative-path local markdown images that won't resolve cleanly inside RSS
      if (!/^!\[[^\]]*]\(\.\.?\//.test(joined)) {
        blocks.push(`<p>${renderInline(joined)}</p>`);
      }
    }
  }

  return blocks.join("\n");
}
