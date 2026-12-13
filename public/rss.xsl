<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="3.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes" />
  <xsl:template match="/">
    <html lang="zh-CN">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>RSS 订阅 · <xsl:value-of select="/rss/channel/title" /></title>
        <style>
          :root {
            color-scheme: dark;
            --bg: #1e1e2e;
            --surface: #181825;
            --fg: #cdd6f4;
            --muted: #a6adc8;
            --accent: #cba6f7;
            --green: #a6e3a1;
            --border: #45475a;
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: clamp(1.2rem, 4vw, 2.5rem);
            background: var(--bg);
            color: var(--fg);
            font-family: system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
            line-height: 1.75;
          }
          .wrap { max-width: 48rem; margin: 0 auto; }
          .win {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 0.65rem;
            overflow: hidden;
            margin-bottom: 2rem;
          }
          .bar {
            display: flex;
            align-items: center;
            gap: 0.45rem;
            padding: 0.55rem 0.9rem;
            border-bottom: 1px solid var(--border);
            font-family: ui-monospace, Consolas, monospace;
            font-size: 0.8rem;
            color: var(--muted);
          }
          .dot { width: 0.65rem; height: 0.65rem; border-radius: 50%; display: inline-block; }
          .body { padding: 1.25rem 1.4rem; }
          h1 { margin: 0.25rem 0 0.5rem; font-size: 1.55rem; }
          p { margin: 0.4rem 0; color: var(--muted); }
          a { color: var(--accent); text-decoration: none; }
          a:hover { text-decoration: underline; text-underline-offset: 0.22em; }
          .mono { font-family: ui-monospace, Consolas, monospace; }
          .tip {
            margin-top: 0.9rem;
            padding: 0.65rem 0.85rem;
            border: 1px dashed var(--border);
            border-radius: 0.4rem;
            font-size: 0.85rem;
            color: var(--fg);
          }
          .list { list-style: none; margin: 0; padding: 0; }
          .item {
            padding: 1.1rem 0;
            border-bottom: 1px solid var(--border);
          }
          .item-title { font-size: 1.15rem; font-weight: 650; }
          .meta { font-size: 0.8rem; color: var(--muted); margin-top: 0.35rem; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="win">
            <div class="bar">
              <span class="dot" style="background:#f38ba8"></span>
              <span class="dot" style="background:#f9e2af"></span>
              <span class="dot" style="background:#a6e3a1"></span>
              <span style="margin-left:0.5rem">rss.xml — Feed Preview</span>
            </div>
            <div class="body">
              <div class="mono" style="color:var(--green);font-size:0.85rem">$ cat rss.xml</div>
              <h1><xsl:value-of select="/rss/channel/title" /></h1>
              <p><xsl:value-of select="/rss/channel/description" /></p>
              <div class="tip">
                这是一个 RSS 订阅源。复制当前浏览器地址栏链接，粘贴到 <strong>Folo (Follow)</strong>、<strong>NetNewsWire</strong>、<strong>Inoreader</strong> 或 <strong>Feedly</strong> 即可持续订阅更新。
                · <a href="{/rss/channel/link}">返回博客首页 →</a>
              </div>
            </div>
          </div>

          <h2 class="mono" style="font-size:1.05rem;margin-bottom:0.5rem">
            <span style="color:var(--accent)">## </span>最新文章
          </h2>
          <ul class="list">
            <xsl:for-each select="/rss/channel/item">
              <li class="item">
                <div class="item-title">
                  <a href="{link}"><xsl:value-of select="title" /></a>
                </div>
                <p><xsl:value-of select="description" /></p>
                <div class="meta mono"><xsl:value-of select="pubDate" /></div>
              </li>
            </xsl:for-each>
          </ul>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
