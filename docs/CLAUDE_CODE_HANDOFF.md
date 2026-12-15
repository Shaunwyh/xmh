# Claude Code 代码与产品交接

## 当前状态

产品是「迷湖公主的蛋糕城堡」，正式地址 <https://shaunwyh.github.io/xmh/>。首页和播放器使用 `castle-39-desktop`，玻璃质感层使用 `castle-glass.css?v=glass-5`，内容资源版本为 `castle-37-moonlit-20261215`，共享弹窗沿用 `castle-38-player-footer`。桌面端的时间和拖动进度条位于底部迷你播放器，手机端沿用原有进度提示。最新音频为故事 42《月下惊鸿影疑似画中仙》，id `moonlit-princess`。

内容库有 45 份 MP3、9,913 段 cues；原音频约 799 MB，项目工作文件约 817 MB。内容清单及每份原音频的 SHA-256 在 `docs/content-catalog.json`。

## 当前代码如何工作

```text
index.html
  ├─ library-data.js → window.CASTLE_LIBRARY
  ├─ player-app.js
  │   ├─ HTMLAudioElement → timeupdate → 当前 cue → 跟随滚动
  │   ├─ castle-time.js → 时间显示 / 6 小时内「新」
  │   └─ castle-dialogs.js → 共享弹窗锁与滚动恢复
  └─ castle-book.js
      ├─ vendor/three.module.js → Three.js r170
      ├─ castle-book-stories.js → 6 本独立书，40 幕
      ├─ castle-book-ui.js → 切书 / 翻页 / 阅读记录
      │   ├─ castle-clock.js → 北京时间 / 02:00–05:00 催睡
      │   └─ castle-dialogs.js → 同一个共享模块
      ├─ castle-book-scenes.js → 星灯 / 雨 / 蛋糕 / 花园道具
      └─ castle-book-motion.js → 40 幕独立动作 / 分层纸偶姿态 / 道具联动
```

这是代码调用索引，非新增业务流程。

`castle-cake.js`、`castle-interactions.js`、`castle-scene.js` 和旧的非 solo 图片仍留在库里，但当前首页没有加载旧场景入口。不要因为看到旧猫素材就恢复猫或双人剧情；确认引用后可在单独改动中清理历史资产。

## 音频与字幕的数据协议

每篇记录有：

| 字段 | 含义 |
| --- | --- |
| `id` | 稳定内容标识，也是分享页路径和本地播放记录索引 |
| `title` / `category` / `sequence` | 标题、`story` 或 `letter`、分类内编号 |
| `audio` / `duration` | 项目根目录相对音频路径、秒数 |
| `fileTimestamp` | 列表展示和日期排序的时间，不改成此次 UI 更新时间 |
| `fileDate` / `dateKind` | 历史辅助字段；旧内容有 `file`，后续上传用 `acquired` |
| `publishedAt` | 计算上传未满 6 小时的「新」，UI 改版不重置 |
| `palette` | 内容配色 |
| `cues` | 按播放顺序排列的文本片段 |

每条 cue 是 `{text, start, end, style, paragraph}`，时间单位为秒。播放器按 `start` 二分查找当前片段，点击文本跳到该片段开始播放。`paragraph` 用于全文分段，`style` 有普通、便签、结尾等历史形式。

全部字幕的完整来源是 `library-data.js`。`subtitles/` 只有最近 16 篇独立导出文件；这不意味着其他 29 篇缺字幕。执行 `export-subtitles` 可以从 cues 导出所有 45 篇 TXT/SRT/VTT，不会重新听写或改字。导出是格式转换，不代表校对精度提高。

## 播放、列表和偏好

- 播放器负责播放/暂停、前后篇、±15 秒、进度条、时长、倍速、音量和 Media Session。浏览器及系统是否支持锁屏控制取决于设备。
- `sequential` 顺序播放，`repeat` 列表循环，`single` 单曲循环，`random` 随机；初始默认列表循环，随后恢复本机选择。
- 分类为全部/信件/故事；排序为最新/最早/编号，默认最新。排序在内容列表上方。
- 新标记是 `0 ≤ 当前时间 - publishedAt < 6 小时`，与自然日无关。
- 展示时间用 `Asia/Shanghai`，有星期和秒。这是已确认的产品时区；不要随开发电脑的时区切换。
- `little-castle-player-v1` 存播放篇目、各篇进度、倍速、音量、排序、阅读模式和循环。`little-castle-theme` 存日夜偏好。
- 保留这些 key 或明确实现迁移；不要因为重绘 UI 清空用户的播放进度。

## 首页绘本

六本是《把星星带回家》7 幕、《雨停之前》6 幕、《给自己的下午茶》6 幕、《等一朵花醒来》7 幕、《把烦恼折成纸飞机》7 幕、《收集一点小开心》7 幕。它们是首页视觉故事，与 45 篇录音库分开，不能将 40 幕误算成新增音频。

公主由头部、身体、左右手臂四层原画组成，关节围绕肩部/颈部转动。每幕以独立场景时间驱动动作，翻回该页会重新开始；每帧先还原场景基准变换，再计算姿态，避免位移和旋转累积。减少动效时保留该幕具有区别的静态构图，凌晨仍显示催睡提示，动作放慢。

`BOOKS` 只追加，保留旧幕索引与备用图片地址；`sequence` 是固定编号，封面通过 `newestBooks()` 按 `publishedAt` 倒序，同时间按编号倒序。新书复用音频的 6 小时规则，时间到自动移除「新」，回到前台时重算。首次访问默认最新书，已有所选书和阅读位置保留。

交互事件：`book-request` 请求翻页/切书，`book-chapter` 通知当前页，`book-character` 请求角色动作，`book-appearance` 更新夜间/催睡状态，`castle-clock-change` 更新时间段。`window.castleStorybook.state` 提供测试状态。

默认打开、刷新及普通切书都从所选书第一幕开始；阅读记录 `castle-book-reading-solo-v2` 只在主动「继续上次」时恢复具体页数。翻页不跨书。画面最多缓存 4 幕，离屏暂停渲染，资源淘汰时释放；无 WebGL 时用 `assets/storybook/solo/` 图片兜底。

## 独立分享页与缓存

`share/share-index.json` 对应所有 45 篇的专属链接、简介和预览图。每篇 `share/{id}/index.html` 保留静态 head，`castle-shared-story` meta 指定打开哪个播放器；body 与主页一致，`<base href="../../">` 保证相对资源正确。

播放页已按用户要求移除分享图标和分享/复制绑定，网页不尝试调起微信原生分享窗口。现有独立分享地址与元信息继续有效。

主页分享用主页标题、简介和封面；单篇分享用这篇内容的标题、简介与 `assets/share/story-cards/{id}.jpg`。`#listen=id` 可以打开播放器，但 hash 不会作为独立的服务端分享元信息页面。

没有接入微信公众号 JS-SDK 签名后端。静态 OG 等元信息已正确设置，仍不能保证所有微信版本都生成指定卡片，已有聊天卡片还可能被微信缓存。网页也不能强制关闭微信原生返回/前进工具栏。

变更 `index.html` 后运行 `sync-share-pages`；它同步 body，不覆盖专属 head。若改 head 中的共用 CSS/字体/图标引用或版本，还要同步对应 head。模块查询参数属于模块身份，共用弹窗模块必须保持统一版本。

## 本地开发和发布

```sh
python3 tools/project.py check
python3 tools/project.py serve --port 8787
# 改版后：
python3 tools/project.py sync-share-pages
python3 tools/project.py check
git diff --check
```

本地服务器支持 Range，监听 `127.0.0.1`，无第三方依赖、无常驻安装。输入框当前通过 16px 字号和 viewport 配置防止意外缩放；弹窗用稳定高度和边界触摸处理。移动播放器按实际可视范围限制高度，底部播放与选项区域独立于可滚动正文，并避开设备安全区。重构时需实测这些场景，不靠直接删除滚动处理解决。

本项目不要求采用 React/Next.js。可以改善代码组织；若引入构建工具，说明它解决的具体问题，并继续输出可部署到 GitHub Pages `/xmh/` 的静态文件。

正式分支是 `codex/next-letter`，直接 push 会发布。UI 工作建议在本地新开发分支完成；是否更新正式站以用户当前授权为准。发布需等 Pages 成功并实际检查链接，不能只凭 push 成功宣布上线。

## 验收范围

1. 320/390/768/1440 宽度、日夜模式、输入框、顶部与底部安全区。
2. 45 篇完整，3 封信名称一致，最新内容排序和新标记不因 UI 更新重置。
3. 实际音频加载、播放、拖动、点字幕、上下篇、四种循环及倍速。
4. 全文/沉浸切换与手动阅读后回到当前。
5. 绘本切书、第一幕、继续上次、6/7 幕末页、触摸与降级。
6. 北京时间 01:59/02:00/04:59/05:00 的催睡边界。
7. 弹窗开关、内部滚动、背景不穿透、滚动位置恢复。
8. 主页和单篇直达、分享元信息、旧内容和旧本地偏好回归。

`check` 只做静态完整性检查。交接前内容版已做模拟手机/微信 UA 的浏览器验收，但不等于真实 iPhone 微信；改版后需对新页面重新验收。
