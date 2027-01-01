// 上新词时主要改这个文件：关键词、品牌、模板视频、时长档位、积分包、文章 slug。
// 文案在 src/content/<locale>.ts，通过 {keyword} 等变量自动套用。

export const LOCALES = ['en', 'zh'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

// 每种语言的 BCP 47 标签（<html lang>、日期格式、Turnstile）、og:locale 和切换器里显示的自称。
// 加语言时在这里补一行，并在 src/lib/i18n.ts 的 loaders 里登记文案文件
export const LOCALE_META: Record<Locale, { tag: string; ogLocale: string; name: string }> = {
  en: { tag: 'en', ogLocale: 'en_US', name: 'English' },
  zh: { tag: 'zh-CN', ogLocale: 'zh_CN', name: '简体中文' },
}

export const site = {
  keyword: 'AI Fashion Show',
  brandName: 'FashionShow AI',
  logoMark: 'FS',
  domain: 'fashionshowai.online',
  supportEmail: 'support@fashionshowai.online',
  // 社媒平台名称（用于 “Viral on TikTok” 之类标签）
  trendPlatform: 'TikTok',
  ogImage: '/og.png',

  // 生成模板：provider 输出时长 = 源视频时长，所以每个时长档位各有一段剪好的源视频。
  // 源视频上传到 R2 的 templates/<文件名>，由 /media/templates/<文件名> 公开提供给 provider 拉取。
  template: {
    id: 'ai-fashion-show-v2',
    aspectRatio: '9:16',
    fullSeconds: 10,
  },

  // 首页展示素材（public/demo/）。换成真实素材时必须拥有授权，credit 写原作者，例如 '@handle · TikTok'。
  examples: {
    original: {
      video: '/demo/runway.mp4',
      poster: '/demo/runway.jpg',
      credit: 'Demo · runway shot',
    },
    aiVersions: [
      { video: '/demo/real-seedance-frontrow.mp4', poster: '/demo/real-seedance-frontrow.jpg', credit: 'Real · Seedance 2.0 Mini' },
      { video: '/demo/real-kling-frontrow.mp4', poster: '/demo/real-kling-frontrow.jpg', credit: 'Real · Kling Motion Control' },
    ],
    // 2027-01-01 起换成真实 API 生成结果：Seedance 2.0 Mini 480p（模板视频 + 照片换人）
    madeWith: { photo: '/demo/sample-photo-4.jpg', video: '/demo/real-seedance-frontrow.mp4', poster: '/demo/real-seedance-frontrow.jpg' },
    // “创意”区块：每条 = 一张示例照片 + 一段成片，照片与成片必须是同一个人。前两条是 2027-01-01 真实 API 生成
    ideas: [
      { photo: '/demo/sample-photo-4.jpg', video: '/demo/real-seedance-frontrow.mp4', poster: '/demo/real-seedance-frontrow.jpg' },
      { photo: '/demo/sample-photo.jpg', video: '/demo/real-kling-frontrow.mp4', poster: '/demo/real-kling-frontrow.jpg' },
      { photo: '/demo/sample-photo.jpg', video: '/demo/frontrow-her.mp4', poster: '/demo/frontrow-her.jpg' },
      { photo: '/demo/sample-photo-2.jpg', video: '/demo/frontrow-him.mp4', poster: '/demo/frontrow-him.jpg' },
      { photo: '/demo/sample-photo-3.jpg', video: '/demo/frontrow-guest.mp4', poster: '/demo/frontrow-guest.jpg' },
    ],
  },

  // 视频模型，服务商由 VIDEO_PROVIDER 选择（apimart 首选；yir/tryallapi 备选；mock 仅本地/e2e）。换模型时同时检查 src/server/video/ 下对应文件的入参与出参。
  video: {
    // yir.ai 网关（VIDEO_PROVIDER=yir）：照片 + 源视频走 Kling 参考模式（Motion Control）。prompt 只写「把视频中间的人换成照片里的人」，其他元素保持不变。
    yir: {
      model: 'klingai/kling-2.6',
      prompt:
        'Replace the woman seated in the centre of the reference video with the person from the reference photo. The person from the photo takes her place with the same face, hair and outfit as in the photo, and copies her seated pose, subtle head turns, smiles and blinks exactly as they happen in the video. Keep everything else in the video unchanged: the other guests, the dim fashion show hall, the lighting, the framing and the slow push-in camera movement. Only the person changes. Photorealistic, vertical 9:16, natural indoor light.',
      resolution: '720p',
      // 成本估算（美分/秒），只在出片时 yir 账单还没结算时用。按参考视频秒数计费，以 https://yir.ai/models 当前报价为准
      costCentsPerSecond: 7,
      // 用户照片会经过哪些上游渠道。null = 按 API Key 绑定的 Routing Profile 选，失败可换渠道；
      // 填渠道 ID（如 ['official'] 只走 Kling 官方）则只在这些渠道里选，全部失败时任务失败。隐私政策要写明实际经过的渠道
      routingOnly: null as readonly string[] | null,
    },
    // APIMart 网关（VIDEO_PROVIDER=apimart）：https://api.apimart.ai/v1，模型 Seedance 2.0 Mini（参考视频 + 参考图）。
    // prompt 写清「场景/运镜跟随参考视频，只有画面中央的人换成参考图里的人」。2027-01-01 实测通过：换人 + 场景保留秀场，$0.22/条（480p）。
    apimart: {
      model: 'seedance-2.0-mini',
      prompt:
        '以参考视频为画面基础：场景、灯光、构图、其他观众和镜头运动全部跟随参考视频，保持完全不变。把参考视频中坐在画面中央的人替换为参考图片中的人：他/她拥有参考图片中完全相同的脸、发型和服装，坐在参考视频里同样的位置，动作完全跟随参考视频（坐姿、轻微转头、看向镜头、微笑、眨眼）。只有画面中央这个人物被替换，参考视频的其余一切元素保持原样。真实感人像，竖屏 9:16，室内自然光。',
      // 480p ≈ $0.011/秒（按参考+输出总秒数）；720p ≈ $0.0238/秒
      resolution: '480p' as '480p' | '720p',
      // 9:16 或 adaptive（跟随输入）
      size: '9:16',
      // 模板源视频没有音轨，显式关掉同步音频
      generateAudio: false,
      // true 时平台提交前再审核一次提示词和照片
      nsfwCheck: false,
      // 估算成本（美分/秒），按 (参考视频秒数 + 输出秒数) 计费，见 apimart.ts 的 costCents
      costCentsPerSecond: 1.1,
    },
    // TryAllAPI（VIDEO_FALLBACK_PROVIDER=tryallapi 或 VIDEO_PROVIDER=tryallapi）：聚合站模型名以控制台「模型广场」为准
    tryallapi: {
      model: 'doubao-seedance-2-0-fast-260128',
      // 回退只带照片不带源视频，所以这里按模板视频画面写一段「照片里的人坐在秀场前排」的描述
      prompt:
        'The person in the reference photo sits in the centre of the front row at a dim fashion show, wearing the outfit from the photo, with other guests seated around them. A handheld phone camera slowly pushes in past the guests until their face fills the frame; they glance around, look into the lens, smile and blink. Keep their face, hair and outfit identical. Vertical 9:16, natural indoor light.',
      resolution: '720p',
      size: '720x1280',
      // 估算成本（美分/秒），只用于后台毛利；实际以 TryAllAPI 账单为准
      costCentsPerSecond: 8,
      // true：额外把模板源视频 URL 放进 video / input_reference（仅当所选模型支持参考视频时打开）
      passSourceVideo: false,
      // 透传到 metadata 的额外字段（模型专属参数）
      extra: {} as Record<string, unknown>,
    },
  },

  durations: [
    // 这个趋势只有一条固定机位：10 秒一镜到底。1 积分 = 1 秒，所以一条 10 秒成片 = 10 积分。
    { id: 'frontrow', seconds: 10, credits: 10, source: 'ai-fashion-show-v2-10s.mp4', isFull: true },
  ],

  // 积分包：一次性购买，买的积分永不过期（赠送积分可以设有效期，扣费时先扣快到期的）。价格用于展示与订单记录，实际收费以支付商后台为准。
  // 可选 anchorPriceCents：划线原价，价格卡显示原价和“Save X%”。只能填这个套餐真实卖过的价格
  // （欧盟要求以降价前 30 天内的最低价为准），不能编一个从没卖过的高价；没有就不填
  packages: [
    { id: 'starter', credits: 10, priceCents: 699, currency: 'USD' }, // 1 video · $6.99
    { id: 'party', credits: 30, priceCents: 1699, currency: 'USD', highlight: true }, // 3 videos · $16.99 · $5.66 each
    { id: 'squad', credits: 60, priceCents: 1999, currency: 'USD' }, // 6 videos · $19.99 · $3.33 each
  ],

  // 订阅：按月或按年自动续费，每月发 credits 积分，当期结束时作废（不累积）；年付一次收一年的钱，积分按月发放。
  // 价格同样以支付商后台为准（dodo-setup / waffo-setup 按这里建订阅商品）。改价只影响新订阅，老订阅按订阅时的价格续费。
  // 开关 subscriptionsEnabled：false 时不再卖新订阅（定价页、条款、退款政策和 FAQ 里的订阅内容一起隐藏，下单接口拒绝套餐），
  // 已有订阅照常续费、退款，账单页仍能取消和进门户；这时要保留 *_PRODUCTS 里套餐的商品，支付商 webhook 也别退订订阅事件。
  // 使用手册见 docs/subscriptions.md
  subscriptionsEnabled: false as boolean,
  plans: [
    { id: 'monthly', interval: 'month', credits: 60, priceCents: 1490, currency: 'USD' },
    { id: 'yearly', interval: 'year', credits: 60, priceCents: 14900, currency: 'USD', highlight: true },
  ] as readonly SubscriptionPlan[],

  signupBonusCredits: 0,
  // 注册赠送积分的有效期（天），0 = 永不过期
  signupBonusValidDays: 0 as number,

  // 邀请奖励：被邀请人第一笔付款入账后给邀请人发的积分，0 = 关闭（不显示邀请卡片，/i/ 链接不再绑定）
  referralRewardCredits: 10 as number,
  // 同一邀请人在同一 IP（IPv6 按 /64）下最多绑定几个新账号，超出的不发奖励
  referralMaxPerIp: 3,
  // 每个邀请人 30 天内最多获得几次奖励
  referralMonthlyCap: 20,

  upload: {
    maxBytes: 10 * 1024 * 1024,
    contentTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },

  // 数据保留（天）：Cron 到期删除 R2 对象并标记 expired；隐私政策与个人中心按这里的值展示。
  // 另在 R2 配同前缀的生命周期规则兜底（README「数据保留」）。0 = 不自动删除。
  retention: {
    uploadDays: 7,
    outputDays: 30,
  },

  // 举报下架的处理时限（小时），TAKE IT DOWN Act 要求 48 小时内删除
  takedownSlaHours: 48,

  // 成片公开分享（/v/<随机串>）：用户在个人中心主动开启，页面 noindex，带 AI 标识和举报入口；
  // 成片到期、下架、删除或停止分享后链接失效。换脸、真人类站点风险高时设为 false（按钮和页面都不出现）
  share: {
    enabled: true,
  },

  // SEO 文章（指南），按展示顺序排列。slug 是根路径：/<slug> 与 /zh/<slug>；正文在 src/content/<locale>.ts 的 articles[key]。
  // 新增文章：这里加一项，各语言 content 的 articles 补同名 key（缺了 typecheck 会报错）。
  // trend、howTo 两篇被首页直接链接，不要删。related 不填时推荐其余文章里最近更新的。
  // 日期写进 Article 的 datePublished/dateModified、页面上的“最后更新”和 sitemap lastmod，改正文时同步改 updatedAt
  articles: [
    { key: 'trend', slug: 'ai-fashion-show-trend', publishedAt: '2026-12-31', updatedAt: '2026-12-31' },
    { key: 'howTo', slug: 'how-to-make-ai-fashion-show-video', publishedAt: '2026-12-31', updatedAt: '2026-12-31' },
    { key: 'baby', slug: 'ai-baby-fashion-show', publishedAt: '2027-01-01', updatedAt: '2027-01-01' },
    { key: 'brands', slug: 'ai-fashion-show-brands', publishedAt: '2027-01-01', updatedAt: '2027-01-01' },
    { key: 'week2026', slug: 'ai-fashion-week-2026', publishedAt: '2027-01-01', updatedAt: '2027-01-01' },
  ],

  seo: {
    // 长尾词：不输出 meta keywords（Google 不用），由 npm run seo:check 检查首页正文是否覆盖
    secondaryKeywords: ['AI fashion show video', 'AI fashion show trend', 'fashion show front row AI video', 'front row trend', 'AI runway video', 'fashion show AI generator', 'front row AI video', 'From $6.99'],
    // 首次上线日期与站点页面（首页、价格、法律页等）最近一次内容更新日期：首页视频 uploadDate、sitemap lastmod。文章用各自的日期
    publishedAt: '2026-12-31',
    updatedAt: '2026-12-31',
    // Search Console / Bing Webmaster 选“HTML 标记”验证时填 content 值；用 DNS 验证则留空
    googleVerification: '',
    bingVerification: '053FADD9B8EC81826CAC01500CAA1B2E',
    // IndexNow key（8–128 位字母数字）：填了才会公开 /<key>.txt，配合 npm run seo:indexnow 推送
    indexNowKey: '',
    // 品牌社媒主页，写进 Organization.sameAs
    sameAs: [] as string[],
    ogImageSize: { width: 1200, height: 630 },
  },

  // 统计：推荐只填 cfBeaconToken（Cloudflare Web Analytics，不写 Cookie，不需要同意横幅）。
  // 填了 ga4Id 才启用 GA4：同时出现同意横幅和页脚“Cookie 设置”，访客接受前不加载 gtag.js（Consent Mode v2 basic 模式，见 lib/consent.ts）。
  // 隐私政策的“Cookie 与统计”一节按这两项自动调整
  analytics: {
    ga4Id: '',
    cfBeaconToken: '',
  },
} as const

export type DurationOption = (typeof site.durations)[number]
export type CreditPackage = (typeof site.packages)[number]

export interface SubscriptionPlan {
  id: string
  interval: 'month' | 'year'
  credits: number // 每月发放的积分
  priceCents: number // 每期价格（年付为一年的价格）
  currency: string
  highlight?: boolean
}

export function findDuration(id: string) {
  return site.durations.find((d) => d.id === id)
}

export function findPackage(id: string) {
  return site.packages.find((p) => p.id === id)
}

// 在售的订阅套餐：开关关掉时为空。处理已有订阅（续费、退款、账单页）用 findPlan，不受开关影响
export const sellingPlans: readonly SubscriptionPlan[] = site.subscriptionsEnabled ? site.plans : []

export function findPlan(id: string) {
  return site.plans.find((p) => p.id === id)
}

// 套餐填了高于售价的 anchorPriceCents 才返回划线原价和折扣百分比，否则不显示
export function anchorPrice(pack: CreditPackage): { cents: number; percentOff: number } | null {
  const anchor = 'anchorPriceCents' in pack ? pack.anchorPriceCents : undefined
  if (typeof anchor !== 'number' || anchor <= pack.priceCents) return null
  return { cents: anchor, percentOff: Math.round((1 - pack.priceCents / anchor) * 100) }
}

export type ArticleKey = (typeof site.articles)[number]['key']
export interface Article {
  key: ArticleKey
  slug: string
  publishedAt: string
  updatedAt: string
  related?: readonly ArticleKey[]
}
export const ARTICLES: readonly Article[] = site.articles

export function findArticle(slug: string) {
  return ARTICLES.find((a) => a.slug === slug)
}

export function articlePath(key: ArticleKey) {
  const article = ARTICLES.find((a) => a.key === key)
  if (!article) throw new Error(`Unknown article: ${key}`)
  return `/${article.slug}`
}

export function relatedArticles(article: Article, limit = 3): Article[] {
  if (article.related) return article.related.flatMap((key) => ARTICLES.filter((a) => a.key === key)).slice(0, limit)
  return ARTICLES.filter((a) => a.key !== article.key)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit)
}

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value)
}

export function localePath(locale: Locale, path: string) {
  const clean = path.startsWith('/') ? path : `/${path}`
  if (locale === DEFAULT_LOCALE) return clean
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`
}

export function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100)
}
