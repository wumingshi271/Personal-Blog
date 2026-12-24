import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import satori from "satori";
import sharp from "sharp";

// The same bundled glyphs are used on Windows and the Linux Pages runner.
const fontPath = createRequire(import.meta.url).resolve(
  "@fontsource/noto-sans-sc/files/noto-sans-sc-chinese-simplified-700-normal.woff"
);
let font: Promise<Buffer> | undefined;

// Keep the headline and the result inside the card even with a long CJK
// title. This affects only the artwork, never the page or its metadata.
function fitText(value: string, limit: number) {
  const characters = Array.from(value);
  return characters.length > limit
    ? characters.slice(0, limit - 1).join("") + "…"
    : value;
}

function box(
  style: Record<string, string | number>,
  children?: Parameters<typeof satori>[0]
) {
  return {
    type: "div",
    key: null,
    props: { style: { display: "flex", ...style }, children },
  };
}

export async function renderSocialImage(
  author: string,
  title: string,
  highlight: string
) {
  const chars = Array.from(title);
  const length = chars.reduce(
    (sum, char) => sum + (char.codePointAt(0)! < 128 ? 0.6 : 1),
    0
  );
  const size =
    length > 36 ? 50 : length > 25 ? 65 : length > 12 && length <= 15 ? 62 : 76;
  let balancedWidth = 1000;
  if (length > 15 && length <= 24) {
    let targetChars = Math.ceil(length / 2);
    // Avoid pushing CJK trailing punctuation (e.g. "，") to the start of line 2.
    if (/^[，。？！、：；）》】”’,.?!:;)]$/.test(chars[targetChars] ?? "")) {
      targetChars += 1;
    }
    balancedWidth = Math.min(1000, targetChars * size + 12);
  }
  const card = box(
    {
      width: 1200,
      height: 630,
      padding: 42,
      backgroundColor: "#1e1e2e",
      color: "#cdd6f4",
      fontWeight: 700,
    },
    [
      box(
        {
          width: 1116,
          height: 546,
          flexDirection: "column",
          backgroundColor: "#181825",
          border: "3px solid #45475a",
          borderRadius: 24,
          overflow: "hidden",
        },
        [
          box(
            {
              alignItems: "center",
              padding: "20px 40px",
              borderBottom: "2px solid #45475a",
              fontSize: 28,
              color: "#a6adc8",
            },
            [
              ...["#f38ba8", "#f9e2af", "#a6e3a1"].map(backgroundColor =>
                box({
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  marginRight: 14,
                  backgroundColor,
                })
              ),
              box({ marginLeft: 16 }, `${author}@blog: ~/posts`),
            ]
          ),
          box(
            {
              flexDirection: "column",
              flex: 1,
              justifyContent: "center",
              padding: "0 54px",
            },
            [
              box(
                {
                  fontSize: size,
                  lineHeight: 1.23,
                  wordBreak: "break-all",
                  overflow: "hidden",
                  maxWidth: balancedWidth,
                },
                fitText(title, 54)
              ),
              box(
                {
                  marginTop: 32,
                  alignItems: "center",
                  fontSize: 42,
                  color: "#cba6f7",
                },
                [
                  box({ color: "#a6e3a1", marginRight: 18 }, "$"),
                  box(
                    {
                      flex: 1,
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                    },
                    fitText(highlight || author, 22)
                  ),
                ]
              ),
            ]
          ),
        ]
      ),
    ]
  );
  font ??= readFile(fontPath);
  const svg = await satori(card, {
    width: 1200,
    height: 630,
    graphemeImages: {
      "→":
        "data:image/svg+xml;base64," +
        Buffer.from(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M3 20h33m-12-12 12 12-12 12" stroke="#cba6f7" stroke-width="3.5" fill="none"/></svg>'
        ).toString("base64"),
    },
    fonts: [{ name: "Noto Sans SC", weight: 700, data: await font }],
  });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
}
