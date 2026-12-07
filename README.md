# 之渡的博客

原生 HTML、CSS、JavaScript 静态博客，可直接托管在 GitHub Pages，无需构建。

## 本地预览

在项目根目录执行：

```sh
python -m http.server 4173 --bind 127.0.0.1
```

浏览器访问 `http://127.0.0.1:4173/`。页面通过 `fetch` 加载文章，请使用 HTTP 服务预览。

## 内容与样式

- `index.html`：首页介绍、近期笔记、文章索引。
- `archives/index.html`：按年份排列的归档。
- `posts/posts.json`：文章元数据；按日期倒序展示，同日文章按 JSON 中后添加的优先。
- `年份/月/日/文章目录/post.md`：文章正文。
- 对应目录中的 `index.html`：文章入口，`data-slug` 与元数据中的 `slug` 对应。
- `css/style.css`：纸面色、宋体标题、响应式布局及深色模式。
- `js/theme.js`：首屏显示前恢复用户保存的主题，默认浅色。
- `js/script.js`：渲染列表、归档、正文和文章翻页。

文章元数据保留 `slug`、`title`、`date`、`path`、`excerpt`，并支持三个可选展示字段：

| 字段 | 用途 |
| --- | --- |
| `topic` | 首页文字封面与索引副标题 |
| `category` | 分类标签 |
| `caption` | 首页文字封面的英文小标题 |

新增文章时，复制一个现有文章入口，更新 `data-slug`、页面标题和分享元数据，再向 `posts/posts.json` 添加记录。

## 第三方依赖

Markdown 解析器为本地存储的 **Marked 15.0.12**，位于 `js/vendor/marked.min.js`；MIT 许可证见同目录 `marked.LICENSE.md`。Markdown 文件只应由站点维护者编写，不接受访客提交的 HTML。

## 现有内容说明

`FifthRecord/post.md` 内有一张图片指向作者电脑的 `D:/资料文件/...` 路径，网页无法加载。需将原图放入站点图片目录并修改 Markdown 链接后才能显示；本次样式改版保留原始正文。
