// 英文文案。所有关键词/品牌通过 site 配置插值，上新词时通常只需改 site.ts；
// 文章与 FAQ 建议按新趋势重写，保证内容原创、贴合关键词。
import type { ArticleKey, site as Site } from '#/config/site'

type S = typeof Site
type ArticleContent = { title: string; description: string; intro: string; sections: Array<{ h: string; p: string[] }> }
// FAQ 答案可附一条文章链接；锚文本用与文章标题不同的长尾词
type FaqItem = { q: string; a: string; guide?: { article: ArticleKey; label: string } }
// 首页可选转化区块，设为 null 就不渲染。痛点只写不用本站时的麻烦，不提产品；对比逐行写“自己做”和“用本站”，不承诺生成效果
type ProblemBlock = { eyebrow: string; title: string; items: Array<{ title: string; body: string }> }
type WithWithoutBlock = { eyebrow: string; title: string; without: string; with: string; rows: Array<{ without: string; with: string }> }

export function en(s: S) {
  const k = s.keyword
  // 是否在卖订阅（site.subscriptionsEnabled 且有套餐），决定订阅相关文案是否出现
  const subs = s.subscriptionsEnabled && s.plans.length > 0
  const b = s.brandName
  const { uploadDays, outputDays } = s.retention
  const photoRetention = uploadDays > 0 ? `deleted automatically ${uploadDays} days after upload` : 'kept until you delete them'
  const videoRetention = outputDays > 0 ? `kept for ${outputDays} days after they finish` : 'kept until you delete them'
  const { ga4Id, cfBeaconToken } = s.analytics
  return {
    meta: {
      // 首页 title 不加品牌后缀：品牌通常已含关键词，控制在 60 字符内（seo:check 会校验）
      homeTitle: `${k} Video from One Photo · From $6.99`,
      homeDescription: `Turn one photo into an ${k} video: a 10-second front row clip: seated among a row of guests, a handheld push-in, a smile and a wink to the lens. Packs from $6.99, no subscription.`,
      pricingTitle: `Pricing – ${b}`,
      pricingDescription: subs
        ? `Credit packs and monthly or yearly plans for ${k} AI videos. Pack credits never expire, cancel a plan anytime, failed renders are refunded automatically.`
        : `Simple credit packs for ${k} AI videos. Pay once, credits never expire, failed renders are refunded automatically.`,
      contactTitle: `Contact – ${b}`,
      contactDescription: `Questions about billing, refunds, a failed render or partnerships? Reach the ${b} team, we usually reply within one business day.`,
      signInTitle: `Sign in – ${b}`,
      dashboardTitle: `My videos – ${b}`,
      privacyDescription: `How ${b} collects, uses and protects the photos, videos and account data behind your ${k} AI videos.`,
      termsDescription: `The rules for creating ${k} AI videos with ${b}: consent, acceptable use, credits and liability.`,
      refundDescription: `When ${b} returns credits or refunds a credit pack, and how long refunds take to arrive.`,
      reportTitle: `Report content – ${b}`,
      reportDescription: `Report a ${b} video that shows you without consent, involves a minor or infringes your rights. We review every report within ${s.takedownSlaHours} hours.`,
      ogImageAlt: `${b}: turn one photo into your own ${k} video`,
      breadcrumbHome: 'Home',
    },
    alt: {
      inputPhoto: `Example input photo used to make a ${k} video`,
    },
    nav: {
      features: 'Features',
      examples: 'Examples',
      pricing: 'Pricing',
      signIn: 'Sign in',
      dashboard: 'My videos',
      billing: 'Billing',
      settings: 'Settings',
      admin: 'Admin',
      signOut: 'Sign out',
      language: 'Language',
      toggleTheme: 'Toggle theme',
      credits: (n: number) => `${n} credits`,
      menu: 'Menu',
    },
    hero: {
      title: `${k}: You in the Front Row`,
      subtitle: `Upload one photo and take the centre seat at a runway show: you are seated in a full row of guests, and a handheld camera pushes in until it finds you. A 10-second front row AI video from the ${k} trend, made with a fashion show AI generator that asks for no prompt and no editing. Independent fan tool, not affiliated with TikTok or the trend's creators. From $6.99.`,
      badge: `Trending on ${s.trendPlatform}`,
      original: 'Runway shot',
      aiVersion: 'Front row AI',
      chips: ['Front row seat', '10 s · 9:16', 'From $6.99'],
      creditNote: 'The generated clip is a real API generation.',
    },
    generator: {
      // 只给读屏用（sr-only），不放关键词，避免隐藏文字堆词
      title: 'Create your video',
      stepPhoto: 'Your photo',
      dropTitle: 'Drop a photo or click to upload',
      dropHint: 'JPG, PNG or WebP · up to 10 MB',
      guidance: 'Best results: one adult, facing the camera, waist up, in natural indoor light. The outfit in the photo is the outfit you wear at the show — skip sunglasses, masks, group shots and heavy beauty filters.',
      change: 'Change photo',
      uploading: 'Uploading…',
      uploaded: 'Photo ready',
      stepLength: 'Length',
      seconds: (n: number) => `${n} s`,
      full: 'full',
      creditsLabel: (n: number) => `${n} credits`,
      consent: 'This photo is of me, or I have permission from the person in it. They are 18 or older and not a celebrity or public figure.',
      ctaSignUp: 'Sign in free to start',
      ctaGenerate: (n: number) => `Generate · ${n} credits`,
      ctaBuy: 'Buy credits to generate',
      balance: (n: number) => `Balance: ${n} credits`,
      needMore: (n: number) => `You need ${n} more credits for this length.`,
      needPhoto: 'Add a photo first.',
      needConsent: 'Please confirm the consent box.',
      queued: 'In the queue…',
      processing: 'Rendering your video. Most finish in a few minutes — you can leave this page.',
      succeeded: 'Your video is ready',
      failed: 'This render didn’t finish.',
      refunded: 'Credits were returned to your balance automatically. You can try again.',
      download: 'Download MP4',
      viewAll: 'Open My videos',
      makeAnother: 'Make another',
      aiNotice: 'This video is AI-generated. Keep the label and say it is AI when you share it.',
      expiresOn: (date: string) => `Download it before ${date}. Videos are deleted automatically after that.`,
    },
    madeWith: {
      eyebrow: `Made with ${b}`,
      title: 'One photo in, one runway clip out',
      body: 'No camera crew, no learning a runway walk. Upload a waist-up photo and the 10-second render keeps the front-row seat, the push-in and the wink exactly as the trend plays them.',
      photoLabel: 'Uploaded photo',
      resultLabel: 'Generated clip',
    },
    problem: {
      eyebrow: 'The catch',
      title: `Filming the ${k} trend yourself is harder than it looks`,
      items: [
        { title: 'You cannot book a front-row seat', body: 'The clip happens inside a dim runway hall, with you seated in a full row of guests under low light. No spare bedroom looks like that.' },
        { title: 'Someone has to run the camera', body: 'The shot is one handheld push-in across a crowded row. It takes a patient friend, and the timing still has to line up with the sound.' },
        { title: 'Two seconds to land the look', body: 'You turn from the runway, meet the lens, smile and wink. One blink at the wrong moment and the whole take is gone.' },
      ],
    } as ProblemBlock | null,
    withWithout: {
      eyebrow: 'Side by side',
      title: `Shooting it yourself vs. using ${b}`,
      without: 'Filming it yourself',
      with: `With ${b}`,
      rows: [
        { without: 'Find a runway and a hall full of guests', with: 'One waist-up photo is enough' },
        { without: 'Direct a friend through the zoom', with: 'The camera move is part of the shot' },
        { without: 'Nail the wink on the beat, take after take', with: 'Timing follows the original 10-second clip' },
        { without: 'Cut it, grade it and add the sound', with: 'Download a finished vertical MP4' },
      ],
    } as WithWithoutBlock | null,
    // 首页关键词区块（one-page SEO）：H2 带关键词，上新词时按趋势本身重写 whatIs
    howTo: {
      eyebrow: 'How it works',
      title: `How to make an ${k} video in 3 steps`,
      steps: [
        { title: 'Add one waist-up photo', body: 'One adult, facing the camera, natural indoor light. JPG, PNG or WebP up to 10 MB. The outfit in the photo is what you wear at the show.' },
        { title: 'Run the 10-second front-row shot', body: 'One fixed shot, no prompt to write: the front-row seat, the handheld push-in, your look to the lens and the wink. 10 credits per render.' },
        { title: 'Download and post', body: 'The vertical 9:16 MP4 lands in My videos in a few minutes with no watermark. Post it with the trending sound and label it as AI.' },
      ],
      cta: 'Start with your photo',
      guide: 'Read the step-by-step guide',
    },
    whatIs: {
      eyebrow: 'About the trend',
      title: `What is the ${k} trend?`,
      paragraphs: [
        `The ${k} trend is a short video format from TikTok and Reels: you are seated in the front row of a dim runway show. You are seated in a full row of guests, a handheld phone camera pushes in past them until your face fills the frame, you smile, wink at the lens and settle back into the crowd as the camera pulls away.`,
        `People also search for it as the fashion show front row trend, the front row trend, a fashion show front row AI video or simply an AI runway video. What stays the same in every version is the camera move and the sound — most clips use one shared original audio from December 2026, so viewers recognise the format within the first second.`,
        `${b} is a fashion show AI generator built around that single 10-second shot. You upload one photo, the model seats you in the centre seat in the outfit you already wear, and the render follows the same front-row seat, push-in and wink. No prompt to write, no timeline, no watermark.`,
      ],
      guide: `Read the full ${k} trend guide`,
    },
    features: {
      eyebrow: 'Features',
      title: `Everything you need for a ${k} clip`,
      items: [
        { title: 'One photo is enough', body: 'A single waist-up photo is all the model needs to seat you in the centre seat, keeping your face, hair and outfit intact.' },
        { title: 'The shot is fixed', body: 'Every render follows the same 10-second move — the front-row wide shot, the handheld push-in, the look and the wink. Nothing to direct.' },
        { title: 'Vertical and ready to post', body: `Exports an ${s.template.aspectRatio} MP4 with no watermark, ready for Reels, Shorts or ${s.trendPlatform}.` },
        { title: 'Pay for one clip, not a bundle', body: 'One 10-second video costs 10 credits. Buy the pack you need — one video, three or six — and the credits never expire.' },
        { title: 'Private by default', body: `Uploads are stored privately, used only for your render and ${photoRetention}.` },
        {
          title: 'Fair billing',
          body: subs
            ? 'Credit packs never expire and plans can be canceled anytime. If a render fails, the credits go straight back to your balance.'
            : 'Credits never expire. If a render fails, the credits go straight back to your balance.',
        },
      ],
    },
    ideas: {
      eyebrow: 'Ideas',
      title: 'What people make with it',
      items: [
        { title: 'The group chat premiere', body: 'Seat yourself in the front row and send the clip before anyone else in the chat has seen the trend.' },
        { title: 'A birthday with a better seat', body: 'Use a friend’s photo (with their OK) and give them a runway cameo they can post on the day.' },
        { title: 'Creators who never miss the wave', body: 'Post your version while the trend is at its peak, with no shoot, no crew and no hall to book.' },
        { title: 'The clips on this page are real', body: 'Clips 01 and 02 on this page come straight from the live API — real uploads, two minutes each, no manual retouching.' },
        { title: 'A casual photo is enough', body: 'No studio shot required: a random café photo can still seat you in the front row.' },
      ],
      cta: 'Try it with your photo',
    },
    pricing: {
      eyebrow: 'Pricing',
      title: subs ? 'Pay as you go, or subscribe' : 'Pay once, use whenever',
      subtitle: subs
        ? '10 credits = one 10-second front-row video. Buy a pack that never expires, or subscribe for a fresh allowance every month.'
        : '10 credits = one 10-second front-row video. Packs are one-time payments — no subscription, no expiry.',
      popular: 'Most popular',
      // 锚定价（site.packages[].anchorPriceCents）的划线原价和折扣
      was: 'Regular price',
      save: (percent: number) => `Save ${percent}%`,
      buy: 'Buy credits',
      buying: 'Opening checkout…',
      credits: (n: number) => `${n} credits`,
      approx: (videos: number, seconds: number) => `≈ ${videos} ${videos === 1 ? 'video' : 'videos'} of ${seconds} s`,
      bullets: ['Credits never expire', 'One fixed 10-second front-row shot', 'Vertical 9:16 MP4, no watermark', 'Automatic refund on failed renders'],
      note: 'Prices in USD. Taxes are calculated at checkout by our payment partner.',
      // 价格页底部的教程链接
      guide: `Before you buy: how to get a great ${k} video`,
      packages: {
        starter: { name: 'Starter', tagline: 'One 10-second video' },
        party: { name: 'Party', tagline: 'Three videos — you and two friends' },
        squad: { name: 'Squad', tagline: 'Six videos for creators posting daily' },
      } as Record<string, { name: string; tagline: string }>,
      // 订阅套餐（site.plans）
      plansTitle: 'Subscriptions',
      plansBody: 'Credits are added at the start of every month of your plan and expire when that month ends. Cancel anytime and keep your plan until the period ends.',
      packsTitle: 'Credit packs',
      perMonth: '/ month',
      perYear: '/ year',
      monthlyCredits: (n: number) => `${n} credits every month`,
      yearlyMonthly: (price: string) => `${price} / month, billed yearly`,
      subscribe: 'Subscribe',
      planBullets: ['Credits refresh every month', 'All video lengths', 'HD MP4 download, no watermark', 'Cancel anytime'],
      plans: {
        monthly: { name: 'Monthly', tagline: 'Flexible, cancel anytime' },
        yearly: { name: 'Yearly', tagline: 'Best value for regular creators' },
      } as Record<string, { name: string; tagline: string }>,
      renewalNote: 'Subscriptions renew automatically at the price shown until you cancel. Unused monthly credits do not roll over.',
    },
    faq: {
      title: 'Questions, answered',
      body: 'Still unsure? Our team replies within one business day.',
      cta: 'Contact support',
      items: [
        {
          q: `What is ${k}?`,
          a: `${b} is an online tool that turns one photo into a 10-second AI fashion show video: you sit in the front row of a runway show surrounded by guests, the camera pushes in, you look at the lens and wink.`,
          guide: { article: 'trend', label: `Where the ${k} clip came from` },
        },
        {
          q: 'Which photo works best?',
          a: 'A recent waist-up photo of one adult facing the camera in natural indoor light. The outfit in the photo is the outfit you wear at the show. Sunglasses, masks, group shots and heavy beauty filters all lower the result.',
          guide: { article: 'howTo', label: `Photo tips for a better ${k} video` },
        },
        { q: 'How long is the video, and what format is it?', a: 'Every render is a single 10-second take in vertical 9:16, the same length as the clips on TikTok and Reels. You download an MP4 with no watermark.' },
        { q: 'Does the video include the trending sound?', a: 'The render is about the picture. Add the sound inside TikTok or Reels when you post: pick the audio from any clip in the trend so your post is linked to the same sound page.' },
        { q: 'Does the front row trend work for men?', a: 'Yes. The seat, the push-in and the wink stay the same, and you keep your own face, hair and beard. A jacket, a coat or a dark knit reads well in the runway light.' },
        { q: 'How long does a render take?', a: 'Most videos finish in 2–8 minutes, depending on the queue. You can close the page — finished clips wait in My videos. If a render fails, credits are refunded automatically.' },
        {
          q: 'How do credits work?',
          a: subs
            ? 'A 10-second video costs 10 credits. Credits from packs never expire; subscription credits are added every month and expire at the end of that month. Renders use the credits that expire soonest first, and credits are refunded automatically if a render fails.'
            : 'A 10-second video costs 10 credits. One credit covers one second of video. Credits are bought in packs, never expire and are refunded automatically if a render fails.',
        },
        ...(subs
          ? [{ q: 'How do I cancel my subscription?', a: 'Open My account → Billing and choose Cancel renewal. You won’t be charged again, and your plan and credits stay available until the end of the current period.' }]
          : []),
        { q: 'Can I use someone else’s photo?', a: 'Only with their permission, and never photos of minors, celebrities or public figures. Accounts that break this rule are closed.' },
        { q: 'What happens to my photos?', a: `Uploads are private, used only to make your video and ${photoRetention}. Finished videos are ${videoRetention}. Deleting your account removes everything right away.` },
      ] as FaqItem[],
    },
    finalCta: {
      title: `Your ${k} moment is one photo away`,
      body: 'Upload a waist-up photo, run the 10-second shot and find yourself in the front row.',
      cta: 'Create my video',
    },
    footer: {
      statement: `${b} is an independent project and is not affiliated with ${s.trendPlatform}, the runway shows it references or the creators of the original trend.`,
      resources: 'Resources',
      legal: 'Legal',
      contact: 'Contact',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      refund: 'Refund Policy',
      report: 'Report content',
      rights: `© ${new Date().getFullYear()} ${b}. All rights reserved.`,
    },
    support: { label: 'Help & support' },
    // 统计同意横幅：只在配置了 GA4 时出现
    consent: {
      title: 'Analytics cookies',
      body: 'We’d like to use Google Analytics cookies, plus a first-party cookie that records which link brought you here, to understand how the site is used and which channels work. They are only set if you accept, and you can change your choice at any time under “Cookie settings” in the footer.',
      learnMore: 'Privacy Policy',
      accept: 'Accept',
      reject: 'Reject',
      settings: 'Cookie settings',
    },
    signIn: {
      title: `Sign in to ${b}`,
      body: 'Continue with Google, or get a one-time sign-in code by email. New here? An account is created automatically.',
      google: 'Continue with Google',
      or: 'or',
      emailHeading: 'Sign in with email',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@example.com',
      sendCode: 'Email me a sign-in code',
      sending: 'Sending…',
      codeSent: (email: string) => `We sent a 6-digit code to ${email}. It expires in 10 minutes.`,
      codeLabel: '6-digit code',
      codePlaceholder: '123456',
      verify: 'Verify and sign in',
      verifying: 'Verifying…',
      resend: 'Send a new code',
      changeEmail: 'Use a different email',
      devTitle: 'Developer login (local only)',
      devEmail: 'Email',
      devSubmit: 'Sign in as this email',
      legal: 'By continuing you agree to our Terms of Service and Privacy Policy.',
      notConfigured: 'Google sign-in is not configured yet.',
    },
    dashboard: {
      title: 'My account',
      tabs: { videos: 'Videos', billing: 'Billing', settings: 'Settings' },
      buyCredits: 'Buy credits',
      newVideo: 'New video',
      empty: 'No videos yet. Upload a photo on the home page to make your first one.',
      status: { queued: 'Queued', processing: 'Rendering', succeeded: 'Ready', failed: 'Failed', expired: 'Expired', removed: 'Removed' } as Record<string, string>,
      refundedNote: 'Credits returned automatically',
      delete: 'Delete',
      confirmDelete: 'Delete this video permanently?',
      download: 'Download',
      seconds: (n: number) => `${n} s`,
      expired: 'Expired and deleted',
      removed: 'Removed after a content report',
      expiresOn: (date: string) => `Available until ${date}`,
      share: 'Share',
      confirmShare: 'Create a public link to this video? Anyone with the link can watch it. Your name and email are not shown, and you can stop sharing at any time.',
      sharedNote: 'Anyone with the link can watch this video.',
      openSharePage: 'Open page',
      copyLink: 'Copy link',
      linkCopied: 'Copied',
      copyPrompt: 'Copy this link:',
      stopSharing: 'Stop sharing',
      confirmStopSharing: 'Stop sharing? The current link will stop working for everyone.',
    },
    billing: {
      orders: 'Orders',
      ledger: 'Credit history',
      noOrders: 'No orders yet.',
      noLedger: 'No credit activity yet.',
      expiring: (credits: number, date: string) => `${credits} ${credits === 1 ? 'credit expires' : 'credits expire'} on ${date}.`,
      expiringHint: 'Renders use the credits that expire soonest first.',
      columns: { date: 'Date', pack: 'Pack', amount: 'Amount', status: 'Status', change: 'Change', reason: 'Reason' },
      orderStatus: { pending: 'Pending', paid: 'Paid', partially_refunded: 'Partially refunded', failed: 'Failed', refunded: 'Refunded', canceled: 'Canceled' } as Record<string, string>,
      refundedLine: (amount: string, credits: number) => `Refunded ${amount} · ${credits} credits`,
      details: 'Details',
      loadMore: 'Load more',
      order: {
        title: 'Order details',
        back: 'Back to billing',
        orderId: 'Order ID',
        status: 'Status',
        pack: 'Pack',
        price: 'Price',
        amountPaid: 'Amount paid',
        refunded: 'Refunded',
        created: 'Created',
        paidAt: 'Paid on',
        refundedAt: 'Refunded on',
        provider: 'Payment processor',
        providers: { stripe: 'Stripe', waffo: 'Waffo', dodo: 'Dodo Payments', mock: 'Test checkout' } as Record<string, string>,
        print: 'Print',
        invoiceNote: 'Your receipt or tax invoice is emailed by our payment processor. Can’t find it? Contact support with this order ID.',
        mockNote: 'This is a test order from the local mock checkout. No money was charged and no invoice is issued.',
        unpaidNote: 'This order was not paid. If you were charged anyway, contact support with this order ID.',
        contact: 'Contact support',
      },
      reasons: {
        purchase: 'Credit purchase',
        generation: 'Video render',
        generation_refund: 'Failed render refund',
        order_refund: 'Order refunded',
        admin_adjust: 'Adjustment by support',
        expire: 'Credits expired',
        redeem: 'Redeem code',
        referral: 'Referral reward',
        referral_refund: 'Referral reward reversed (order refunded)',
        signup_bonus: 'Welcome bonus',
        account_deleted: 'Account deleted',
        subscription: 'Subscription credits',
      } as Record<string, string>,
      subscription: {
        title: 'Subscription',
        status: { active: 'Active', past_due: 'Payment failed', canceled: 'Canceled', expired: 'Ended' } as Record<string, string>,
        monthlyCredits: (n: number) => `${n} credits every month`,
        renewsOn: (date: string, price: string) => `Renews on ${date} for ${price}.`,
        endsOn: (date: string) => `Canceled. Your plan stays active until ${date} and you won’t be charged again.`,
        ended: (date: string) => `Ended on ${date}.`,
        nextGrant: (date: string) => `Next monthly credits on ${date}.`,
        pastDue: 'Your renewal payment failed. Update your payment method to keep your plan; the payment will be retried automatically.',
        cancel: 'Cancel renewal',
        confirmCancel: 'Cancel renewal? You keep your plan and credits until the end of the current period.',
        resume: 'Keep my plan',
        resumeInPortal: 'Changed your mind? Open Manage payment to resume your plan.',
        portal: 'Manage payment',
        seePlans: 'See plans',
      },
    },
    settings: {
      profile: 'Profile',
      email: 'Email',
      memberSince: 'Member since',
      signOut: 'Sign out',
      dataTitle: 'Your data',
      dataBody: 'Download a JSON copy of your account, orders, credit history, uploads, generations, messages and reports. Video files are not included; download them from your dashboard while they are kept.',
      dataButton: 'Export my data',
      dangerTitle: 'Delete account',
      dangerBody: 'Deletes your uploads and videos and signs you out everywhere. Remaining credits are forfeited. Order records are kept for accounting. Signing up again with the same email does not include the sign-up bonus.',
      confirmLabel: 'Type DELETE to confirm',
      deleteButton: 'Delete my account',
      redeemTitle: 'Redeem a code',
      redeemBody: 'Have a promo or gift code? Enter it to add credits to your account. Each code can be used once per account.',
      redeemButton: 'Redeem',
      redeemSuccess: (credits: number, expires: string | null) =>
        `Added ${credits} ${credits === 1 ? 'credit' : 'credits'}${expires ? `, valid until ${expires}` : ''}.`,
      referralTitle: 'Invite friends',
      referralBody: (credits: number) =>
        `Share your link. When a friend signs up through it and makes their first purchase, you get ${credits} ${credits === 1 ? 'credit' : 'credits'}. If that order is refunded, the reward is taken back.`,
      referralCopy: 'Copy link',
      referralCopied: 'Copied',
      referralStats: (invited: number, rewarded: number, credits: number) =>
        `Signed up: ${invited} · Purchased: ${rewarded} · Credits earned: ${credits}`,
    },
    checkout: {
      successTitle: 'Payment received',
      pendingTitle: 'Confirming your payment…',
      pendingBody: 'This usually takes a few seconds. You can keep this tab open.',
      failedTitle: 'Payment was not completed',
      failedBody: 'No charge was made. You can try again from the pricing page.',
      added: (n: number) => `${n} credits were added to your balance.`,
      slowBody: 'Still waiting for the payment provider. Credits will appear automatically; if they don’t within an hour, contact support with your order ID.',
      orderId: 'Order ID',
      start: 'Start creating',
      backToPricing: 'Back to pricing',
      mockTitle: 'Test checkout',
      mockBody: 'This is the local mock payment provider. Nothing is charged.',
      mockPay: 'Simulate successful payment',
      mockFail: 'Simulate failed payment',
    },
    contact: {
      title: 'Contact us',
      body: `Write to ${s.supportEmail} or use the form below. Include your order ID for billing questions.`,
      email: 'Your email',
      topic: 'Topic',
      topics: { general: 'General', billing: 'Billing', bug: 'Bug report', partnership: 'Partnership' } as Record<string, string>,
      message: 'Message',
      send: 'Send message',
      sent: 'Thanks! We’ll get back to you soon.',
      guides: `Photo tips and trend background: browse the ${k} guides`,
    },
    report: {
      title: 'Report content or request removal',
      body: `If a video made with ${b} shows you without your consent, involves a minor, impersonates someone or infringes your rights, tell us here. A person reviews every report and qualifying content is removed within ${s.takedownSlaHours} hours. Removed photos are blocked from being uploaded again.`,
      name: 'Your full name (serves as your electronic signature)',
      email: 'Email we can reach you at',
      contentRef: 'Where is the content?',
      contentRefHint: 'Paste a link or the file name (downloaded files contain an ID such as gen_…), or describe where you saw it.',
      reason: 'Reason',
      reasons: {
        intimate: 'Intimate or sexual content without consent',
        impersonation: 'Impersonation or a deceptive deepfake',
        minor: 'It shows a minor',
        copyright: 'Copyright or trademark',
        other: 'Something else',
      } as Record<string, string>,
      details: 'Details (optional)',
      isDepicted: 'I am the person shown, or I am authorised to act on their behalf.',
      attest: 'I believe in good faith that this content was made or shared without the consent of the person shown, and the information in this report is accurate.',
      submit: 'Send report',
      sent: (id: string) => `Report received. Your reference is ${id}. We may contact you at the email above if we need more information.`,
      urgent: 'If someone is in immediate danger, contact local emergency services. Child sexual abuse material should also be reported to the NCMEC CyberTipline or your national hotline.',
      cybertip: 'NCMEC CyberTipline',
    },
    // 成片公开分享页 /v/<id>
    share: {
      title: `An AI video made with ${b}`,
      goneTitle: `Video unavailable – ${b}`,
      description: `Watch this AI-generated ${k} video, then turn one photo into your own.`,
      heading: `Made with ${b}`,
      body: `This ${k} video was generated by AI from a single photo. Upload yours to make your own.`,
      disclosure: 'This video is AI-generated and does not show real events.',
      cta: 'Make your own',
      reportPrompt: 'Shows you without consent or breaks our rules?',
      report: 'Report this video',
      gone: { missing: 'This link doesn’t work', expired: 'This video has expired', removed: 'This video was removed' },
      goneBody: 'The video may have been deleted or expired, or its owner stopped sharing it.',
    },
    common: {
      loading: 'Loading…',
      retry: 'Try again',
      home: 'Back to home',
      notFoundTitle: 'Page not found',
      notFoundBody: 'The page you are looking for does not exist or has moved.',
      errorTitle: 'Something went wrong',
      errorBody: `Please try again. If it keeps happening, email ${s.supportEmail}.`,
      errorRef: (id: string) => `Error ID: ${id} (include it when you contact us)`,
      signInRequired: 'Please sign in to continue.',
      lastUpdated: 'Last updated',
      aiGenerated: 'AI-generated',
      breadcrumb: 'Breadcrumb',
      maintenance: 'We’re doing some maintenance. New videos and purchases are paused for a short while; your videos and credits are safe.',
    },
    // 文章列表页 /guides
    guides: {
      nav: 'Guides',
      title: `${k} guides`,
      metaTitle: `${k} AI Video Guides – ${b}`,
      description: `Guides to the ${k} trend and to making your own ${k} video: where the front row clip came from, which photos work best and how to post it.`,
      intro: `Background on the ${k} trend and practical tips for turning one photo into an AI fashion show video of yourself.`,
      related: 'Related guides',
    },
    errors: {
      unauthorized: 'Please sign in first.',
      insufficient_credits: 'Not enough credits for this length.',
      invalid_code: 'This code is invalid or has expired.',
      code_used_up: 'This code has been fully redeemed.',
      already_redeemed: 'You have already redeemed this code.',
      too_many_active_jobs: 'You already have 3 videos rendering. Please wait for one to finish.',
      maintenance: 'We’re doing some maintenance. Please try again in a little while.',
      daily_limit: 'We’ve hit today’s rendering capacity. Please try again tomorrow; your credits were not used.',
      rate_limited: 'Too many requests. Please wait a minute and try again.',
      file_too_large: 'That file is larger than 10 MB.',
      length_required: 'Your browser sent the file in a way we can’t accept. Please try again in another browser.',
      unsupported_file_type: 'Please upload a JPG, PNG or WebP image.',
      invalid_upload: 'Please upload the photo again.',
      queue_unavailable: 'Our render queue is busy. Your credits were returned; please try again.',
      payment_not_configured: 'Payments are not available right now.',
      payment_provider_error: 'The payment provider did not respond. Please try again.',
      invalid_email: 'Please enter a valid email address.',
      invalid_message: 'Please write between 10 and 5000 characters.',
      generation_in_progress: 'This video is still rendering.',
      google_not_configured: 'Google sign-in is not configured.',
      email_not_configured: 'Email sign-in is temporarily unavailable.',
      login_code_invalid: 'That sign-in code is wrong or has expired. Request a new one and try again.',
      oauth_state: 'Sign-in expired. Please try again.',
      oauth_failed: 'Google sign-in failed. Please try again.',
      network_error: 'Network error. Check your connection and try again.',
      content_rejected: 'This photo can’t be used. Choose a different photo that follows our content rules.',
      moderation_unavailable: 'We couldn’t check this photo right now. Please try again in a minute.',
      moderation_not_configured: 'Uploads are temporarily unavailable.',
      captcha_required: 'Please complete the verification.',
      captcha_failed: 'Verification failed. Please try again.',
      captcha_unavailable: 'The verification service is unavailable. Please try again.',
      captcha_not_configured: `Verification is not available. Please email ${s.supportEmail} instead.`,
      media_expired: 'This video has expired and was deleted.',
      subscription_exists: 'You already have an active subscription. Manage it under My account → Billing.',
      subscription_active: 'Cancel your subscription renewal under Billing before deleting your account.',
      subscription_not_found: 'No active subscription was found.',
      subscription_resume_in_portal: 'Open Manage payment to resume your plan.',
      subscription_portal_unsupported: 'Payment management isn’t available for this subscription. Please contact support.',
      subscription_cancel_unsupported: 'This subscription can’t be canceled here. Please contact support.',
      media_removed: 'This video was removed after a content report.',
      share_rejected: 'This video can’t be shared publicly because it didn’t pass our content check.',
      invalid_report: 'Please fill in every required field and confirm the statement.',
      not_found: 'We couldn’t find that. It may belong to a different account.',
      internal_error: 'Unexpected error. Please try again.',
      account_disabled: `This account has been disabled. Email ${s.supportEmail} if you think this is a mistake.`,
      account_conflict: `This email is linked to a different Google account. Sign in with that account, or email ${s.supportEmail} for help.`,
    } as Record<string, string>,
    legal: {
      updated: '2026-10-22',
      privacy: {
        title: 'Privacy Policy',
        sections: [
          { h: 'What we collect', p: [`When you sign in we receive your name, email address and profile picture from Google. When you create a video we store the photo you upload and the video we generate. Payment details are handled by our payment partner; ${b} never sees your card number.`] },
          { h: 'How we use it', p: ['Your photo is used only to render the video you request. We use your email to operate your account, send receipts and service notices (such as when your video is ready or a report you filed is resolved) and answer support requests. We do not send marketing email. We do not sell personal data and do not use your photos to train models.'] },
          { h: 'Storage and retention', p: [`Files are stored with our infrastructure provider in encrypted form. Uploaded photos are ${photoRetention} and generated videos are ${videoRetention}, unless you delete them or your account sooner. Order and payment records are kept as required for tax and accounting. When you delete your account we keep only a one-way hash of your email address, so the same email cannot claim the sign-up bonus twice.`] },
          { h: 'Safety checks', p: ['Before a photo is used it may be checked by an automated content-safety classifier. The check runs only to enforce our rules, and its result is not used for anything else. Public forms are protected by a bot-detection service that may process your IP address and browser signals.'] },
          {
            h: 'Cookies and analytics',
            p: [
              'The site uses a few cookies and similar browser storage that it needs to work, such as your sign-in session and your light or dark theme preference.',
              'We also set a first-party cookie (vt_attr, kept for 90 days) that records how you first and most recently reached us, such as a referring website or campaign link. We use it only to see which channels lead to sign-ups and purchases, and we do not share it with advertising networks.' +
                (ga4Id ? ' It is only set after you accept analytics cookies in the banner, and withdrawing consent deletes it.' : ''),
              s.referralRewardCredits > 0
                ? 'If you open a friend’s invite link, we set a cookie (vt_ref, kept for up to 30 days and removed once you sign up) so the invite can be credited. To prevent abuse of invite rewards, we store a salted hash of your IP address with the invite, not the address itself. Neither of you can see the other’s account details.'
                : '',
              ga4Id || cfBeaconToken ? '' : 'We do not use third-party analytics or advertising cookies.',
              cfBeaconToken ? 'We count page views with Cloudflare Web Analytics, which does not use cookies or track you across websites.' : '',
              ga4Id
                ? 'If you accept analytics cookies in the banner, we also use Google Analytics. It sets cookies (such as _ga) and lets Google process your IP address and device information to produce usage reports for us. Google Analytics is not loaded until you accept. You can withdraw consent at any time under “Cookie settings” in the footer, which also deletes these cookies.'
                : '',
            ].filter(Boolean),
          },
          ...(s.share.enabled
            ? [
                {
                  h: 'Shared videos',
                  p: [
                    'If you share a video, anyone with the link can watch it. The share page does not show your name or email and asks search engines not to index it. To make link previews, your browser takes a still frame from the video and we store it with the video. Stopping sharing or deleting the video disables the link and deletes that image; the link also stops working when the video expires or is removed after a report.',
                  ],
                },
              ]
            : []),
          { h: 'Service providers', p: [`We rely on a small number of processors: cloud hosting, storage and email delivery, an AI rendering provider that processes your photo only for your request, a content-safety classifier, and a payment provider that handles checkout and receipts${ga4Id || cfBeaconToken ? ', plus the analytics services described above' : ''}.`] },
          { h: 'Your rights', p: [`You can download or delete your videos at any time. In Settings you can export a copy of your data as JSON or delete your account. For any other privacy request, email ${s.supportEmail}.`] },
        ],
      },
      terms: {
        title: 'Terms of Service',
        sections: [
          { h: 'Using the service', p: [`${b} lets you create short AI videos from a photo. You must be at least 18 years old, or the age of majority where you live, to use it.`] },
          { h: 'Your content and consent', p: ['Only upload photos of yourself or of adults who have given you permission. Do not upload photos of minors, celebrities or public figures, and do not use the service to harass, impersonate or deceive anyone. We may remove content and close accounts that break these rules.'] },
          { h: 'Generated videos', p: ['You may use the videos you create for personal and social media purposes. AI output can contain mistakes; review a video before sharing it. Videos are labelled as AI-generated: keep that label, say the video is AI-generated when you share it and never present it as real footage of an event.'] },
          { h: 'Reports and removal', p: [`Anyone can report content through our report page. We review reports and remove content that breaks these terms or someone’s rights within ${s.takedownSlaHours} hours. Removed photos are blocked from being uploaded again, and accounts involved in serious or repeated violations may be closed without a refund of used credits.`] },
          {
            h: 'Credits and payments',
            p: [
              'Credit packs are one-time purchases. Credits have no cash value, and credits from packs do not expire while the service is operating. Payments are processed by our payment partner, whose terms also apply.',
              subs
                ? 'Subscriptions renew automatically at the end of each billing period (monthly or yearly) at the price you subscribed at, until you cancel. You can cancel at any time under Billing in your account; cancellation takes effect at the end of the current period and you keep your plan until then. Subscription credits are added once a month (yearly plans receive them month by month), expire at the end of that month and do not roll over.'
                : '',
            ].filter(Boolean),
          },
          { h: 'Availability and liability', p: ['We work to keep the service available but provide it as is. To the extent permitted by law, our liability is limited to the amount you paid in the 12 months before a claim.'] },
          { h: 'Changes', p: ['We may update these terms. Continued use after an update means you accept the new terms.'] },
        ],
      },
      refund: {
        title: 'Refund Policy',
        sections: [
          { h: 'Failed renders', p: ['If a video fails to render, the credits are returned to your balance automatically. No action is needed.'] },
          { h: 'Unused credits', p: [`You can request a refund of a credit pack within 14 days of purchase if none of its credits have been used. Email ${s.supportEmail} with your order ID.`] },
          ...(subs
            ? [
                {
                  h: 'Subscriptions',
                  p: [
                    `You can request a refund of a subscription payment within 14 days of the charge if none of its credits have been used. Email ${s.supportEmail} with the order ID from Billing. Refunded credits are removed from your balance.`,
                    'Canceling stops future renewals. The current period is not refunded automatically, and you keep your plan until it ends.',
                  ],
                },
              ]
            : []),
          { h: 'Quality issues', p: ['If a finished video is clearly broken (for example corrupted or missing the face), contact us with the video ID and we will restore the credits after review.'] },
          { h: 'How refunds are paid', p: ['Approved refunds go back to the original payment method through our payment partner and may take 5–10 business days to appear.'] },
        ],
      },
    },
    articles: {
      trend: {
        title: `What is the ${k} trend?`,
        description: `Where the front row runway clip came from, why it spread and how to join in with an AI fashion show video of yourself.`,
        intro: `The ${k} trend is a 10-second vertical clip in which the camera opens on a front-row wide shot in a dim show hall, travels across a row of guests and settles on the person in the middle. That person smiles, winks at the lens and settles back into the crowd.`,
        sections: [
          {
            h: 'Where the clip came from',
            p: [
              'The format took off on TikTok in the last week of December 2026 and moved to Reels within days. The earliest popular posts share one sound, and viewers began recognising the shot from the dim front-row crowd alone, long before the face appears.',
              'Because the idea is easy to read without any dancing, talking or acting, it jumped quickly from fashion accounts to teachers, dads, makeup artists and anyone with one clear photo of themselves.',
            ],
          },
          {
            h: 'The shot, second by second',
            p: [
              '0:00 — front-row wide shot: you are seated in the middle of a full row of guests, the dim hall lit only by the show lights.',
              '0:01 — the handheld camera pushes in past the guests along the front row, looking for one seat.',
              '0:04 — the lens lands on you. You turn toward it, hold a relaxed smile and wink.',
              '0:07 — the camera pulls back out to the full row and you look back at the catwalk.',
            ],
          },
          {
            h: 'Why it caught on',
            p: [
              'The whole performance is a look and a wink, so almost anyone can picture themselves in it. The outfit in the photo carries straight over, and the room does the rest: low light, a full row of real-looking guests and a camera that seems to find you by accident.',
            ],
          },
          {
            h: 'How people join in',
            p: [
              'Some film themselves in a hallway dressed up, which works until the zoom has to travel past a believable crowd. Others skip the shoot entirely and place themselves in the shot with AI, keeping the original camera move and timing.',
              'That second route is what this site does. You bring one photo; the render seats you in the centre seat and follows the same ten seconds.',
            ],
          },
          {
            h: 'Do it with AI',
            p: [
              `With ${b} you upload a waist-up photo, spend 10 credits and get a vertical 9:16 MP4 with the front row, the push-in, the wink and no watermark. The sound is added when you post, so the clip lands on the right audio page.`,
            ],
          },
        ],
      },
      howTo: {
        title: `How to make a ${k} video`,
        description: `A step-by-step guide to making your own ${k} video from a single photo: the right photo, the 10-second shot and how to post it.`,
        intro: `You can make your own front row clip in a few minutes. Here is the full process, from picking the photo to posting it with the sound.`,
        sections: [
          {
            h: '1. Pick the right photo',
            p: [
              'Choose a recent waist-up photo of one adult facing the camera in daylight or even indoor light. No sunglasses, no hand on the face, no beauty filter that smooths the skin.',
              'The outfit you wear in the photo is the outfit you wear at the show, so a jacket, a dress, a scarf or a sharp collar all carry over. Group shots and distant full-body photos give the model too little to work with.',
            ],
          },
          {
            h: '2. Upload and run the shot',
            p: [
              'Sign in, drop the photo into the generator and confirm the consent box. There is no prompt to write and no length to choose: the film is always the same fixed 10-second take.',
              'One render costs 10 credits. You can leave the page while it works; the finished video appears in My videos.',
            ],
          },
          {
            h: '3. Check the result',
            p: [
              'Watch the first three seconds to confirm the front-row wide shot opens the clip, then the push-in: your face should fill the frame at about the four-second mark and the wink should land cleanly.',
              'If a render fails, the credits return to your balance automatically. If a finished clip has a clear defect, contact support within 7 days and we will look at it.',
            ],
          },
          {
            h: '4. Post it with the sound',
            p: [
              'Download the MP4 and upload it to TikTok, Reels or Shorts. Add the trending sound from any clip in the trend, so your post is attached to the same audio page.',
              'Leave the opening second intact — the dim front row full of guests is how viewers recognise the format. Then switch on the app’s AI-generated label; a realistic clip without a label can be limited.',
            ],
          },
        ],
      },
      baby: {
        title: `AI baby fashion show: how the trend works and how to make one`,
        description: `Why AI baby fashion show videos are everywhere, the prompts people use, and two ways to make one — including with a single photo and no prompt at all.`,
        intro: `An AI baby fashion show is a short video in which babies or toddlers stride down a glowing catwalk like professional models — tiny suits, sweeping lights, an audience that claps on cue. Most of the ones you see on ${s.trendPlatform} were never filmed: they were generated.`,
        sections: [
          {
            h: 'What the AI baby fashion show is',
            p: [
              'The format is simple: a video generator is asked to stage a full runway show, and the models are babies or small children. The results look like real show footage — a dark hall, camera flashes, a slow walk down the catwalk — which is exactly why the clips stop people mid-scroll.',
              'Variants spread fast: a baby street fashion show with streetwear looks, a formal gala version, and clip compilations that string several shows together. Searches for an AI baby fashion show video or generator grew alongside the posts themselves.',
            ],
          },
          {
            h: 'Prompts people use to make one',
            p: [
              'In general-purpose video generators, people write prompts like: “a fashion show runway, a toddler in a tiny suit walking confidently toward the camera, professional lighting, audience taking photos, cinematic 4K.” Others add camera language — slow push-in, wide establishing shot — or name a style, such as Paris Fashion Week.',
              'Prompt-based tools take trial and error: the walk, the outfit and the child\'s face all change between renders, and a usable clip usually takes several attempts.',
            ],
          },
          {
            h: 'The no-prompt way: one photo in',
            p: [
              'There is a second route that skips prompts entirely. [Our AI fashion show video generator](/) seats the person in your photo in the front row of a real-looking show — one clear photo, no prompt writing, and the camera move is already handled for you.',
              'It is tuned for waist-up portraits, so results with very young children vary — the model was trained on adult faces and seats. Many parents still use it for themselves and the kids together, or make their own clip first and let the trend lead them to the baby format.',
            ],
          },
          {
            h: 'Before you post: privacy and labels',
            p: [
              'Only use photos of your own child, or of a child whose parent has agreed. Avoid anything that shows a school uniform, a home address or other identifying details, and switch on the platform\'s AI-generated label when you post — a realistic clip of a child without disclosure invites reports.',
              'Keep the original photo private. A generated show clip is fun; the face behind it does not need to become public search material.',
            ],
          },
          {
            h: 'Why these clips travel so far',
            p: [
              'Baby content already over-performs on social platforms; add a spectacle format people associate with luxury fashion and the clip earns a second look. That mix — cute, absurd and oddly high-production — is the engine behind the trend, and it is why searches for an AI baby fashion show keep climbing.',
            ],
          },
        ],
      },
      brands: {
        title: `AI fashion shows by major brands, from Balenciaga to Hanifa`,
        description: `Which fashion brands have staged AI fashion shows or AI campaigns, why they do it, and straight answers to the questions everyone searches for.`,
        intro: `When a runway is generated instead of filmed, the brand saves weeks of production — and the internet does the marketing for free. From luxury houses to high-street names, AI fashion shows and AI-generated campaigns have moved from experiment to marketing plan. Here is what has actually happened, and what it means.`,
        sections: [
          {
            h: 'Why brands put AI on the runway',
            p: [
              'A physical show costs a fortune: venue, set, lighting, travel, models, stylists. A generated show costs a fraction of that and can be re-rendered for every market in every language.',
              'AI also removes creative limits. A collection can walk through a cathedral of water or down a street that does not exist — scenes no stage crew could build. And the format itself is news: a brand that releases a striking AI show gets coverage from fashion press and tech press at the same time.',
            ],
          },
          {
            h: 'The shows people search for',
            p: [
              'The first dedicated AI Fashion Week, organized by Maison Meta in New York in 2023 and covered by Vogue, is still the reference point — fully generated collections, judged like a real fashion week. Its later editions moved to Tokyo and continued online.',
              'Hanifa\'s 3D digital show for its Pink Label Congo collection in 2020 — garments walked an invisible runway on Instagram Live — is often cited as the moment digital-only fashion shows proved they could carry real emotion. Luxury houses including Balenciaga have since used AI-generated imagery in campaigns, and searches for a Gucci AI fashion show or a Balenciaga AI fashion show grew from clips and lookbooks fans generate themselves. Even high-street names have tested AI models in campaign imagery.',
            ],
          },
          {
            h: 'Why is Gucci using AI?',
            p: [
              'Short answer: speed, scale and experimentation. AI imagery lets a house visualise collections before a single garment is sewn, test campaign directions without booking a shoot, and produce market-specific content quickly. It complements rather than replaces the physical show — the clothes still have to exist for customers to buy.',
            ],
          },
          {
            h: 'How is Louis Vuitton using AI?',
            p: [
              'Louis Vuitton and other LVMH houses have talked publicly about using AI behind the scenes: demand forecasting, product recommendation, and creative exploration with AI tools. AI-generated show visuals fit the same pattern — a design and marketing instrument, used alongside traditional craft rather than instead of it.',
            ],
          },
          {
            h: 'Is Zara using AI models?',
            p: [
              'Zara\'s parent Inditex has extensively digitised its photography pipeline, and industry reporting has covered campaigns using digital and AI-assisted model imagery. The precise split between a real studio shoot and an AI-assisted one is not always disclosed — which is exactly why the question keeps trending.',
            ],
          },
          {
            h: 'What it means for creators',
            p: [
              'The same tools that let a house re-render a show for every market put a front-row seat within reach of anyone. If the brands are teaching audiences what an AI fashion show looks like, you can join the format yourself: [make your own AI fashion show video from one photo](/) and post it into the same feeds the big shows compete in.',
            ],
          },
        ],
      },
      week2026: {
        title: `AI Fashion Week 2026: what it is and how to follow it`,
        description: `What AI Fashion Week is, what the 2026 editions are expected to look like, where to watch, and how to be part of the runway moment yourself.`,
        intro: `AI Fashion Week is the fashion week for collections that do not exist in fabric: designers generate runway-ready looks with AI models and AI staging, and the strongest collections get judged and showcased like any physical week. Here is how the event works and what to watch for in 2026.`,
        sections: [
          {
            h: 'What AI Fashion Week is',
            p: [
              'The first edition was organized by Maison Meta in New York in 2023 and picked up coverage from Vogue and the fashion press: fully AI-generated collections, presented on generated runways, with a jury evaluating design quality rather than novelty. Later editions moved to Tokyo and continued to grow an online audience.',
              'The format answers a real question: if a collection only needs to be convincing on screen, what stops a solo designer in a bedroom from showing next to the established houses? So far, the answer has been nothing but taste.',
            ],
          },
          {
            h: 'What to expect from AI Fashion Week 2026',
            p: [
              'Details for each 2026 edition come from the organizers, so treat any date list with healthy caution and check the official AI Fashion Week channels before planning around it.',
              'What has stayed consistent across editions: submissions are digital collections, the shows are streamed rather than seated, and the winning designers get support to turn their generated lines into producible garments. Expect more brand partnerships this cycle — the 2023 and 2024 editions already pulled sponsors from tech and fashion alike.',
            ],
          },
          {
            h: 'How the collections are made',
            p: [
              'A designer writes detailed prompts for the garment, the model and the staging, generates hundreds of candidates, and edits down to a coherent line — the editing is where the fashion sense lives. Consistency across looks, fabric behaviour and camera language are the hard parts; anyone can generate one pretty dress, a tight collection of twenty is the actual craft.',
              'Video is the newest layer: collections that started as stills are now walked down generated catwalks with moving cameras. That is the same shift behind the consumer trend — and the reason an [AI fashion show video generator](/) can seat you in a front row from a single photo.',
            ],
          },
          {
            h: 'Where to watch',
            p: [
              'Editions have been streamed live and the shows remain watchable afterwards on the official channels; fashion press and Vogue recap the winners each season. If you only follow one thing, follow the winner announcements — the jump in quality between editions is the clearest sign of where generative fashion is heading.',
            ],
          },
          {
            h: 'Sit in the front row yourself',
            p: [
              'You do not need a generated collection to be part of the moment. [Make your own front-row AI fashion show video](/) from one photo — the same camera language, a real-looking crowd, and you in the centre seat — and post it while the trend is still climbing.',
            ],
          },
        ],
      },
    } satisfies Record<ArticleKey, ArticleContent>,
  }
}

export type Content = ReturnType<typeof en>
