---
title: 这个博客为什么选 AstroPaper
description: 一篇 Markdown 就能发布，首页可以单独改。代价是改一个错字，也得等一次构建。
pubDatetime: 2026-11-29T00:00:00+08:00
ogHighlight: AstroPaper · Markdown
series: { name: 建站笔记, order: 1 }
related:
  id: mobile-first-screen
  reason: 选完主题，手机上却看不到第一篇标题。两张同尺寸截图记下了这次调整。
featured: false
tags:
  - 建站笔记
  - Astro
---

搭这个博客时，我先想的是下一篇文章怎么发。一篇项目复盘可能带着代码和截图，一篇随笔可能只有几段话。我希望两者都从同一件事开始：打开编辑器，新建一个 Markdown 文件。

## 把工作放在发布时

Astro 在构建时把文章、标签和模板编译成 HTML。读者打开一篇文章，拿到的页面里已经有完整正文。只有用到搜索时，浏览器才需要读取 Pagefind 的索引。

这样做有一个很具体的取舍：改完一个错字，公开页面也要等下一次构建才会更新。对这个按篇发布的个人博客，我愿意接受这段等待。生成的文件可以本地预览，也可以整份交给 GitHub Pages 托管。

## 把首页留给文章

调研里的 Fuwari 提供横幅、动画和卡片布局，Hugo 的 PaperMod 则有简洁的首页和较短的构建链。我选择 AstroPaper，是因为它已经把我想保留的几件事放在一起：单栏阅读、标签、静态搜索，以及能单独修改的首页组件。

首页第一篇由我手动挑选。过一阵子，即使有新文章发表，一篇值得从头读起的复盘也可以留在精选区。想按时间阅读时，点进「全部文章」就行。

## 让文章留在文件里

文章的标题、摘要、日期和标签跟正文保存在一起。要把一篇已经写好的文章放进精选区，只需要改动文件开头的一行：

```yaml
featured: true
```

这个选择也让我暂时省去了管理后台。编辑器负责写作，Git 保存修改记录，构建流程负责更新页面和搜索索引。以后回看一次修改，可以同时看到标题怎么变了，以及正文里哪段解释得更清楚了。

选型时对比过的方案，见[《静态个人博客项目调研》](https://github.com/wumingshi271/Personal-Blog/blob/3a096d76c7be833a07b59b8b0bb49e8d9e55f225/docs/research/STATIC_BLOG_RESEARCH.md)。有关主题实现与静态输出，可查阅 [AstroPaper 官方仓库](https://github.com/satnaing/astro-paper/tree/v7.2.1) 和 [Astro 内容集合文档](https://docs.astro.build/en/guides/content-collections/)。
