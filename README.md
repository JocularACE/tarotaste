# 韦特三牌 · TaroTaste

一个专门用来替代「测测」等商业占卜 App 做日常决策的轻量韦特塔罗三张抽卡工具。

- **100% 离线本地运行**：零外链、零 CDN、零远程字体、零后端服务器，不上传你的问题与复盘笔记。
- **密码学安全真随机**：完全禁用 `Math.random()`，统一采用 `WebCrypto CSPRNG`（`crypto.getRandomValues`）+ 拒绝采样去偏 + 78 张牌标准 Fisher-Yates 洗牌 + 独立 50% 正逆位判定。
- **完整 78 张韦特塔罗**：22 张大阿卡纳（各自独立雕版矢量构图）+ 56 张小阿卡纳（真实点数对称排布 + 宫廷纹章），每张都写了扎实的传统牌义与可直接落地的决策参考。
- **典籍双主题 UI**：默认「墨案」深色（夜间护眼），右上角一键切换「昼纸」浅色；支持 3D 翻牌、横向滑选 78 张牌带、一键盲抽、本地格局分析、复制解牌文本与历史复盘笔记。

---

## 在 iPhone 上离线使用的两种方式

### 方式 A（推荐）：PWA 添加到主屏幕

类原生全屏体验、无浏览器地址栏、`localStorage` 永久保存历史记录。

1. 运行 `node scripts/build-pwa.mjs` 生成 `dist/pwa/`（单文件 `index.html` + `sw.js` + `manifest.json` + `icons/`），把整个目录托管到任意 HTTPS 静态页面；仓库里的 `scripts/deploy-funnel.sh` 会把它同步到 Windows 主机的 Tailscale Funnel，主入口是 `https://klocwrk.tail2b09ff.ts.net/tarotaste/`（备用 `:10000`）。
2. 用 iPhone **Safari** 打开一次该网址，等待页面完全加载（`sw.js` 会自动把全部资源缓存在本地）。
3. 点击底部 **分享 → 添加到主屏幕**。
4. 此后**开飞行模式 / 彻底断网**也能秒开使用、永久本地保存记录。

### 方式 B（零服务器）：AirDrop 单文件本地打开

完全不想碰 GitHub 或任何网站时用这个：

1. 将 [`dist/tarotaste-offline.html`](./dist/tarotaste-offline.html)（仅约 207 KB，已内联全部 CSS / JS / SVG / 图标）AirDrop 到 iPhone 的「文件」App（例如存到 `iCloud 云盘` 或 `我的 iPhone`）。
2. 在 iPhone 打开 **快捷指令** App → 新建快捷指令，只需添加 2 个动作：
   - **获取文件**：指向刚存好的 `tarotaste-offline.html`
   - **显示网页视图**：输入选刚才的「文件」
3. 点右上角「…」→ **添加到主屏幕**，以后点桌面图标即可全程离线抽卡。

> 注：在快捷指令的网页视图中抽卡、翻牌、随机校验与复制解牌文本完全正常；若需要跨次长期持久化历史记录，建议优先使用方式 A（PWA）。

---

## 内置牌阵

1. **核心决策**（默认）：现状 / 阻碍与变量 / 建议走向
2. **时间之流**：过去成因 / 当下局势 / 未来趋势
3. **二选一对照**：当下锚点 / 选择 A 走向 / 选择 B 走向
4. **自由三张**：牌位 I / 牌位 II / 牌位 III

---

## 随机数怎么保证靠谱？

点右上角盾牌图标打开「随机数校验」抽屉，可以直接查看本次抽牌的熵源与索引凭据，并当场点 **「运行 10,000 次均匀性自检」**：

- **熵源**：操作系统级 `crypto.getRandomValues(new Uint32Array(1))`
- **去偏**：拒绝采样（Rejection Sampling），消除取模偏差
- **洗牌**：78 张全牌组 Fisher-Yates 无偏洗牌，单次三张严格无放回互异
- **正逆位**：每张牌独立 `secureRandInt(2) === 1`，理论严格 50.0%
- **状态空间熵值**：$78 \times 77 \times 76 \times 2^3 = 3{,}651{,}648$ 种有序正逆组合（≈ `21.80 bits`）

---

## 本地开发、构建与测试

```bash
# 重新生成 PNG 图标（纯 Python 标准库，无第三方依赖）
python3 scripts/generate-icons.py

# 重新打包单文件离线版 dist/tarotaste-offline.html
node scripts/build-standalone.mjs

# 打包线上 PWA 产物 dist/pwa/（首页内联成单文件，冷启动只请求 1 个 HTML）
node scripts/build-pwa.mjs

# 运行静态安全扫描 + 78 张牌完整性 + 100,000 次 CSPRNG 卡方检验
node tests/test_rng.mjs
```

### 目录结构

```
index.html                  # PWA 主入口
manifest.json               # iOS/PWA 清单
sw.js                       # Cache-First 离线 Service Worker（只预缓存单文件首页 ./，不缓存会 301 的 ./index.html）
src/
  rng.js                    # WebCrypto CSPRNG + 拒绝采样 + Fisher-Yates + 卡方自检
  cards-data.js             # 完整 78 张韦特塔罗词库与决策建议
  card-art.js               # 78 张版画风离线 SVG 牌面与牌背生成
  spreads.js                # 4 套三张牌阵、元素格局分析与导出格式化
  styles.css                # 墨案 / 昼纸双主题样式
  app.js                    # 交互状态、3D 翻牌、历史抽屉与校验抽屉
icons/                      # 180 / 192 / 512 PNG 应用图标
scripts/
  generate-icons.py         # 纯标准库图标生成脚本
  build-standalone.mjs      # 单文件 HTML 打包与零外链校验
  build-pwa.mjs             # 线上 PWA 产物 dist/pwa/（单文件首页 + SW + manifest.json + 图标）
  deploy-funnel.sh          # 同步 dist/pwa/ 到 Windows KLOCWRK 的 Funnel（443 /tarotaste/ + :10000，并检查根路径 SNAP Bot 未受损）
dist/
  tarotaste-offline.html    # 可直接 AirDrop 的单文件离线版
  pwa/                      # 线上部署产物（由 build-pwa.mjs 生成）
tests/
  test_rng.mjs              # 自动化安全与 100,000 次随机均匀性测试
```
