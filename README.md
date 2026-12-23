# Moodpaper · 壁纸情绪

给 DeepSeek Harness 留一点风景。

Moodpaper 把一个安静的 Unsplash 摄影背景放进 DSH 工作台，并让面板、文字与强调色从这张照片里自然生长。它不另开侧栏，只占用 **设置 → Moodpaper** 一小块位置。

![Moodpaper 浅色工作台](assets/screenshots/workspace-light.png)

## 它做什么

- **每日一帧**：从 28 张手工挑选的横屏风景中稳定轮换，同一天打开会看到同一张照片，明日推荐会在设置里预告。
- **自己选一张**：浏览静帧集，或用关键词搜索 Unsplash。搜索使用你自己的 Unsplash Access Key；不配置密钥也可以使用每日推荐和静帧集。
- **配色跟着照片走**：浏览器在本地读取当前照片的主色、明暗与冷暖，生成一套完整的浅色/深色配色。背景、面板、正文、按钮与语义色都由同一张照片推导，文字对比度会单独守住。
- **可读，不糊屏**：可分别调节侧边栏与对话页的不透明度以及背景柔焦，让照片存在、但不打断阅读。浅色和深色模式分别生成配色，跟随 DSH 当前的明暗偏好。
- **随时撤回**：关闭 Moodpaper 会撤销它施加的全部主题令牌和背景，恢复 DSH 原生外观；它不会改写你的主题设置。

## 安装

Moodpaper 已提交 dsh-market。收录后可直接在 **DSH → 插件 → dsh-market** 搜索 **Moodpaper** 安装并刷新。

在收录完成前，也可以从本仓库安装：

```sh
# 使用 DSH 的插件命令（profile 名称按你的实际配置替换）
dsh plugin --profile default add github:buyuanlee/dsh-moodpaper

# 或安装 GitHub Release 中的 tarball
dsh plugin --profile default add https://github.com/buyuanlee/dsh-moodpaper/releases/latest/download/dsh-moodpaper.tgz
```

安装或升级后重启 DSH，打开 **设置 → Moodpaper**。

## 使用 Unsplash 搜索

1. 在 [Unsplash Developers](https://unsplash.com/developers) 创建应用，取得 **Access Key**（不是 Secret Key）。
2. 在 Moodpaper 的 **寻找壁纸** 标签中保存 Key，再输入关键词搜索。
3. 搜索只通过 DSH Host 发往官方 `api.unsplash.com`。Access Key 保存在 DSH 凭据库的 `dsh-moodpaper/unsplash` 记录中，不写入页面、localStorage、项目文件或日志。
4. 不再使用时，可在同一面板移除密钥。

没有密钥时，每日推荐、静帧集、取色和主题切换都可正常使用。

## 照片与隐私

- 28 张默认照片来自 Unsplash，图片直接从 `images.unsplash.com` 加载；仓库不打包、转售或再分发照片文件。
- 自定义搜索会把关键词发往 Unsplash；Unsplash 的请求会经过 DSH Host，**Access Key 不会进入浏览器**。
- 本插件不包含遥测。偏好、当前照片引用与取色结果保存在 DSH 自己的凭据记录中；不保存图片文件。
- Moodpaper 不是 Unsplash 的官方产品。照片版权归各摄影师所有，请同时遵守 Unsplash License 与各作品页的说明。

## 支持的版本

- DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0`
- Node.js `^22.19.0 || >=24.0.0`

## 截图

| 浅色工作台 | 深色工作台 |
| --- | --- |
| ![浅色](assets/screenshots/workspace-light.png) | ![深色](assets/screenshots/workspace-dark.png) |

| 设置 · 浅色 | 设置 · 深色 |
| --- | --- |
| ![设置浅色](assets/screenshots/settings-light.png) | ![设置深色](assets/screenshots/settings-dark.png) |

## 开发

```sh
pnpm install
pnpm build
pnpm test
```

- `src/host.js`、`src/store.js`：Host 路由、Unsplash 代理、凭据与偏好。
- `src/catalog.js`：静态 Unsplash 清单与安全的链接校验。
- `src/theme.js`：本地取色、对比度与 DSH 令牌映射。
- `src/client/`：设置面板、主题挂载与中英文文案。
- `scripts/build.mjs`：把 Web 客户端构建为 DSH 可加载的模块。

构建后的 `lib/` 会随包发布，因此安装端不需要安装构建依赖。

## License

[MIT](LICENSE) © 2026 buyuanlee

Unsplash 照片与 Unsplash 商标归其各自权利人所有；本项目与 Unsplash 无隶属关系。
