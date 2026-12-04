# 静态个人博客项目调研

## 调研边界与结论

- 调研日期：2026-10-11（Asia/Hong_Kong）。
- 目标：寻找可直接作为个人博客起点的成熟静态站点生成器、博客主题或完整 starter；重点核对内容工作流、主页/样式自由度、部署和维护证据。
- 统计方法：GitHub API 快照见 [`github_snapshot.json`](./github_snapshot.json)，抓取时间为 2026-10-10 18:55:47.210–18:56:40.834 UTC，即香港时间 2026-10-11 02:55:47.210–02:56:40.834。Stars 和 `pushed_at` 会继续变化，表中数字是这个时间窗口的快照；不要把 star 数直接当作质量或“圈内一致推荐”。GitHub 的 `pushed_at` 是仓库元数据，可能由 bot、文档或其他分支推送触发，不能直接等同于最近一次有效代码提交。
- 来源原则：功能判断优先引用项目官方文档、官方仓库 README、官方 API 或官方调查；由文档推导出的上手成本、风格自由度和推荐路线标为本报告的工程判断。

这里的“生成器”是把 Markdown/MDX、数据和模板编译成 HTML/CSS/JS 的工具；“主题”只负责一套外观和布局；“完整模板/starter”通常还包含路由、内容示例、搜索和部署配置；“Headless CMS”提供编辑界面、内容 API 或 Git 写入能力，本身不等于静态渲染器。

当前最值得先做小型验证的是 **Astro + AstroPaper 或 Fuwari + Git-backed CMS**。Astro 官方把博客归为 content-driven 网站，提供组件、UI 框架无关的 islands、默认少 JavaScript、内容集合和多种部署方式；构建时内容集合适合博客，远程 CMS 可以通过 loader 接入。[Astro 为什么适合内容站](https://docs.astro.build/en/concepts/why-astro/)、[内容集合](https://docs.astro.build/en/guides/content-collections/)、[部署](https://docs.astro.build/en/guides/deploy/)

如果希望尽量减少 JavaScript 构建链和长期维护，**Hugo + PaperMod + Git-backed CMS** 更稳；如果“React 组件化主页 + 可视化编辑”比纯静态简单度更重要，才考虑 **Next.js Tailwind Starter + TinaCMS**。三条路线都可以放自定义首页和网页内桌宠，但桌宠是前端增强功能，不是任何生成器或主题的内置后台能力。

## 主比较表：5 个生成器与 4 个博客 starter/theme

### 统计与维护快照

| 项目 | 类型 | Stars（快照） | 最近仓库推送 `pushed_at`（UTC） | 维护/识别备注 |
|---|---|---:|---|---|
| [Hugo](https://github.com/gohugoio/hugo) | 生成器 | 90,082 | 2026-10-09 17:20 | 未归档；官方文档和仓库均持续更新 |
| [Astro](https://github.com/withastro/astro) | 内容站框架/生成器 | 63,154 | 2026-10-10 09:45 | 未归档；当前文档覆盖静态和按需渲染 |
| [Jekyll](https://github.com/jekyll/jekyll) | 生成器 | 51,705 | 2026-09-17 19:20 | 未归档；GitHub Pages 有官方使用路径 |
| [Hexo](https://github.com/hexojs/hexo) | Node.js 生成器 | 41,776 | 2026-08-29 09:36 | 2026-05 曾因仓库误设私有丢失 stars，官方称 5 月 14 日已恢复；历史快照不要与当前值混用。[官方说明](https://hexo.io/news/2026/05/08/hexo-lost-41k-github-stars-with-one-command/) |
| [Eleventy / Build Awesome](https://github.com/11ty/eleventy) | JavaScript 生成器 | 19,961 | 2026-10-09 11:54 | `11ty/eleventy` 已重定向到 [`11ty/buildawesome`](https://github.com/11ty/buildawesome)；当前 README 仍提供 `@11ty/eleventy` 兼容安装名，选型时应锁定版本并核对迁移说明 |
| [Hugo PaperMod](https://github.com/adityatelange/hugo-PaperMod) | Hugo 主题 | 13,983 | 2026-08-02 18:00 | 未归档；主题仓库文档、示例站和 wiki 较完整 |
| [Tailwind Nextjs Starter Blog](https://github.com/timlrx/tailwind-nextjs-starter-blog) | Next.js 完整 starter | 10,555 | 2026-02-08 15:11 | 未归档；截至调研日最近仓库推送间隔较长，需在采用前验证当前 Next/Contentlayer 构建 |
| [AstroPaper](https://github.com/satnaing/astro-paper) | Astro 博客主题 | 5,108 | 2026-10-08 07:00 | 未归档；README 有配置文档、构建检查和 Pagefind 搜索 |
| [Fuwari](https://github.com/saicaca/fuwari) | Astro 完整博客模板 | 5,076 | 2026-03-10 20:47 | 未归档；最近仓库推送距调研日约 7 个月，不能仅凭 stars 推断当前维护强度 |

> GitHub 网页会把较大的数字四舍五入显示为 `90k`、`20k` 等，本报告的精确数字以本地 API 快照为准。Eleventy 的 API 请求返回重定向后的 `full_name=11ty/buildawesome`，这不是漏掉项目，而是当前仓库身份发生了变化。

### 生成器

| 项目 | 内容工作流与部署 | 风格/主页自由度 | 上手成本与主要限制 |
|---|---|---|---|
| **Hugo** | `content/` 中写 Markdown/front matter；`hugo new content` 可由 archetype 生成统一字段，taxonomies 自动生成分类/标签页；`hugo` 产出 `public/`，上传该目录或接 CI/CD。[archetype](https://gohugo.io/content-management/archetypes/)、[taxonomies](https://gohugo.io/content-management/taxonomies/)、[build/deploy](https://gohugo.io/getting-started/usage/) | 很高。项目根目录的 `layouts/`、`assets/`、`static/` 可以覆盖主题同路径文件；适合完全重做首页，也能保留 PaperMod 的文章页。[目录与覆盖规则](https://gohugo.io/getting-started/directory-structure/) | 评估为低到中：单一二进制、Go 模板和 front matter；完全自由时需要学习模板查找规则。后台不内置，需 CMS 产生提交并触发构建。 |
| **Astro** | Markdown/MDX pages 或内容集合；集合可以用 schema 校验字段，默认可在构建时生成静态路由，也能从 CMS/API 读远程内容；官方部署页列出 GitHub Pages、Cloudflare、Netlify、Vercel 等。[内容集合](https://docs.astro.build/en/guides/content-collections/)、[部署](https://docs.astro.build/en/guides/deploy/) | 很高。Astro pages/components 和 CSS 控制页面，UI 框架可选；交互部分用 islands/client script，不必让整站变成重客户端应用，适合自定义首页并加入桌宠交互。 | 评估为中：Node/TypeScript/Astro 组件和构建配置多于 Hugo；默认静态性能好，但 CMS 改动若走 build-time 集合仍要重新构建。 |
| **Jekyll** | `_posts/` 中按日期命名的 Markdown/HTML，front matter 提供标签、分类和布局；主题通过 gem/remote theme 使用，站点目录可覆盖主题文件；GitHub Pages 官方支持自动生成和自定义域名。[posts](https://jekyllrb.com/docs/posts/)、[themes](https://jekyllrb.com/docs/themes/)、[GitHub Pages](https://jekyllrb.com/docs/github-pages/) | 高。Liquid、`_layouts`、`_includes`、`assets` 都可替换；主页自由度足够，但 Ruby/Liquid 生态和主题打包方式比 Astro/Hugo 更传统。 | 评估为中到高，尤其在 Windows：需按官方[快速开始](https://jekyllrb.com/docs/)和 [Windows 安装说明](https://jekyllrb.com/docs/installation/windows/)准备 Ruby+Devkit；部分自动重建场景还可能需要 `wdm`/MSYS2。适合已有 Ruby/GitHub Pages 习惯的人。 |
| **Hexo** | `source/_posts` 写文章，`hexo new`/`publish` 管理文章和草稿；主题目录含 `layout`、`scripts`、`source`，渲染后 `hexo generate` 生成静态文件，可直接 `--deploy`。[setup](https://hexo.io/docs/setup.html)、[writing](https://hexo.io/docs/writing)、[themes](https://hexo.io/docs/themes)、[generating](https://hexo.io/docs/generating) | 高。可在 `layout` 中引入浏览器端桌宠脚本，并在 `source` 中提供静态资源；主题 `scripts` 属于构建端扩展。主题配置与插件版本组合需要维护。 | 评估为低到中：Node.js + Git，博客命令直观；后台仍是外接 CMS，且 2026 年仓库 stars 事件说明 stars 不能作为时间序列趋势。 |
| **Eleventy / Build Awesome** | 可混用 HTML、Markdown、Liquid、Nunjucks、JavaScript 等模板；Data Cascade 合并 front matter、目录数据和全局数据，collections/layouts 适合搭博客；生产构建默认可部署到任何静态主机。[数据](https://www.11ty.dev/docs/data/)、[layouts](https://www.11ty.dev/docs/layouts/)、[deployment](https://www.11ty.dev/docs/deployment/) | 很高，甚至比“开箱即用博客主题”更偏底层：主页、数据和模板由开发者组合，适合想完全自己设计的人。 | 评估为中：JavaScript 生态但需要自行做较多博客信息架构和组件；仓库改名为 Build Awesome 后，正式包名、文档和升级路径应在落地前再确认。 |

### 可直接起步的主题/完整模板

| 项目 | 官方功能证据 | 适合场景与取舍 |
|---|---|---|
| **Hugo PaperMod** | 官方 README 列出三种首页布局（Regular/Home-Info/Profile）、明暗主题、多语言、Fuse.js 搜索、SEO、目录、归档和 taxonomy；还提供“不 fork 主题而覆盖模板”的 wiki 入口，并声明无需 Node/Webpack 等构建依赖。[README](https://github.com/adityatelange/hugo-PaperMod)、[官方预览](https://adityatelange.github.io/hugo-PaperMod/) | 适合“尽快得到成熟博客，再逐步改主页”。Stars 和 fork 很高，静态构建链短；但它有明确的 PaperMod 视觉取向，追求完全不同的设计时仍要覆盖 Hugo 模板和 CSS。 |
| **AstroPaper** | 官方 README 列出 type-safe Markdown、MDX、Pagefind 静态全文搜索、草稿/分页、sitemap/RSS、动态 OG 图、i18n 和“highly customizable”；文章放在 `src/content/posts/`，`pnpm build` 会构建站点并运行 Pagefind。[README](https://github.com/satnaing/astro-paper)、[官方 wiki](https://github.com/satnaing/astro-paper/wiki)、[官方预览](https://astro-paper.pages.dev/) | 推荐给想从干净、可访问、SEO 友好的基础开始并自己设计首页的人。主题改造路径清楚；桌宠可作为一个小 island 或页面脚本加入。 |
| **Fuwari** | 官方 README 明确是 Astro 静态博客模板，提供 Tailwind、动画与页面过渡、明暗模式、可定制主题色和 banner、Pagefind、扩展 Markdown、目录和 RSS；`src/config.ts` 可改站点配置，`pnpm new-post` 创建文章，并给出 Vercel/Netlify/GitHub Pages 等部署指引。[README](https://github.com/saicaca/fuwari)、[官方预览](https://fuwari.vercel.app/) | 适合想要较强视觉效果和现成动画的人，较接近“先有好看的个人站，再改内容”。相比 AstroPaper，默认设计更有意见；最近仓库推送距调研日较久，需先跑一次构建和检查升级风险。 |
| **Tailwind Nextjs Starter Blog** | README 说明是 Next.js App Router + React Server Components + Contentlayer 的完整博客 starter；可改 `app`、layouts、Tailwind 配置、MDX 组件和数据目录，README 还列出多个实际个人站示例。静态部署需 `EXPORT=1 UNOPTIMIZED=1 yarn build`，发布 `out`，并移除/外接不能在静态构建中运行的 API、Newsletter 等功能。[README](https://github.com/timlrx/tailwind-nextjs-starter-blog)、[Next.js App Router static export](https://nextjs.org/docs/app/guides/static-exports)、[官方预览](https://tailwind-nextjs-starter-blog.vercel.app/) | 适合 React/TypeScript 组件是核心需求、主页交互很重或希望以后转动态服务端的路线。主页与组件可高度自定义，但静态导出不是默认所有 Next 功能都可用；最近仓库推送为 2026-02-08，采用前应验证 Contentlayer 和当前 Next 版本。 |

### 可用的替代主题（便于审美对比）

以下项目不改变上面的主推荐，但适合直接打开官方预览判断视觉方向。Stars 与推送时间仍来自同一份快照；`pushed_at` 可能由 bot、文档或其他分支触发，不能单独当作有效代码活跃度。

| 项目 | 类型与快照 | 官方 README / 预览 | 适合场景与取舍 |
|---|---|---|---|
| **Hexo NexT** | Hexo 主题；2,781 stars；最近仓库推送 2026-10-02 21:04 UTC | [README](https://github.com/next-theme/hexo-theme-next)；[官方预览与文档站](https://theme-next.js.org/) | 有 Muse、Mist、Pisces、Gemini 等风格预览，支持 alternate config/custom files；适合喜欢经典 Hexo 生态且愿意维护主题配置的人。 |
| **Hexo Butterfly** | Hexo 主题；8,366 stars；最近仓库推送 2026-10-08 06:44 UTC | [README](https://github.com/jerryc127/hexo-theme-butterfly)；[官方预览与文档](https://butterfly.js.org/) | 卡片式视觉、暗色、搜索、评论和多种页面效果较齐全；功能项多意味着插件/CDN与配置组合需要逐项验证。 |
| **Jekyll Chirpy** | Jekyll 主题；10,287 stars；最近仓库推送 2026-09-10 19:35 UTC | [README](https://github.com/cotes2020/jekyll-theme-chirpy)；[官方预览](https://chirpy.cotes.page/) | 偏技术写作，内置搜索、目录、数学公式、Mermaid、评论和 PWA；适合接受 Ruby/Jekyll 工作流、希望文章体验开箱即用的人。 |

补充候选：**Astro Cactus**（快照 1,735 stars，最近仓库推送 2026-09-22）是一个偏意见化的 Astro starter，官方 README 有 MD/MDX 的 posts/notes、Pagefind、RSS、webmentions、Satori OG 图和可编辑的全局 Tailwind CSS；如果需要“文章 + 短笔记 + webmention”而不想从 AstroPaper/Fuwari 改造，可以作为替代。[Astro Cactus README](https://github.com/chrismwilliams/astro-theme-cactus)。为控制主比较篇幅，本报告没有把它列为独立推荐路线。

## 社区采用证据：能说什么，不能说什么

1. GitHub stars、forks、未归档状态和最近仓库推送是可复核的采用/维护信号，但不是满意度、生产可靠性或“圈内人士推荐”的同义词。尤其要区分生成器和主题的 stars：Hugo 的 90,082 不等于 PaperMod 的 13,983，Astro 的 63,154 也不等于 AstroPaper/Fuwari 的 stars。
2. [State of JavaScript 2025 的 Meta-Frameworks 页面](https://2025.stateofjs.com/en-US/libraries/meta-frameworks/)把 Astro 描述为该调查中的 top satisfaction ranking，并比较了 Astro、Next.js 等 meta-framework。该调查 [About 页面](https://2025.stateofjs.com/en-US/about/)写明收集 13,002 份回答，但调查开放参与、未筛选样本，目标是开发者趋势而非整个生态。因此可作为 Astro 的一项社区满意度证据，不能写成“所有前端圈都推荐 Astro”。
3. Tailwind Nextjs Starter Blog README 的 Examples V2 列出许多个人站及部分源码链接，这是项目作者整理的采用案例，说明模板有可见的衍生使用；它不是独立用户调查，也不能证明这些用户持续维护。
4. Jekyll 有 GitHub Pages 官方部署路径，Astro 官方部署页列出多个静态/按需平台，Eleventy 官方部署文档说明可部署到任何能托管静态文件的主机。这些是平台/工作流采用证据，和主题口碑是不同维度。

本次没有找到能严谨证明“很多圈内人士普遍推荐某一主题”的独立、可比、最新数据，所以报告不作这种声称。实际选型应以目标主页是否需要 React/运行时、内容编辑方式、团队能承受的构建复杂度和最近维护情况为主。

## 静态站接管理后台：Decap CMS 与 TinaCMS

### 共同架构

静态站的“后台 CRUD”通常不是把数据库查询塞进每次公开页面请求，而是让 `/admin` 编辑器写入 Git 或 CMS 数据层，再触发一次构建：

```mermaid
flowchart LR
  A[管理员 /admin] --> B[CMS 登录与 API]
  B --> C[Markdown/MDX/JSON 或 Git 提交]
  C --> D[CI 构建 SSG]
  D --> E[静态主机 CDN]
  E --> F[公开博客]
```

若坚持预生成 HTML，公开内容更新要等构建和部署完成；运行时读取 API 或预览服务是可选架构，按需渲染会超出纯静态 HTML 发布，而浏览器端读取 API 仍可把前端静态托管，但会改变 SEO 与内容获取方式。Astro 官方文档把 build-time 集合推荐给相对静态的博客，把 live collection 留给频繁变化或 CMS 即时预览，并明确 live 数据有每次请求读取、没有 MDX/运行时图片优化等限制。[Astro content collections](https://docs.astro.build/en/guides/content-collections/)

这里的 CRUD 是 CMS 预期提供的编辑能力；选定主题后仍需把 front matter/schema、媒体字段和图片路径适配并验证，推荐组合不等于已经零配置验证。

### Decap CMS

| CMS | 类型 | Stars（同一快照） | 最近仓库推送 `pushed_at`（UTC） | 适配判断 |
|---|---|---:|---|---|
| [Decap CMS](https://github.com/decaporg/decap-cms) | 开源 Git-backed 管理前端/适配器 | 19,424 | 2026-10-08 16:23 | 更适合静态生成器与文件型内容；认证和 Git API 需要单独配置 |
| [TinaCMS](https://github.com/tinacms/tinacms) | 开源 Git-backed headless CMS，含 visual editing/data layer | 13,825 | 2026-10-09 06:44 | 更适合 React/Next 的可视化编辑；自托管需要后端、认证、数据库适配器和 Git provider |

- [官方概览](https://decapcms.org/docs/intro/)把 Decap CMS 定义为开源 React 应用，用 GitHub/GitLab/Bitbucket API 包装 Git 工作流；编辑者在 `/admin` 操作内容，提交进入站点仓库。
- [后端总览](https://decapcms.org/docs/backends-overview/)列出 GitHub、GitLab、Gitea、Bitbucket、Azure、Git Gateway 以及托管的 Decap Turbo 后端。它适合 Hugo、Astro、Jekyll、Eleventy 这类以文件为内容源的站点；collections 配置决定文章字段、媒体目录、草稿和预览能力。
- [GitHub backend 文档](https://decapcms.org/docs/github-backend/)明确：GitHub 用户必须对内容仓库有 push 权限；GitHub 登录认证需要服务端，官方列出 Netlify OAuth 作为基础方案，也可使用 Decap Turbo 托管 GitHub 认证和请求代理。直接接 GitHub backend 不是把 token 放进公开静态页即可完成。
- 认证和自托管需要单独设计：直接 GitHub/GitLab backend 要解决 OAuth/token；Decap Turbo 是托管认证与缓存代理；旧教程常用 Netlify Identity + Git Gateway，让编辑者不必拥有 Git 账号。
- 关键时效风险：Netlify 当前文档已将 [Git Gateway 标为 deprecated](https://docs.netlify.com/manage/security/secure-access-to-sites/git-gateway/)，现有配置继续工作但不建议新增、也不再承诺修复普通功能 bug。Netlify 另一篇 2026-02 更新说明 [Netlify Identity 仍受支持](https://www.netlify.com/blog/auth0-extension-identity-changes/)，不能把 Identity 的状态和 Git Gateway 混为一谈。新项目更应评估 Decap Turbo、GitHub backend + 合适 OAuth 网关，或自行维护一个最小认证/API 层。
- 代价：Git-backed 的历史、审查和回滚很好；文章发布依赖 Git 提交触发 CI，媒体大文件、多人权限、实时预览和无服务器认证需要另外验证。Decap 本身的管理前端可以是静态资源，但“自托管 CMS”不等于完全没有后端。

### TinaCMS

- [官方文档](https://tina.io/docs)把 TinaCMS 定义为开源、Git-backed、headless CMS，内容以 Markdown/MDX/JSON 留在 Git；`/admin` 提供编辑界面，React 站点支持 visual editing。
- [TinaCloud 生产说明](https://tina.io/docs/tinacloud)提供托管 GraphQL endpoint、Git 集成、用户管理和 editorial workflow；它的数据层是仓库内容的索引/缓存，Git 文件仍是事实来源。
- [自托管说明](https://tina.io/docs/self-hosted/overview)明确自托管要提供后端 API，并可替换 auth provider、database adapter、Git provider；后端可放在 Node/serverless 环境。因此自托管比“给静态站放一个 `/admin` 页面”复杂，运营责任也更大。
- Tina 的 visual editing 主要围绕 React；如果使用 Astro，需要把 React 编辑组件和 Astro 内容集合/构建流程接起来，不能直接把 React/Next 的体验当成所有 Astro 主题的零配置能力。Tina 官方 quickstart 确实提供 Astro starter，但仍需按其数据层和认证方式配置。[setup overview](https://tina.io/docs/setup-overview)
- 代价：若选择 TinaCloud，开发和协作体验较好但引入托管依赖；若完全自托管，需维护后端、数据库/索引、认证和 Git 权限。静态部署仍要在 Git 内容变更后重建，除非把公开站改成运行时读取 Tina 数据层。

### CMS 选择判断

| 需求 | 更合适的方向 | 原因 |
|---|---|---|
| 一个人写 Markdown，想要简单 `/admin`、Git 历史和静态部署 | Astro/Hugo/Jekyll/Eleventy + **Decap CMS** | 文件型内容与 SSG 天然匹配；认证/API 单独选型，避免依赖已 deprecated 的新 Git Gateway 配置 |
| 希望在 React 组件里可视化编辑首页和文章字段 | Next.js starter + **TinaCMS** | Tina 官方把 visual editing 放在 React 站点场景；代价是动态编辑后台和后端组件更多 |
| 想要“不构建就立刻更新公开页” | Astro live collection 或带服务端的 Next/Astro 部署 | 已超出纯静态站范围，需要运行时 API、缓存、认证与成本评估 |

## 鼠标跟随桌宠：两种实现的边界

### 普通图片/精灵（推荐作为第一版）

在所选生成器的静态资源目录放置 PNG、GIF、精灵图等资产，例如 Astro/Next 的 `public/` 或 Hugo 的 `static/`；SVG/Canvas 也可由页面组件提供。页面脚本监听浏览器 `pointermove`，更新 `transform`、眼睛偏移量、帧动画或气泡位置即可。MDN 将 `pointermove` 定义为指针坐标变化事件，并建议一般场景优先使用它避免 `pointerrawupdate` 过高频率；它在主流浏览器中已广泛可用。[MDN pointermove](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointermove_event)

优点是资产和行为都简单、适合所有上述生成器、静态 CDN 不需要额外服务；缺点是形变、骨骼、物理和表情需要自己用 CSS/Canvas/精灵帧实现。应补上移动端无鼠标处理、`prefers-reduced-motion`、点击区域和遮挡层级。

### Live2D

Live2D Cubism SDK for Web 是用于在浏览器中编程使用 Cubism 模型的 SDK，官方 Web Framework 提供模型、运动、物理和渲染等模块；模型还涉及 Cubism Core、模型资产和授权。[Cubism SDK for Web](https://docs.live2d.com/en/cubism-sdk-manual/cubism-sdk-for-web/)、[Web Framework README](https://github.com/Live2D/CubismWebFramework)

官方 `CubismWebSamples` 的 TypeScript 示例由 `lappdelegate.ts` 接收浏览器 `pointerdown`/`pointermove`/`pointerup`，再把坐标传给子画布；`lappmodel.ts` 的 `setupLook` 将 `ParamEyeBallX`/`ParamEyeBallY` 等参数交给 `CubismLookUpdater` 和拖动管理器。这是可直接参考的 Web/TypeScript 接入证据；角色整体漂移、边界、待机动作、点击交互和性能策略仍然要写自己的网页逻辑。[官方 TypeScript pointer sample](https://github.com/Live2D/CubismWebSamples/blob/develop/Samples/TypeScript/Demo/src/lappdelegate.ts)、[官方 `lappmodel.ts` 视线参数示例](https://github.com/Live2D/CubismWebSamples/blob/develop/Samples/TypeScript/Demo/src/lappmodel.ts)、[官方 Web Samples 说明](https://github.com/Live2D/CubismWebSamples)

Live2D 适合第二阶段：把 SDK 初始化封装为 Astro client island、Next Client Component 或普通页面脚本。它比普通精灵增加 WebGL/Canvas、模型加载、版权授权、移动端性能和依赖升级成本，不应作为选择静态博客生成器的硬门槛。

两种方案都只是“网页里跟随指针的可视组件”。本次审阅的生成器和主题没有提供操作系统级桌宠功能；若目标是桌面常驻、窗口穿透或系统托盘宠物，那是另一个桌面应用项目，不能由静态博客主题自动获得。

## 推荐路线

### 路线 A：Astro + AstroPaper/Fuwari + Decap（首选）

选择 Astro 作为生成器，再按审美选择主题：AstroPaper 偏干净、可访问、可改造，Fuwari 偏现成动画和主题色/banner。内容用 Markdown/MDX 或 Astro content collections，Decap `/admin` 把文章和页面字段写回 Git，CI 负责构建 `dist` 并部署。主页可以逐步替换主题组件；普通精灵可先用一段页面脚本，Live2D 以后作为客户端岛屿加入。

理由是静态性能、组件自由度、首页改造和客户端交互之间的平衡较好。风险是 Node/TypeScript 构建链和 CMS 认证配置需要一次性理清，Fuwari 当前仓库推送间隔也要先验证。

### 路线 B：Hugo + PaperMod + Decap

选择 Hugo 获得成熟的静态输出和低运行时开销，先用 PaperMod 交付文章、分类、搜索和主题切换，再通过 Hugo 项目级 `layouts/` 覆盖主页。Decap 负责编辑 Git 内容，CI 构建 `public`。普通精灵接入成本最低，Live2D 也可以作为静态资源 + 页面脚本加入。

理由是构建链短、PaperMod 的博客能力完整、主题和生成器维护信号强。风险是 Go template 对不熟悉者的学习曲线，若主页最终高度组件化，Astro/React 的开发体验可能更顺手。

### 路线 C：Next.js Tailwind Starter + TinaCMS

选择这个路线的前提是愿意把 React/TypeScript 作为主要产品技术栈，并且把可视化编辑、复杂主页组件或未来动态能力放在静态简单度之前。需要按 starter README 配置真正的 static export（或保留 Node/Netlify/Vercel runtime），把 API、Newsletter、图片优化等不兼容项移除或外接，再评估 TinaCloud/自托管。

它适合复杂主页和桌宠交互，但当前 starter 的最近仓库推送较早，且 Contentlayer/Next 版本组合与静态构建细节需要先验证；因此不作为默认首选。

## 项目愿景（加分项，不是本轮筛选硬门槛）

后续成品可以朝以下目标演进：

1. 有自己可登录的管理后台，对文章、草稿、标签、分类、页面和媒体做增删改查；公开端保持静态输出，编辑提交后自动构建发布。
2. 主页、文章页、导航、颜色、字体和组件全部可以替换，不被主题默认布局锁死。
3. 首页可加入一只跟随鼠标的网页桌宠：第一版用普通 JS 精灵，第二版按授权和性能条件升级到 Live2D。

这三点是项目愿景和加分项，用来指导下一轮原型验证；它们没有被用来排除本次调研中成熟度高但没有内置后台或桌宠的生成器/主题。下一步应在路线 A、B 中选一条做最小验证，实际检查：CMS 登录与提交、CI 重建、草稿/删除、首页改造、移动端与 reduced-motion，以及普通精灵的交互性能。

## 未验证点与风险清单

- 本报告没有安装依赖、运行构建或部署任何候选项目；上手成本和“可直接使用”仍需在实际环境中验证。
- GitHub star/push 快照是单次 API 读取；权限、版本兼容、Issue 响应速度和安全漏洞没有用同一套量化方法比较。
- Fuwari 最近仓库推送为 2026-03-10，Tailwind Nextjs Starter Blog 为 2026-02-08；两者仓库都未归档，但维护间隔值得在 PoC 中记录。
- Eleventy 的 GitHub 身份已从 `11ty/eleventy` 重定向到 `11ty/buildawesome`；正式采用前需按当前官方升级/安装说明锁定包名与文档版本。
- Decap 的 Git Gateway 新配置已被 Netlify 标为 deprecated；旧博客教程可能仍能运行，但不能把它作为新项目默认架构。
- TinaCMS 的自托管功能需要后端、认证、数据库适配器和 Git provider；“静态公开站”不等于“管理后台也零后端”。
- Live2D 模型、Cubism Core 和示例资产有授权/分发约束；未在本轮替用户选择模型或确认许可证。
