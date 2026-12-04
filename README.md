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

## 发布到 GitHub Pages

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
