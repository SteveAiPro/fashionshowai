# FashionShow AI — fashionshowai.online

[AI Fashion Show](https://fashionshowai.online) 热词站：上传一张半身照，生成 10 秒「秀场头排」竖屏视频（礼服扫镜 → 手持推近 → 对镜眨眼 → 拉回）。
本项目基于 [xianyu110/maynoraivideo-ai-rap](https://github.com/xianyu110/maynoraivideo-ai-rap)（MaynorAI 改进的 ShrimpReel 模板）改造，模板原始文档见 [docs/TEMPLATE.md](docs/TEMPLATE.md) 与 [docs/TEMPLATE.zh-CN.md](docs/TEMPLATE.zh-CN.md)。

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 / SSR | TanStack Start（React 19）+ Tailwind 4；`/` 英文、`/zh` 中文 |
| API | Hono，入口 `src/server.ts`（`/api/*`、`/media/*`、`/sitemap.xml`、`/robots.txt`） |
| 平台 | Cloudflare Workers + D1 + R2 + KV + Queues + Rate Limiting |
| 支付 | Stripe / Dodo / Waffo（`PAYMENT_PROVIDER`），本地与预览可用 `mock` |
| 视频 | yir.ai（首选）+ TryAllAPI（回退），本地与预览可用 `mock` |

## 站点配置

| 内容 | 文件 |
|---|---|
| 品牌、域名、套餐、时长档位、文章 slug、长尾词 | `src/config/site.ts` |
| 英中文案（首页、FAQ、法律页、两篇指南） | `src/content/en.ts`、`src/content/zh.ts` |
| 主题色（象牙底 + 酒红 + 香槟金，含深色模式） | `src/styles.css` |
| Cloudflare 资源绑定、vars | `wrangler.jsonc` |

当前产品设定：固定 10 秒一镜到底（`durations: frontrow`），1 积分 = 1 秒，10 积分一条；积分包 10 / 30 / 60 积分（$6.99 / $16.99 / $19.99），不卖订阅。

## 本地开发

```bash
env -u NODE_OPTIONS npm ci          # 本机 WorkBuddy 环境需去掉 NODE_OPTIONS
npm run seed:local                  # 应用本地 D1 迁移 + 上传模板源视频到本地 R2
npm run dev -- --host 127.0.0.1     # http://127.0.0.1:3000
```

本地默认 `PAYMENT_PROVIDER=mock`、`VIDEO_PROVIDER=mock`，登录页有开发登录，生成会复制模板源视频，不花钱。

验证命令：

```bash
npm run typecheck && npm test && npm run build && npm run seo:check -- --base http://127.0.0.1:3000
```

## 素材

`public/demo/*.mp4|jpg`、`seed/templates/ai-fashion-show-v2-10s.mp4`、`public/og.png`、`public/favicon.svg` 均为演示素材（`seed/templates` 的模板源视频由站主提供，`public/demo` 与图标为 AI 生成的演示素材），`site.examples.*.credit` 已标注为 Demo。
源图（ImageGen 原图）在本地 `assets/src/`，不入库。要换真实素材时替换同名文件即可。

## 部署到 Cloudflare

```bash
npx wrangler login --device                                   # 设备码登录
npx wrangler d1 create fashionshowai                          # database_id 写回 wrangler.jsonc
npx wrangler r2 bucket create fashionshowai-media
npx wrangler kv namespace create fashionshowai-kv             # id 写回 wrangler.jsonc
npx wrangler queues create fashionshowai-jobs
npx wrangler queues create fashionshowai-jobs-dlq
npm run db:migrate:remote
npx wrangler r2 object put fashionshowai-media/templates/ai-fashion-show-v2-10s.mp4 \
  --file seed/templates/ai-fashion-show-v2-10s.mp4 --content-type video/mp4 --remote
npx wrangler r2 bucket lifecycle add fashionshowai-media expire-uploads uploads/ --expire-days 8
npx wrangler r2 bucket lifecycle add fashionshowai-media expire-outputs outputs/ --expire-days 31
npx wrangler secret put SESSION_SECRET                         # openssl rand -hex 32
npm run build && npx wrangler deploy
```

自定义域名：Cloudflare Dashboard → Workers & Pages → `fashionshowai` → Settings → Domains & Routes 添加 `fashionshowai.online`（域名需先接入 Cloudflare）。

### 上线还需要补的密钥（当前 `.dev.vars` 未配置）

| 能力 | 需要配置 |
|---|---|
| Google 登录 | `GOOGLE_CLIENT_ID`（var）、`GOOGLE_CLIENT_SECRET`（secret）；OAuth 回调 `https://fashionshowai.online/api/auth/google/callback` |
| 支付（Stripe） | `STRIPE_PRODUCTS`（3 个积分的 Price ID）、`STRIPE_ENVIRONMENT=live`、`STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET`；webhook `https://fashionshowai.online/api/webhooks/stripe` |
| 视频生成（yir.ai） | `YIR_API_KEY`；可选 `VIDEO_FALLBACK_PROVIDER=tryallapi` + `TRYALLAPI_API_KEY` |
| 告警 / 邮件 | `EMAIL_FROM` 域名在 Cloudflare Email Service Onboard；`TELEGRAM_BOT_TOKEN` 等可选 |
| 上线前体检 | `npm run doctor`（缺密钥会列出），全部补齐后把 `APP_ENV` 保持 `production` 即可 |
