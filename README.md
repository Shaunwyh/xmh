# 迷湖公主的蛋糕城堡

一个移动端优先的故事与信件播放器，首页是迷湖公主的睡前互动。

- 在线页面：<https://shaunwyh.github.io/xmh/>
- 源码仓库：<https://github.com/Shaunwyh/xmh>
- 默认及正式发布分支：`codex/next-letter`；GitHub Pages 从分支根目录发布。
- 当前内容：45 篇，3 封信、42 个故事；45 个 MP3，9,913 段播放器字幕。
- 首页「迷湖公主，晚安」：摘星、盖云被、熄灯。圣诞和跨年按北京时间切换，礼物另行配置。
- 技术：原生 HTML / CSS / JavaScript ES Modules、HTMLAudioElement、Three.js r170。播放器为静态资源，无需 npm 构建。心愿投递独立于播放。

## 本地预览

需要 Python 3.9+。在项目根目录执行：

```sh
python3 tools/project.py serve --port 8787
```

打开 <http://127.0.0.1:8787/>。此服务器支持音频 Range 请求，能够拖动和点击字幕跳转。不要直接双击 HTML，以免 ES Modules 被 `file://` 限制。

## 给 Claude Code

在当前项目目录运行 `claude`，让它先读 [CLAUDE.md](CLAUDE.md)、[代码与产品交接](docs/CLAUDE_CODE_HANDOFF.md)，再执行 [UI 改版任务](docs/UI_REDESIGN_PROMPT.md)。它可以直接修改这个项目，无需重新抓取线上网页。

另一台设备可浅克隆，避免下载旧音频历史：

```sh
git clone --depth 1 --single-branch --branch codex/next-letter https://github.com/Shaunwyh/xmh.git
cd xmh
claude
```

项目快照约 817 MB（十进制，主要是原音频），Git 仓库完整历史会更大。

## 文件入口

| 文件 | 职责 |
| --- | --- |
| `index.html` | 首页、内容列表、迷你播放器、所有 dialog 的页面结构与分享元信息 |
| `castle.css` / `castle-glass.css` | 全站布局和玻璃质感日夜主题；沿用 Claude Code 的 `glass-5` UI |
| `player-app.js` | 音频、字幕、队列、分类、排序、搜索、倍速、循环与本地偏好 |
| `library-data.js` | 所有音频元数据及完整同步字幕；UI 改版时保留 |
| `*.mp3` | 库中的原音频，全部在项目根目录 |
| `library-index.js`、`cues/{id}.json` | 发布工具从 `library-data.js` 生成。首页只加载目录，单篇按版本读取字幕 |
| `castle-night.js`、`castle-season.js` | 睡前互动及心愿；仅节日场景需要 Three.js |
| `castle-book*.js/css` | 旧版折纸书：数据、翻页、分层纸偶、逐幕动作、场景与交互 |
| `castle-clock.js` / `castle-time.js` | 北京时间时钟与催睡、上传时间与 6 小时新标记 |
| `castle-dialogs.js/css` | 共用弹窗锁定、滚动恢复、微信工具栏伸缩时的高度稳定 |
| `assets/` / `vendor/` | 本地图片、分享封面、字体、Three.js 与许可证 |
| `share/{id}/index.html` | 45 个内容直达页，各自有独立分享标题、简介和封面 |
| `subtitles/` | 最近 16 篇的独立 TXT/SRT/VTT；全部 45 篇字幕以 `library-data.js` 的 cues 为完整来源 |

## 维护工具

```sh
python3 tools/project.py check
python3 tools/project.py catalog --output docs/content-catalog.json
python3 tools/project.py export-subtitles --output exports/subtitles
python3 tools/project.py sync-share-pages --check
# 修改内容库或首页后，先生成目录、分篇字幕和全部分享页，再做上述检查：
python3 tools/project.py sync-share-pages
```

更新时将 `library-data.js`、生成的目录、变化的字幕分片与页面一起发布。只检出代码、没有本地音频时可用 `check --skip-audio` 对照已有清单，不代表验证了媒体文件。

工具仅使用 Python 标准库。`check` 是文件、资源与数据的静态检查，不能替代手机浏览器的实际播放、字幕和手势验收。完整规则和改版风险见交接文档。

当前仓库为 public，网页正文和音频可免登录访问。全局 memory、公司资料、私有 skills 和账号配置应保存在各自私有位置，不能复制到本仓库。
