# wumingshi271 的博客

简体中文静态博客，使用 [AstroPaper v7.2.1](https://github.com/satnaing/astro-paper/tree/v7.2.1)（提交 `217c4e3362aa481951a6e1cc8ebde4a468f1074c`）。原始选型材料见 [项目调研](docs/research/STATIC_BLOG_RESEARCH.md)。主题的 MIT 许可证保存在 [LICENSE](LICENSE)。

## 本地预览

本地与 GitHub Actions 均使用 Node.js **24.22.3** 和 pnpm **11.25.0**。先在当前终端切换到该 Node 版本；使用 fnm 时可在项目根目录运行 `fnm install 24.22.3` 和 `fnm use 24.22.3`。如果尚未安装 pnpm，可运行 `npm install --global pnpm@11.25.0`。

```powershell
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm dev
```

打开终端打印的地址，默认是 [本地首页](http://localhost:4321/)。开发模式会随文件修改刷新。要检查正式发布效果和全文搜索，先停止开发服务器，再运行：

```powershell
pnpm build
pnpm preview
```

构建依次运行 Astro 类型检查、静态生成和 Pagefind 索引。可部署文件都在 `dist/`，应通过 HTTP 预览。

只想看本次交付的成品，也可以在项目根目录直接运行 `python -m http.server 4321 --bind 127.0.0.1 --directory dist`，然后打开 [本地预览](http://127.0.0.1:4321/)。这条命令仅依赖 Python，更新文章后仍需重新构建。

## 写一篇文章

在 `src/content/posts/` 新建 Markdown，例如 `my-first-note.md`。文件名决定文章网址 `/posts/my-first-note/`。以下开头可以直接复制，将日期换成实际发布日期：

```markdown
---
title: 一次项目复盘
description: 这次改了什么，以及我是怎么验证的。
pubDatetime: 2026-11-29T09:00:00+08:00
tags: [项目复盘, 技术记录]
featured: false
draft: true
---

## 起因

在这里写正文。
```

- 署名默认是 `wumingshi271`。标题、日期和摘要为必填字段。补充修改日期可使用 `modDatetime`，格式与发布日期相同。
- 本地编辑草稿时可以使用编辑器的 Markdown 预览。准备发文后，把 `draft` 改为 `false`，运行 `pnpm build` 和 `pnpm preview` 检查排版。草稿不会生成公开文章页，也不会进入标签、RSS 或搜索。生产构建按站点时区 Asia/Singapore 判断发布日期，未来日期的文章需要在到期后再次构建。
- `featured: true` 把文章放到首页精选。其余文章按最近修改或发表时间进入「最近更新」；「全部文章」始终按首次发表时间倒序排列。
- 插图可放入 `src/assets/images/`，在上述文章中写 `![实验装置的正面照片](../../assets/images/setup.jpg)`。该相对路径从文章文件所在目录起算，Astro 会随构建输出图片，部署到仓库子路径时仍然有效。

## 系列、导读和文章分享图

在文章开头的 YAML 中可以按需加入下列字段。

```yaml
series: { name: 建站笔记, order: 2 }
related:
  id: why-astropaper
  reason: 为什么可以单独调整首页，还能继续用 Markdown 写文章？
ogHighlight: 939 → 561 px
```

- 同一系列用相同的 `name` 和不同的正整数 `order`。至少有两篇公开文章时，文末自动显示顺序和当前进度。
- `related.id` 填目标文章相对 `src/content/posts/` 的内容 ID，省略扩展名。推荐理由会合并到同一目标的系列或相邻导航。自己、草稿和不存在的目标会被忽略。
- 构建时为公开文章生成 1200 × 630 的 `index.png`，默认用标题和标签。可用 `ogHighlight` 替换标签，或用 `ogImage` 指定自己的图片。放在 `public/` 下的图片写成 `/cover.png`，放在源码目录的图片写成 `../../assets/images/mobile-after.png`。字体只在生成 PNG 时使用。首页等普通页面沿用 `public/cover.png`。
- 在包含两列的 Markdown 表格外包一层 `<div data-screen-comparison>` 和 `</div>`，表格前后各留一行空行。第一行为表头，下一行放两幅等比例图片，再下一行写图注。手机默认显示右图，禁用脚本时两张图均保留。可直接参考[首屏复盘](src/content/posts/mobile-first-screen.md)。
- 给代码块标注文件名时，在语言名后追加 `file="journal.css"`。超出可用宽度的代码才会显示折行开关。长日志可以用原生 `<details>` 和 `<summary>` 收起。

草稿标记只影响站点生成。公开仓库里的 Markdown 仍然可以被读取，未脱敏的日志和未获授权的资料请留在公开仓库之外。

## 搜索、项目和书影音游

- 按 `Ctrl+K`（Mac 用 `⌘K`）搜索文章、项目和书影音游条目，也可以复制链接、切换主题或随机阅读。最后的全文搜索选项只查公开文章。桌面终端支持 `search 手机`、`open about.md`、`open rss.xml`，运行 `ls` 查看可用路径。按一次 Tab 补全，再按 Tab 离开。
- [近况](src/data/about.ts)用 `projectId` 或 `shelfId` 关联[项目](src/data/projects.ts)和[书影音游](src/data/shelf.ts)。保留已有条目的 ID，以免破坏读者保存的锚点。项目的 `postId` 只有在对应文章公开后才会生成文章入口。
- 书架的 `total` 仅在知道总量时填写。等级可用 `unit: "开拓等级"` 并省略总量。分类与状态可组合筛选，复制页面链接会保留筛选和有效锚点。

可以手动编辑书架，或在本地运行下面的只读工具。将 `YOUR_BANGUMI_ID` 换成自己的 Bangumi 用户名。

```powershell
node scripts/sync-bangumi.mjs YOUR_BANGUMI_ID 50
node scripts/sync-bangumi.mjs --check
```

第一条命令读取指定数量的收藏（默认 20 条，按过滤前计数），输出 JSON 供核对合并，保留搁置和抛弃状态。跳过的记录会单独报数。请确认笔记、评分和条目 ID 后再写入书架。第二条命令联网核对现有 Bangumi 链接的作品名和类别。两条命令都不会自动写文件，构建和日常访问不依赖 Bangumi。

## 订阅与评论

`/subscribe/` 提供复制订阅地址、原始 XML 和最近文章。`/rss.xml` 继续提供全文，保留正文里的图表和代码。构建使用 `SITE_URL` 生成绝对地址，包括项目子路径。检查订阅时可将地址粘贴到阅读器，核对首屏复盘的截图和数据表。

评论默认隐藏。需要启用时，在公开仓库开启 Discussions，安装并授权 [Giscus](https://giscus.app/zh-CN)，选择讨论分类。到仓库 **Settings → Secrets and variables → Actions → Variables** 配置以下公开变量，或在本地构建前设置同名环境变量。

| 变量 | 填写内容 |
| --- | --- |
| `PUBLIC_GISCUS_REPO_ID` | Giscus 生成的 `data-repo-id` |
| `PUBLIC_GISCUS_CATEGORY_ID` | 所选分类的 `data-category-id` |
| `PUBLIC_GISCUS_CATEGORY` | 对应的 `data-category`，留空时为 `Announcements` |

确认 [站点配置](astro-paper.config.ts) 的 `comments.repo` 与授权仓库一致。两个 ID 都存在时，文章页才会在接近评论区时加载 Giscus。重新构建后，分别打开两篇文章核对路径映射、主题切换和未登录状态。不要在这些公开变量里填入访问令牌。

## 发布到 GitHub Pages

先运行 `pnpm test`、`pnpm lint` 和 `pnpm build`，再预览生成的页面。发布工作流也会在构建前运行单元测试。

1. 将项目源码（含 `pnpm-lock.yaml`、`.node-version` 和 `.github/workflows/pages.yml`）推送到目标 GitHub 仓库的 `main` 分支。
2. 在仓库打开 **Settings → Pages → Build and deployment → Source → GitHub Actions**。
3. 打开 **Actions → 构建并发布博客 → Run workflow**，选择 `main` 并运行。之后推送到 `main` 会自动构建。
4. 在成功的 `deploy` 作业或仓库 Pages 设置中打开站点地址。Actions 从 Pages 配置读取地址，自动适配用户站根路径、项目仓库子路径和已配置的自定义域名。

本地构建默认使用 `http://localhost:4321/` 生成 canonical 和 RSS 的绝对地址。若要手动上传到静态主机，先将 `SITE_URL` 设为实际站点完整地址。下面演示如何在 PowerShell 模拟仓库路径：

```powershell
$env:SITE_URL = "http://localhost:4321/sample-blog/"
pnpm build
pnpm preview
# 打开 http://localhost:4321/sample-blog/
```

停止预览后运行 `Remove-Item Env:SITE_URL`，再运行 `pnpm build` 即可恢复根路径构建。站名、简介、默认署名和时区集中在 `astro-paper.config.ts`。

部署完成后，用未登录窗口检查首页、文章列表、书架筛选、订阅页和全文搜索，确认新增文章与本次构建一致。站点地图位于部署目录的 `sitemap-index.xml`。GitHub Pages 项目的 `/仓库名/robots.txt` 只在子路径下，主机级抓取规则需由根站点维护。
