# AGENTS.md — 韦特三牌 · TaroTaste

## 项目定位
离线本地运行的 iOS 韦特塔罗三张决策抽卡工具，替代「测测」等商业占卜 App 做日常决策。
采用 **PWA + 单文件自包含 HTML** 双轨交付：
- **仓库**：`JocularACE/tarotaste`（`main` 分支）
- **GitHub Pages**：`https://jocularace.github.io/tarotaste/`
- **线上 PWA 主入口**：`https://klocwrk.tail2b09ff.ts.net/tarotaste/`（Windows KLOCWRK 的 Tailscale Funnel 443 子路径）；备用 `https://klocwrk.tail2b09ff.ts.net:10000/`。⚠️ 443 根路径是 SNAP Bot，不能碰；`scripts/deploy-funnel.sh` 自带根路径检查与回滚。
- **单文件离线版**：`dist/tarotaste-offline.html`（AirDrop + iOS 快捷指令即可离线使用）

## 目录与模块
- `index.html`：PWA 主入口（双视图：起牌选牌 / 翻牌精读，两个底抽屉：历史记录 / 随机数校验）
- `manifest.json` / `sw.js` / `icons/`：iOS 主屏幕安装与 Cache-First 离线缓存
- `src/rng.js`：`WebCrypto CSPRNG`（`crypto.getRandomValues`）+ 拒绝采样去偏 + Fisher-Yates 洗牌 + 10,000 次卡方均匀性自检
- `src/cards-data.js`：完整 78 张韦特塔罗中文释义与决策建议
- `src/card-art.js`：22 张大阿卡纳独立雕版 SVG + 56 张小阿卡纳真实点数 SVG + 牌背 SVG（逆位真实旋转 180°）
- `src/spreads.js`：4 套三张牌阵（核心决策 / 时间之流 / 二选一 / 自由三张）、结构化格局分析与复制摘要格式化
- `src/styles.css`：Stripe-Press 典籍风格双主题（默认「墨案」dark / 「昼纸」light）
- `src/app.js`：交互状态、3D 翻牌、历史 `localStorage` 持久化、复盘笔记、演示状态钩子 `?demo=setup|revealed|rng|history&theme=dark|light`
- `scripts/build-standalone.mjs`：将 CSS/JS/图标内联打包到 `dist/tarotaste-offline.html`
- `scripts/build-pwa.mjs`：输出线上 PWA 产物到 `dist/pwa/`（单文件 `index.html` + `sw.js` + `manifest.json` + `icons/`），`scripts/deploy-funnel.sh` 同步到 Windows 主机 Funnel 的 443 `/tarotaste/` 主入口和 `:10000` 备用入口
- `scripts/generate-icons.py`：纯 Python 标准库生成 PNG 图标
- `scripts/deploy-gh-pages.sh`：一键推送并开启 GitHub Pages
- `tests/test_rng.mjs`：静态安全扫描 + 78 张牌完整性 + 100,000 次 CSPRNG 统计检验

## 开发与验证红线
1. **零外链**：禁止引入任何 Google Fonts、CDN、外链图片或接口（合法 SVG `xmlns="http://www.w3.org/2000/svg"` 除外）。
2. **零 `Math.random()`**：随机抽取、洗牌、正逆位必须统一走 `src/rng.js`。
3. **经典脚本（禁 ES module）**：`src/*.js` 统一挂载 `window.TaroTaste`（兼容 CommonJS 供 Node 测试），严禁改用 `<script type="module">`，确保 `file://` 与 iOS 快捷指令 `WKWebView` 可直接运行。
4. **改完必做的三步**：
   - 更新 `sw.js` 中的 `CACHE_NAME` 版本号，确保 iPhone 主屏幕 PWA 能拉到新资源；
   - 运行 `node scripts/build-standalone.mjs` 同步更新 `dist/tarotaste-offline.html`；
   - 运行 `node scripts/build-pwa.mjs` 同步更新 `dist/pwa/`；
   - 运行 `node tests/test_rng.mjs` 确认安全扫描与 100,000 次统计检验全 `[PASS]`。
5. **UI 验收**：用真 390×844 移动视口（Chrome CDP `Emulation.setDeviceMetricsOverride`）检查横向溢出（`scrollWidth === 390`），不要直接信 macOS 无头 Chrome `--window-size=390,844`（会被 500px 最小窗口宽度夹住）。
6. **SW 缓存红线**：`PRECACHE_ASSETS` 禁止放 `./index.html`（Go 静态服务器会 301 到 `/./`，带重定向的响应存进缓存会被 WebKit 拒绝），导航只认 `./`；安装缓存必须经 `cleanResponse()` 重新包 Response。改动 SW 后用 Playwright WebKit 实测：Cache Storage 每条 `redirected === false`、接管后重载不白屏、断网重载历史还在。

## 下一个会话重点：用户体验（UX）打磨
基础功能、离线打包、随机校验与 GitHub Pages 部署已就绪，下一阶段聚焦用户体验优化，可优先从以下方向听取 Jace 实际试用手感后推进：
- 起牌与洗牌仪式感、78 张牌带滑动手感与选中反馈（含 iOS 触感/微动效节奏）；
- 翻牌过程、3D 翻转速度与牌面细节观感（包括牌面插画精致度与正逆位辨识度）；
- 精读页的阅读动线、字体层次与「单牌聚焦 / 三牌全览 / 格局分析」信息密度；
- iPhone 单手操作舒适度（热区位置、底栏顺手度、历史回看与复盘笔记流程）；
- 解牌文本复制/分享卡片体验（例如导出适合发给朋友或备忘录的排版）。
