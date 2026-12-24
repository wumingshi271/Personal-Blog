export interface ReadingStats {
  words: number;
  minutes: number;
}

const CJK_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g;
const LATIN_WORD_RE = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

/**
 * Estimates CJK + Latin word count and reading time from raw Markdown source.
 * Fenced code blocks contribute lightly to reading time without inflating prose word count.
 */
export function getReadingStats(markdown: string | undefined): ReadingStats {
  if (!markdown) return { words: 0, minutes: 1 };

  let codeLines = 0;
  const withoutFences = markdown.replace(
    /^```[^\n]*\n([\s\S]*?)^```/gm,
    (_match, body: string) => {
      codeLines += body
        .split("\n")
        .filter(line => line.trim().length > 0).length;
      return " ";
    }
  );

  const plain = withoutFences
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/^import .+ from ["'][^"'\r\n]+["'];?\r?$/gm, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    // A comparison like `created<?` must not consume text up to the next tag.
    .replace(/<\/?[a-z][^<>]*>/gi, " ")
    .replace(/[`*_~>#|]/g, " ")
    .replace(/https?:\/\/\S+/g, " ");

  const cjkCount = plain.match(CJK_RE)?.length ?? 0;
  const latinCount =
    plain.replace(CJK_RE, " ").match(LATIN_WORD_RE)?.length ?? 0;

  const words = cjkCount + latinCount;
  const rawMinutes = cjkCount / 320 + latinCount / 200 + codeLines / 30;
  const minutes = Math.max(1, Math.ceil(rawMinutes));

  return { words, minutes };
}
