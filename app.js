// KumoBar website. No dependencies, no build step, no tracking.
'use strict'

const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
const root = document.documentElement
const calm = matchMedia('(prefers-reduced-motion: reduce)')

const storage = {
  get(key) { try { return localStorage.getItem(`kumobar.${key}`) } catch { return null } },
  set(key, value) { try { localStorage.setItem(`kumobar.${key}`, value) } catch { /* Private browsing */ } },
}

/**
 * The online sale. Everything in here is public; API keys belong to the license server.
 *
 * A plan is on sale as soon as it has a hosted checkout, or a client token together with a price.
 * Until then its button explains that sales have not started.
 */
const CHECKOUT = {
  provider: 'paddle',
  /** The launch month. Switches the price, the badge and what the Personal button sells. */
  launchOfferEnabled: true,
  /** `live_…`, or `test_…` for the sandbox. */
  paddleClientToken: '',
  /** `pri_…`. Together with the token they open the checkout on this page, which can show the key right after the payment. */
  priceIds: { launch: '', personal: '', lifetime: '' },
  /** Used without token or price. Complete addresses on a host in `CHECKOUT_HOSTS`. These buyers get their key by e-mail only. */
  hostedCheckoutUrls: { launch: '', personal: '', lifetime: '' },
  /** Origin of the license server (`workers/license-issuer`), which has to allow this site. Without it, the key comes by e-mail only. */
  licenseLookupBaseUrl: '',
}
const CHECKOUT_HOSTS = ['paddle.com', 'paddle.io']
const PRICES = { launch: { ja: '¥1,800', en: '$12' }, personal: { ja: '¥2,700', en: '$18' }, lifetime: { ja: '¥7,400', en: '$49' } }

const RELEASES = 'https://github.com/TSUQREA/kumobar-releases/releases'
const LATEST_API = 'https://api.github.com/repos/TSUQREA/kumobar-releases/releases/latest'

// MARK: - Languages

/** Japanese lives in the HTML, so the page is complete without this script. */
const EN = {
  title: 'KumoBar — Own your macOS 27 menu bar.',
  description: 'A menu bar manager for macOS 27. Hide the icons you rarely use and call them up in a Liquid Glass Kumo Bar. No Screen Recording permission needed.',
  skip: 'Skip to content', navLabel: 'On this page', navOpen: 'Open menu', langLabel: 'Language',
  navDemo: 'Demo', navSearch: 'Search', navPrivacy: 'Privacy', navNative: 'How it works', navSafety: 'Safety', navPricing: 'Pricing', navFaq: 'FAQ',
  themeToLight: 'Switch to light mode', themeToDark: 'Switch to dark mode',
  ctaShort: 'Download', cta: 'Download KumoBar', releaseFallback: 'Latest version on GitHub',
  heroA: 'Own your', heroB: 'macOS 27 menu bar.',
  lede: 'Hide the icons you rarely use and call them up when you need them. KumoBar is a menu bar manager made for macOS 27.',
  copy: 'Copy', markNotarized: 'Notarized by Apple (TENPIA INC.)', markOs: 'macOS 27.0 or later', markChip: 'Apple silicon',

  mbApp: 'Writer', mbFile: 'File', mbEdit: 'Edit', mbView: 'View', mbWindow: 'Window', mbHelp: 'Help',
  statusLabel: 'Menu bar items (demo)', cloudLabel: 'Open or close the Kumo Bar', kumoLabel: 'Kumo Bar (demo)',
  demoTitle: 'Try it right here.', demoSub: 'These settings change the menu bar and the Kumo Bar above. The cloud icon works too.',
  optTidy: 'Icons', optTidyOff: 'Before', optTidyOn: 'After', optGlass: 'Glass', optTint: 'Tint',
  tint_none: 'None', tint_mist: 'Mist', tint_sky: 'Sky', tint_dawn: 'Dawn', tint_moss: 'Moss', tint_dusk: 'Dusk', tint_ink: 'Ink',
  optOverlay: 'Main menu bar decoration', optOverlayOff: 'Off', optOverlayFull: 'Full bar', optOverlaySplit: 'Split at notch',
  optPreview: 'Kumo Bar shows', optPreviewIcons: 'App icons', optPreviewLive: 'Live preview',
  demoFine: 'This is a recreation in your browser. The apps in it are made up.',

  searchTitle: 'Type a name. It opens.',
  searchBody: 'The Command Bar searches hidden items, presets and commands together. Type in English, kana or romaji, and skip letters if you like.',
  tryLabel: 'Give it a try.', keyOpen: 'Open the Command Bar (suggested shortcut)', keyMove: 'Choose a result', keyRun: 'Open or run it', keyClear: 'Clear',
  cmdLabel: 'Command Bar (demo)', cmdPlaceholder: 'Search items, presets and commands', cmdResults: 'Results', groupPresets: 'Presets',

  privacyTitle: 'No Screen Recording required.',
  privacyBody: 'KumoBar arranges your icons without recording the screen. It collects no usage data and has no accounts. Your settings stay on your Mac.',
  ledgerCaption: 'Every kind of access KumoBar can ask for', ledgerCol1: 'Access', ledgerCol2: 'Needed?', ledgerCol3: 'What it is for',
  tagNo: 'No', tagMaybe: 'Optional', tagYes: 'Required',
  l1a: 'Screen Recording', l1c: 'Off by default. Turn it on only if you want the Kumo Bar to mirror the real look of your items. Images are handled in memory only.',
  l2a: 'Full Disk Access', l2c: 'Not used.', l3a: 'Input Monitoring', l3c: 'Not used. What you type is never recorded.',
  l4a: 'Control of other apps', l4c: 'To press the item you picked once, on your behalf. Without it, KumoBar shows the item in the menu bar for a moment instead.',
  l5a: 'Network', l5c: 'Only to check for a new version. Automatic checks are off by default.',
  l6a: 'Control Center settings file', l6c: 'To show and hide icons. This one file is the only access you grant during setup.',

  nativeTitle: 'Built the macOS 27 way.', nativeBody: 'KumoBar uses no private frameworks. It works on top of what macOS 27 already provides.',
  n1t: 'Real Liquid Glass', n1b: 'The Kumo Bar is drawn with the material macOS itself provides. Tile corners are the outer radius minus the padding, so both curves always share one center.',
  app_timer: 'Timer', app_weather: 'Weather', app_clips: 'Clips', app_load: 'System Load', app_note: 'Quick Note',
  n2t: 'Hidden by macOS’s own switch', n2b: 'KumoBar flips the same per-app switch you find under “Allow in the Menu Bar” in System Settings.',
  st1: 'Normal', st2: 'Open', st3: 'Paused', st4: 'Needs a look',
  n3t: 'A cloud that tells you the state', n3b: 'KumoBar shares its open and closed state with macOS and behaves like any other menu bar item.',
  fx1: 'Work', fx2: 'Focus',
  n4t: 'A layout for every Focus', n4b: 'Pick a preset for each Focus. Your usual layout returns when it ends. Battery level, Wi-Fi, VPN, apps and time of day can switch presets too.',
  in1: 'Toggle Kumo Bar', in2: 'Toggle Command Bar', in3: 'Apply a preset', in4: 'Restore all and pause', in5: 'Resume automation',
  n5t: 'Ready for Shortcuts', n5b: 'Combine five actions in the Shortcuts app.',
  n6t: 'Control it with a URL', n6b: 'Call KumoBar from any launcher or script.',
  u1: 'Toggle the Kumo Bar', u2: 'Toggle the Command Bar', u3: 'Apply a preset', u4: 'Restore all and pause',
  copyLink1: 'Copy kumobar://toggle-bar', copyLink2: 'Copy kumobar://command-bar', copyLink3: 'Copy kumobar://preset/Focus', copyLink4: 'Copy kumobar://restore-all',

  safetyTitle: 'Designed never to lose an icon.',
  safetyBody: 'KumoBar always writes a record before it hides anything. If the app crashes halfway, the next launch can still put everything back.',
  s1t: 'Record first', s1b: 'Which app is about to be hidden, and how it was before, goes into the restoration journal.',
  s2t: 'Then hide', s2b: 'Only once the record is saved does KumoBar flip the macOS switch.',
  s3t: 'Restore from the record', s3b: 'When you quit, or when you reopen it after a crash, KumoBar restores exactly what it hid. Apps you had turned off yourself are left alone.',
  rTitle: 'Three ways to get everything back',
  r1t: 'Choose “Restore All & Pause”', r1b: 'One click brings everything back. Your layout is kept, so you can resume at any time.',
  r2t: 'Hold ⌥ while opening KumoBar', r2b: 'It starts without applying a layout and restores everything.',
  r3t: 'Turn it on in System Settings', r3b: 'Even if KumoBar will not open, you can switch icons back on under Menu Bar › Allow in the Menu Bar.',
  jTitle: 'Your settings in one JSON file', jBody: 'Export presets, triggers, appearance and shortcuts, then import them on another Mac. Permissions and machine-specific paths are left out.',

  priceTitle: 'Try it for 14 days. Buy it once.', priceBody: 'Use every feature for free, then pay once if you like it. There is no subscription.',
  trialTitle: 'Start with 14 days, every feature included', trialBody: 'No credit card, no account. Nothing is charged when the trial ends.',
  trialPreview: 'The current v0.2 is a preview. It is free to use, with no time limit and no license key.', trialCta: 'Download for free',
  badgeLaunch: 'Launch offer', p1m: 'Pay once, keep v1.x for good', wasLabel: 'Regular price', wasNote: 'For the first month after release',
  p1a: 'Every feature', p1b: 'All v1.x updates', p1c: 'Up to 3 Macs that you own', p1d: 'v1.x keeps working after v2 arrives', p1cta: 'Buy Personal',
  badgeLifetime: 'Supporter', p2m: 'Recommended for the long run', p2a: 'Every feature', p2b: 'Every future major version, v2 and beyond', p2c: 'Up to 5 Macs that you own', p2d: 'Supports the development of KumoBar', p2cta: 'Buy Lifetime',
  priceTerms: 'Both are one-time payments. Paddle shows the total including any tax before you pay.',
  dTitle: 'Buy it, paste it, done.', dCard: 'Card', dVerified: 'Verified offline',
  d1t: 'Pay with Paddle', d1b: 'Paddle sells software on behalf of developers worldwide and takes care of payment and tax.',
  d2t: 'Get your key', d2b: 'As soon as you have paid, a key that starts with “KUMOBAR-1.” appears on the page and arrives by e-mail.',
  d3t: 'Paste it into KumoBar', d3b: 'Paste the key under “ライセンス” (License) in Settings. Your Mac checks it by itself, without ever asking a server.',
  close: 'Close', soonTitle: 'Online sales are not open yet', soonCta: 'Get the free preview',
  doneTitle: 'Thank you for your purchase', doneKey: 'License key', done1: 'Copy the complete key, starting with “KUMOBAR-1.”.', done2: 'Open “ライセンス” (License) in the settings of KumoBar.', done3: 'Paste the key and press “ライセンスを有効化” (Activate).',

  faqTitle: 'Questions', qaApp: 'The app', qaBuy: 'Purchase and license', reqTitle: 'System requirements', req1: 'macOS 27.0 or later', req2: 'Any model with Apple silicon', req3k: 'Get it as', req3: 'DMG or Homebrew', req4k: 'App language', req4: 'Japanese',
  q1: 'Why is KumoBar not on the Mac App Store?', a1: 'Apps on the Mac App Store have to run in the App Sandbox. To hide icons, KumoBar reads and writes the Control Center settings file, and it presses items that belong to other apps. Both reach outside the sandbox, so KumoBar could not meet the requirements the way it works today. Instead we distribute a DMG that is signed with our Developer ID and notarized by Apple.',
  q2: 'How do updates work?', a2: 'We publish updates in a signed feed in the Sparkle format. If you turn on automatic checks in Settings, KumoBar looks once a day and tells you about a new version. v0.2 never installs anything by itself: the notice opens the download page, and you replace the app. If you installed with Homebrew, brew upgrade --cask kumobar works as well.',
  q3: 'Can I get hidden items back at any time?', a3: 'Yes. “Restore All & Pause” brings back every app that KumoBar has hidden. If KumoBar will not open, hold ⌥ while launching it, or turn the apps on in System Settings. Please restore everything before you uninstall, too.',
  q4: 'Which items can I hide?', a4: 'Items that other apps add to the menu bar. Visibility is set per app, so an app with several items hides them together. Items that belong to macOS, such as the clock and Control Center, are never hidden.',
  q5: 'Can I use it alongside another menu bar manager?', a5: 'Not at the same time. To avoid two apps fighting over the same switches, KumoBar hides nothing while a manager such as Bartender or Ice is running. Quit the other one first.',
  q6: 'Is the app available in English?', a6: 'Not yet. The interface of v0.2 is in Japanese only. The labels in the demos on this page are translated for you. Search in the Command Bar already understands English, kana and romaji.',
  q7: 'Can I try it for free?', a7: 'Yes. The final version gives you every feature for 14 days from the first launch, with no credit card and no account. Nothing is charged when the 14 days are over, and you can always bring hidden icons back. The current v0.2 is a preview, so it has no time limit at all.',
  q8: 'What is the difference between Personal and Lifetime?', a8: 'The features are the same. Personal includes all v1.x updates; Lifetime also includes v2 and every later major version. You pay once for either, with no subscription. After v2 arrives, you can keep using v1.x with Personal.',
  q9: 'On how many Macs can I use it?', a9: 'On Macs that you own yourself: up to 3 with Personal, up to 5 with Lifetime. Paste the same key on each of them. When you replace a Mac, remove the license on the old one first, then paste the key on the new one. KumoBar collects no information about your devices.',
  q10: 'How can I pay, and do I get a receipt?', a10: 'Paddle.com handles the order as the seller (Merchant of Record). You can pay by credit card, Apple Pay, PayPal and more, depending on your country and device. Paddle also calculates and pays sales tax or VAT, and sends you the receipt by e-mail.',
  q11: 'Do I need an internet connection to activate?', a11: 'No. The key carries an Ed25519 signature that KumoBar checks on your Mac. There is no activation server, so both the first activation and every later launch work offline. The key is stored in the keychain of your Mac.',

  finaleTitle: 'Make some room up there.', footLabel: 'Links', f1: 'All releases', f2: 'Checksums', f3: 'Update feed', f4: 'Privacy',
  footSite: 'This site uses no cookies and no analytics. It asks GitHub for the latest version, and connects to Paddle, which handles the payment, only when you go to checkout.',
  footLegal: '© TENPIA INC. macOS, Mac and Liquid Glass are trademarks or technology names of Apple Inc.',
}

/** Text that only this script shows. */
const TEXT = {
  ja: {
    hiddenByNotch: (lost, all) => lost ? `${all} 個のうち ${lost} 個は、ノッチに隠れて見えません。` : `${all} 個のアイコンが、時計の横まで並んでいます。`,
    tidied: all => `${all} 個を Kumo Bar に収納。雲のアイコンで開閉します。`,
    glassRegular: '背景をやわらかくぼかす、標準のガラスです。', glassClear: '背景を透かします。見やすさのため、黒を 35% 敷いています。',
    previewIcons: '画面収録はオフのまま。アプリのアイコンと名前で並べます。', previewLive: '画面収録を自分でオンにしたときだけ使えます。画像はメモリの中だけで扱います。',
    itemMenu: 'ここに、アプリ本来のメニューが開きます。',
    filters: ['すべて', '項目', 'プリセット', 'コマンド'], filterLabel: name => `絞り込み: ${name}`,
    groups: { recent: '最近使った項目', items: '項目', presets: 'プリセット', commands: 'コマンド' },
    sections: { hidden: '隠す', always: '常に隠す', shown: '表示' },
    active: '使用中', match: name => `一致: ${name}`, empty: query => `「${query}」に一致する項目はありません`,
    verbs: { item: '開く', preset: '適用', command: '実行' },
    did: { item: name => `「${name}」のメニューを開きました`, preset: name => `「${name}」に切り替えました`, command: name => `「${name}」を実行しました` },
    copied: 'コピーしました', copyFailed: 'コピーできませんでした。文字を選んでコピーしてください。',
    release: (version, size) => `${version}・${size}・DMG`,
    buyOpen: 'Paddle の購入画面が開きます', buySoon: 'オンライン販売は準備中です', checkoutFailed: '購入画面を開けませんでした。通信の状態を確認して、もう一度お試しください。',
    soonBody: plan => `準備が整うと、このボタンから ${plan} を購入できるようになります。それまでは、無料のプレビュー版ですべての機能をお使いください。`,
    purchase: {
      waiting: 'キーを発行しています。このままお待ちください。', ready: 'ライセンスキーを発行しました。同じキーをメールでもお送りします。',
      mail: 'ライセンスキーをメールでお送りします。数分たっても届かないときは、迷惑メールのフォルダも確認してください。',
      refunded: 'この購入は返金済みのため、ライセンスキーを表示できません。',
    },
  },
  en: {
    hiddenByNotch: (lost, all) => lost ? `${lost} of ${all} icons are lost behind the notch.` : `${all} icons crowd the space next to the clock.`,
    tidied: all => `${all} icons tucked into the Kumo Bar. Use the cloud to open it.`,
    glassRegular: 'The standard glass, with a soft blur.', glassClear: 'Lets the background through, with 35% black behind the icons for legibility.',
    previewIcons: 'Screen Recording stays off. Items appear as app icons and names.', previewLive: 'Works only if you turn on Screen Recording yourself. Images are handled in memory only.',
    itemMenu: 'The app’s own menu opens here.',
    filters: ['All', 'Items', 'Presets', 'Commands'], filterLabel: name => `Filter: ${name}`,
    groups: { recent: 'Recent items', items: 'Items', presets: 'Presets', commands: 'Commands' },
    sections: { hidden: 'Hidden', always: 'Always hidden', shown: 'Shown' },
    active: 'Active', match: name => `Matches ${name}`, empty: query => `Nothing matches “${query}”`,
    verbs: { item: 'Open', preset: 'Apply', command: 'Run' },
    did: { item: name => `Opened the menu of ${name}`, preset: name => `Switched to ${name}`, command: name => `Ran “${name}”` },
    copied: 'Copied', copyFailed: 'Could not copy. Please select the text and copy it.',
    release: (version, size) => `${version} · ${size} · DMG`,
    buyOpen: 'Opens the Paddle checkout', buySoon: 'Online sales are not open yet', checkoutFailed: 'Could not open the checkout. Please check your connection and try again.',
    soonBody: plan => `Once they are, this button will let you buy ${plan}. Until then, the free preview gives you every feature.`,
    purchase: {
      waiting: 'Your key is being issued. Please wait a moment.', ready: 'Here is your license key. We also send it to you by e-mail.',
      mail: 'We are sending your license key by e-mail. If it has not arrived after a few minutes, please check your spam folder too.',
      refunded: 'This purchase has been refunded, so its license key is no longer available.',
    },
  },
}

const JA = { title: document.title, description: $('meta[name=description]').content }
const attributePairs = element => element.dataset.i18nAttr.split(';').map(pair => pair.split(':'))
for (const element of $$('[data-i18n]')) JA[element.dataset.i18n] ??= element.textContent
for (const element of $$('[data-i18n-attr]')) for (const [name, key] of attributePairs(element)) JA[key] ??= element.getAttribute(name)
JA.themeToDark = 'ダークモードに切り替え'

let lang = 'ja'
const t = key => (lang === 'en' ? EN : JA)[key] ?? JA[key]
const text = () => TEXT[lang]
const onLanguage = []

function setLanguage(next, { save = true } = {}) {
  lang = next === 'en' ? 'en' : 'ja'
  root.lang = lang
  document.title = t('title')
  $('meta[name=description]').content = t('description')
  for (const element of $$('[data-i18n]')) element.textContent = t(element.dataset.i18n)
  for (const element of $$('[data-i18n-attr]')) for (const [name, key] of attributePairs(element)) element.setAttribute(name, t(key))
  for (const button of $$('[data-lang]')) button.setAttribute('aria-pressed', String(button.dataset.lang === lang))
  if (save) {
    storage.set('lang', lang)
    const url = new URL(location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', lang)
      history.replaceState(null, '', url)
    }
  }
  for (const update of onLanguage) update()
}

// MARK: - Theme

function showTheme() {
  const isLight = root.dataset.theme === 'light'
  const label = t(isLight ? 'themeToDark' : 'themeToLight')
  $('#theme').setAttribute('aria-label', label)
  $('#theme').title = label
  $('meta[name=theme-color]').content = isLight ? '#f4f6f8' : '#070c19'
}

$('#theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'
  storage.set('theme', root.dataset.theme)
  showTheme()
})
onLanguage.push(showTheme)

// MARK: - Latest release

let release = null

/** Accepts only a DMG from KumoBar's own releases, so that a changed answer can never redirect a download. */
function parseRelease(json) {
  const asset = json?.assets?.find(asset => asset.name?.endsWith('.dmg'))
  if (!asset?.browser_download_url?.startsWith(`${RELEASES}/download/`)) return null
  if (!/^v?\d+(\.\d+)+/.test(json.tag_name)) return null
  return { version: json.tag_name, url: asset.browser_download_url, size: `${(asset.size / 1e6).toFixed(1)} MB` }
}

/** Without an answer, every button keeps its link to the latest release on GitHub. */
function showRelease() {
  for (const link of $$('[data-download]')) link.href = release?.url ?? `${RELEASES}/latest`
  if (release) for (const line of $$('[data-release]')) line.textContent = text().release(release.version, release.size)
}
onLanguage.push(showRelease)

async function loadRelease() {
  // GitHub allows 60 anonymous requests per hour, so one answer serves the whole visit.
  try {
    const cached = JSON.parse(sessionStorage.getItem('kumobar.release'))
    if (cached && Date.now() - cached.time < 10 * 60_000) release = parseRelease(cached.json)
  } catch { /* Not cached */ }
  if (!release) {
    try {
      const response = await fetch(LATEST_API, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(6000) })
      if (!response.ok) return
      const { tag_name, assets } = await response.json()
      const json = { tag_name, assets: assets.map(({ name, size, browser_download_url }) => ({ name, size, browser_download_url })) }
      release = parseRelease(json)
      if (release) sessionStorage.setItem('kumobar.release', JSON.stringify({ time: Date.now(), json }))
    } catch { /* Offline, blocked or rate limited */ }
  }
  showRelease()
}

// MARK: - Copying

let toastTimer = 0
function toast(message) {
  const element = $('#toast')
  element.textContent = message
  element.classList.add('on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => element.classList.remove('on'), 2200)
}

async function copy(source) {
  try {
    await navigator.clipboard.writeText(source.textContent)
    return true
  } catch {
    // The Clipboard API is missing on plain HTTP and can be denied.
    const selection = getSelection()
    selection.selectAllChildren(source)
    let done = false
    try { done = document.execCommand('copy') } catch { /* Reported below */ }
    if (done) selection.removeAllRanges()
    return done
  }
}

for (const button of $$('[data-copy]')) {
  let timer = 0
  button.addEventListener('click', async () => {
    const done = await copy($(button.dataset.copy))
    toast(done ? text().copied : text().copyFailed)
    if (!done) return
    const icon = $('use', button)
    icon.setAttribute('href', '#i-check')
    clearTimeout(timer)
    timer = setTimeout(() => icon.setAttribute('href', '#i-copy'), 1800)
  })
}

// MARK: - Apps of the demos

const glyph = name => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'g')
  svg.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use')
  use.setAttribute('href', `#i-${name}`)
  svg.append(use)
  return svg
}
const create = (tag, { className, text: content, ...attributes } = {}, ...children) => {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (content != null) element.textContent = content
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  element.append(...children)
  return element
}

/** Invented apps. `live` is what the item shows in the menu bar besides its glyph. */
const APPS = [
  { id: 'load', ja: 'システム負荷', en: 'System Load', icon: 'load', colors: ['#8fe3b0', '#1f9a63'], live: 'bars', names: ['System Load', 'CPU', 'しすてむふか'], section: 'hidden' },
  { id: 'net', ja: 'Wi-Fi メーター', en: 'Wi-Fi Meter', icon: 'gauge', colors: ['#7fe0ec', '#1b88a8'], live: '48 Mbps', names: ['Wi-Fi Meter', 'wifi', 'わいふぁい'], section: 'hidden' },
  { id: 'cell', ja: 'バッテリーモニタ', en: 'Battery Monitor', icon: 'cell', colors: ['#c3ea7d', '#5c9d1f'], live: '82%', names: ['Battery Monitor', '電池', 'でんち'], section: 'hidden' },
  { id: 'weather', ja: '天気', en: 'Weather', icon: 'weather', colors: ['#7fd1ff', '#2f7fd8'], live: '21°', names: ['Weather', 'てんき'], section: 'hidden' },
  { id: 'timer', ja: 'タイマー', en: 'Timer', icon: 'timer', colors: ['#ffb35c', '#e8622c'], live: '18:24', names: ['Timer'], section: 'hidden' },
  { id: 'clips', ja: 'クリップ', en: 'Clips', icon: 'clip', colors: ['#b79cff', '#6a4bd0'], names: ['Clips', 'Clipboard'], section: 'hidden' },
  { id: 'words', ja: 'ことば翻訳', en: 'Word Translate', icon: 'words', colors: ['#ff9fb0', '#d8405f'], names: ['Word Translate', 'ほんやく'], section: 'hidden' },
  { id: 'sync', ja: '同期', en: 'Folder Sync', icon: 'sync', colors: ['#8ab4ff', '#3a5fd9'], names: ['Folder Sync', 'どうき'], section: 'always' },
  { id: 'music', ja: 'ミュージックミニ', en: 'Music Mini', icon: 'music', colors: ['#ff9ad5', '#c33c93'], names: ['Music Mini', 'おんがく'], section: 'hidden' },
  { id: 'note', ja: 'すぐメモ', en: 'Quick Note', icon: 'note', colors: ['#ffe07a', '#d99a14'], names: ['Quick Note'], section: 'hidden' },
  { id: 'crop', ja: '画面キャプチャ', en: 'Screen Capture', icon: 'crop', colors: ['#c7ced8', '#66727f'], names: ['Screen Capture', 'がめんきゃぷちゃ'], section: 'always' },
]

const appIcon = app => {
  const icon = create('i', { className: 'app-ic' }, glyph(app.icon))
  icon.style.setProperty('--a', app.colors[0])
  icon.style.setProperty('--b', app.colors[1])
  return icon
}

// MARK: - Interactive desktop

const screenElement = $('#screen')
const statusItems = $('#status-items')
const kumoBar = $('#kumobar')
const cloud = $('#cloud')
const inspector = $('#inspector')
const itemMenu = $('#item-menu')
const desk = { tidy: false, open: false, menuFor: null, touched: false }

const items = APPS.map(app => {
  const status = create('span', { className: 'status-form' }, glyph(app.icon))
  if (app.live === 'bars') status.replaceChildren(create('span', { className: 'bars' }, ...[.5, .8, .35, .6, .9].map(level => {
    const bar = create('u')
    bar.style.transform = `scaleY(${level})`
    return bar
  })))
  else if (app.live) status.append(create('span', { className: 'value', text: app.live }))
  const button = create('button', { className: 'item', type: 'button', 'data-app': app.id }, status, appIcon(app))
  button.addEventListener('click', () => showItemMenu(app, button))
  return button
})

/** The same buttons move between the two bars. Animating from the old position shows where every icon went. */
function arrange({ animated = true } = {}) {
  closeItemMenu()
  const before = items.map(item => item.getBoundingClientRect())
  ;(desk.tidy ? kumoBar : statusItems).append(...items)
  kumoBar.toggleAttribute('data-open', desk.open)
  cloud.setAttribute('aria-expanded', String(desk.open))
  cloud.querySelector('use').setAttribute('href', desk.open ? '#i-kumo-open' : '#i-kumo')
  if (animated && !calm.matches) {
    items.forEach((item, index) => {
      const from = before[index]
      const to = item.getBoundingClientRect()
      if (!from.width || (from.x === to.x && from.y === to.y)) return
      const x = from.x + from.width / 2 - to.x - to.width / 2
      const y = from.y + from.height / 2 - to.y - to.height / 2
      item.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], {
        duration: 560, delay: (items.length - index) * 24, easing: 'cubic-bezier(.3, 1.18, .42, 1)', fill: 'backwards',
      })
    })
  }
  showDeskNotes()
}

function showDeskNotes() {
  const words = text()
  const edge = statusItems.getBoundingClientRect().left
  const lost = desk.tidy ? 0 : items.filter(item => item.offsetLeft + statusItems.offsetParent.getBoundingClientRect().left < edge - 2).length
  $('#note-tidy').textContent = desk.tidy ? words.tidied(items.length) : words.hiddenByNotch(lost, items.length)
  const { glass, preview, tint } = screenElement.dataset
  $('#note-glass').textContent = glass === 'clear' ? words.glassClear : words.glassRegular
  $('#note-preview').textContent = preview === 'live' ? words.previewLive : words.previewIcons
  $('#tint-name').textContent = t(`tint_${tint}`)
}

function setTidy(tidy, options) {
  desk.tidy = tidy
  desk.open = tidy
  $(`[name=tidy][value=${tidy ? 'on' : 'off'}]`).checked = true
  arrange(options)
}

function showItemMenu(app, button) {
  if (desk.menuFor === app.id) return closeItemMenu()
  desk.touched = true
  desk.menuFor = app.id
  $('b', itemMenu).textContent = app[lang]
  $('p', itemMenu).textContent = text().itemMenu
  itemMenu.hidden = false
  const area = screenElement.getBoundingClientRect()
  const anchor = button.getBoundingClientRect()
  const left = Math.min(Math.max(anchor.left - area.left, 16), area.width - itemMenu.offsetWidth - 16)
  itemMenu.style.left = `${left}px`
  itemMenu.style.top = `${anchor.bottom - area.top + (desk.tidy ? 14 : 8)}px`
}

function closeItemMenu() {
  desk.menuFor = null
  itemMenu.hidden = true
}

cloud.addEventListener('click', () => {
  desk.touched = true
  if (!desk.tidy) return setTidy(true)
  desk.open = !desk.open
  arrange({ animated: false })
})

inspector.addEventListener('change', ({ target }) => {
  desk.touched = true
  if (target.name === 'tidy') return setTidy(target.value === 'on')
  screenElement.dataset[target.name] = target.value
  // A setting that only shows in the Kumo Bar opens it.
  if (['glass', 'tint', 'preview'].includes(target.name) && !desk.open) setTidy(true)
  else closeItemMenu()
  showDeskNotes()
})
document.addEventListener('pointerdown', ({ target }) => {
  if (desk.menuFor && !target.closest('.item, .item-menu')) closeItemMenu()
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && desk.menuFor) closeItemMenu()
})
let resizeFrame = 0
addEventListener('resize', () => {
  cancelAnimationFrame(resizeFrame)
  resizeFrame = requestAnimationFrame(() => {
    closeItemMenu()
    showDeskNotes()
  })
})

function nameItems() {
  items.forEach((item, index) => {
    item.setAttribute('aria-label', APPS[index][lang])
    item.title = APPS[index][lang]
  })
  closeItemMenu()
  showDeskNotes()
  tick()
}
onLanguage.push(nameItems)

let secondsLeft = 18 * 60 + 24
function tick() {
  const now = new Date()
  const date = new Intl.DateTimeFormat(lang === 'ja' ? 'ja-JP' : 'en-US', { month: 'short', day: 'numeric', weekday: 'short' }).format(now)
  const time = new Intl.DateTimeFormat(lang === 'ja' ? 'ja-JP' : 'en-US', { hour: 'numeric', minute: '2-digit' }).format(now)
  $('#clock').textContent = innerWidth > 720 ? `${date.replace(',', '')}  ${time}` : time
}

/** The sample values move only while somebody can see them. */
function animateValues() {
  secondsLeft = secondsLeft > 0 ? secondsLeft - 1 : 25 * 60
  const value = (id, content) => { $('.value', items[APPS.findIndex(app => app.id === id)]).textContent = content }
  value('timer', `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`)
  if (secondsLeft % 2) return
  value('net', `${44 + Math.floor(Math.random() * 9)} Mbps`)
  for (const bar of $$('.bars u', items[0])) bar.style.transform = `scaleY(${(.25 + Math.random() * .75).toFixed(2)})`
}

let isDeskVisible = false
new IntersectionObserver(([entry]) => { isDeskVisible = entry.isIntersecting }).observe(screenElement)
setInterval(() => {
  if (document.hidden || !isDeskVisible) return
  tick()
  if (!calm.matches) animateValues()
}, 1000)

/** The opening: a crowded menu bar tidies itself once the visitor can see it. Any interaction cancels it. */
function startDesk() {
  // Browsers may restore radio buttons after a reload.
  for (const choice of $$('input[type=radio]', inspector)) choice.checked = choice.defaultChecked
  setTidy(calm.matches, { animated: false })
  if (calm.matches) return
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    setTimeout(() => { if (!desk.touched && !desk.tidy) setTidy(true) }, 1500)
  }, { threshold: 1 })
  observer.observe(cloud)
}

// MARK: - Search

const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' })
/** Half-width kana and its voicing mark count as one character. */
const characters = source => Array.from(segmenter.segment(source), part => part.segment)

/** Lowercase, half width, hiragana. Every folded character remembers where it came from. */
function fold(source) {
  const folded = []
  let previous = ''
  characters(source).forEach((original, index) => {
    for (const unit of original.normalize('NFKC').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')) {
      const code = unit.charCodeAt(0)
      const character = code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : unit.toLowerCase()
      const isStart = !previous || /[\s\-_./:([・（]/.test(previous) || (/[a-z]/.test(previous) && /[A-Z]/.test(unit))
      folded.push({ character, index, isStart })
      previous = unit
    }
  })
  return folded
}

const SYLLABLES = (() => {
  const table = { shi: 'し', chi: 'ち', tsu: 'つ', fu: 'ふ', ji: 'じ', wa: 'わ', wo: 'を', ya: 'や', yu: 'ゆ', yo: 'よ', fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ', wi: 'うぃ', we: 'うぇ', che: 'ちぇ', she: 'しぇ', je: 'じぇ' }
  const rows = { '': 'あいうえお', k: 'かきくけこ', s: 'さしすせそ', t: 'たちつてと', n: 'なにぬねの', h: 'はひふへほ', m: 'まみむめも', r: 'らりるれろ', g: 'がぎぐげご', z: 'ざじずぜぞ', d: 'だぢづでど', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ' }
  for (const [prefix, kana] of Object.entries(rows)) [...'aiueo'].forEach((vowel, index) => { table[prefix + vowel] ??= kana[index] })
  const palatal = { ky: 'き', gy: 'ぎ', sh: 'し', sy: 'し', ch: 'ち', ty: 'ち', ny: 'に', hy: 'ひ', by: 'び', py: 'ぴ', my: 'み', ry: 'り', j: 'じ', zy: 'じ' }
  for (const [prefix, kana] of Object.entries(palatal)) [...'auo'].forEach((vowel, index) => { table[prefix + vowel] ??= kana + 'ゃゅょ'[index] })
  return table
})()

/** Only complete transliterations count, so that English words keep their direct match. */
function kanaFromRomaji(word) {
  if (!/^[a-z']{2,}$/.test(word)) return null
  let result = ''
  for (let i = 0; i < word.length;) {
    const [character, next] = [word[i], word[i + 1]]
    if (character === 'n' && (!next || !'aiueoy'.includes(next))) {
      result += 'ん'
      i += next === "'" || (next === 'n' && i + 2 === word.length) ? 2 : 1
    } else if (!'aiueo'.includes(character) && (next === character || (character === 't' && next === 'c'))) {
      result += 'っ'
      i += 1
    } else {
      const length = [3, 2, 1].find(size => i + size <= word.length && SYLLABLES[word.slice(i, i + size)])
      if (!length) return null
      result += SYLLABLES[word.slice(i, i + length)]
      i += length
    }
  }
  return result
}

/** Exact, then prefix, then substring, then scattered characters. Gaps and late starts cost points. */
function align(needle, field) {
  const line = field.map(entry => entry.character).join('')
  const at = line.indexOf(needle)
  if (at >= 0) {
    const bonus = line.length === needle.length ? 2000 : at === 0 ? 1200 : field[at].isStart ? 800 : 600
    return { score: bonus + 40 * needle.length - Math.min(at * 2, 20) - Math.min(line.length - needle.length, 40), positions: [...needle].map((_, i) => field[at + i].index) }
  }
  const positions = []
  let [cursor, score] = [0, 0]
  for (const character of needle) {
    const found = line.indexOf(character, cursor)
    if (found < 0) return null
    score += 16 + (field[found].isStart ? 32 : 0) - Math.min((found - cursor) * 4, 32)
    positions.push(field[found].index)
    cursor = found + 1
  }
  return { score, positions }
}

function search(query, entries) {
  const words = fold(query).map(entry => entry.character).join('').trim().split(/\s+/).filter(Boolean)
  const results = []
  for (const entry of entries) {
    const fields = [entry.title, ...entry.names].map(name => ({ name, folded: fold(name) }))
    let score = 0
    let match = { entry, positions: [], alternate: null }
    for (const word of words) {
      let best = null
      for (const [needle, weight] of [[word, 1], [kanaFromRomaji(word), .85]]) {
        if (!needle) continue
        fields.forEach(({ name, folded }, index) => {
          const hit = align(needle, folded)
          const value = hit && hit.score * weight * (index ? .8 : 1)
          if (hit && value > (best?.value ?? 0)) best = { value, positions: index ? [] : hit.positions, alternate: index ? name : null }
        })
      }
      if (!best) { match = null; break }
      score += best.value
      match.positions.push(...best.positions)
      match.alternate ??= best.alternate
    }
    if (match) results.push({ ...match, score })
  }
  return results.sort((a, b) => b.score - a.score)
}

// MARK: - Command Bar

const PRESETS = [
  { id: 'standard', ja: '標準', en: 'Default', names: ['Default', 'ひょうじゅん'] },
  { id: 'notch', ja: 'ノッチ最適化', en: 'Notch Compact', names: ['Notch Compact'] },
  { id: 'sharing', ja: '画面共有', en: 'Screen Sharing', names: ['Screen Sharing', 'がめんきょうゆう'] },
  { id: 'focus', ja: '集中', en: 'Focus', names: ['Focus', 'しゅうちゅう'] },
]
const COMMANDS = [
  { id: 'restore', ja: 'すべて元に戻して一時停止', en: 'Restore All & Pause', icon: 'undo', names: ['Restore All & Pause', 'もどす', '戻す'] },
  { id: 'hide', ja: 'すべて隠す（集中）', en: 'Hide All (Focus)', icon: 'moon', names: ['Focus', 'Hide All', 'かくす'] },
  { id: 'pause', ja: 'トリガーを一時停止', en: 'Pause Triggers', icon: 'pause', names: ['Pause Triggers'] },
  { id: 'layout', ja: 'レイアウトを編集', en: 'Edit Layout', icon: 'layout', names: ['Edit Layout'] },
  { id: 'settings', ja: '設定', en: 'Settings', icon: 'kumo', names: ['Settings', 'Preferences', 'せってい'] },
  { id: 'access', ja: 'アクセスの状態を確認', en: 'Check Access', icon: 'hand', names: ['Privacy', 'Permissions'] },
]
const SECTION_ICONS = { hidden: 'eye-off', always: 'moon', shown: 'eye' }

const input = $('#cmd-input')
const list = $('#cmd-list')
const command = { filter: 0, preset: 'standard', rows: [], selected: 0 }

const entriesOf = (source, kind) => source.map(item => ({ ...item, kind, title: item[lang] }))

function commandGroups() {
  const words = text().groups
  const query = input.value.trim()
  const kinds = [
    { kind: 'item', title: words.items, entries: entriesOf(APPS, 'item') },
    { kind: 'preset', title: words.presets, entries: entriesOf(PRESETS, 'preset') },
    { kind: 'command', title: words.commands, entries: entriesOf(COMMANDS, 'command') },
  ].filter((_, index) => command.filter === 0 || command.filter === index + 1)
  const plain = entries => entries.map(entry => ({ entry, positions: [], alternate: null }))
  if (query) return kinds.map(group => ({ ...group, rows: search(query, group.entries) })).filter(group => group.rows.length)
  if (command.filter) return kinds.map(group => ({ ...group, rows: plain(group.entries) }))
  return [
    { title: words.recent, rows: plain(['weather', 'timer', 'clips'].map(id => kinds[0].entries.find(entry => entry.id === id))) },
    { title: words.commands, rows: plain(kinds[2].entries.slice(0, 3)) },
  ]
}

function rowElement({ entry, positions, alternate }, index) {
  const words = text()
  const title = create('span')
  characters(entry.title).forEach((character, position) => {
    const isMatch = positions.includes(position)
    const last = title.lastChild
    if (isMatch && last?.nodeName === 'MARK') last.textContent += character
    else title.append(isMatch ? create('mark', { text: character }) : character)
  })
  const isActive = entry.kind === 'preset' && entry.id === command.preset
  const detail = isActive ? words.active : alternate ? words.match(alternate) : null
  const icon = entry.kind === 'item' ? appIcon(entry) : glyph(entry.kind === 'preset' ? (isActive ? 'dot-on' : 'dot') : entry.icon)
  const row = create('div', { className: 'cmd-row', id: `cmd-row-${index}`, role: 'option', 'aria-selected': 'false' }, icon, create('div', {}, title, ...(detail ? [create('small', { text: detail })] : [])))
  if (entry.kind === 'item') row.append(create('em', {}, glyph(SECTION_ICONS[entry.section]), words.sections[entry.section]))
  if (entry.kind === 'preset') row.append(create('em', { text: `⌘${PRESETS.findIndex(preset => preset.id === entry.id) + 1}` }))
  row.addEventListener('pointermove', () => { if (command.selected !== index) select(index, { scroll: false }) })
  row.addEventListener('click', () => { select(index, { scroll: false }); run() })
  return row
}

function renderCommandBar() {
  const words = text()
  const groups = commandGroups()
  command.rows = []
  list.replaceChildren(...groups.map(group => {
    const element = create('div', { role: 'group', 'aria-label': group.title }, create('div', { className: 'cmd-head', text: group.title, 'aria-hidden': 'true' }))
    for (const match of group.rows) {
      const row = rowElement(match, command.rows.length)
      command.rows.push({ entry: match.entry, element: row })
      element.append(row)
    }
    return element
  }))
  if (!command.rows.length) list.append(create('p', { className: 'cmd-empty', text: words.empty(input.value.trim()) }))
  $('#cmd-filter').textContent = words.filters[command.filter]
  $('#cmd-filter').setAttribute('aria-label', words.filterLabel(words.filters[command.filter]))
  $('#cmd-presets').replaceChildren(...PRESETS.map(preset => {
    const button = create('button', { type: 'button', text: preset[lang], 'aria-pressed': String(preset.id === command.preset) })
    button.addEventListener('click', () => applyPreset(preset))
    return button
  }))
  list.scrollTop = 0
  select(0)
}

function select(index, { scroll = true } = {}) {
  command.rows[command.selected]?.element.setAttribute('aria-selected', 'false')
  command.selected = Math.min(Math.max(index, 0), Math.max(command.rows.length - 1, 0))
  const row = command.rows[command.selected]
  $('#cmd-action').textContent = text().verbs[row?.entry.kind ?? 'item']
  if (!row) return input.removeAttribute('aria-activedescendant')
  row.element.setAttribute('aria-selected', 'true')
  input.setAttribute('aria-activedescendant', row.element.id)
  if (!scroll) return
  // `scrollIntoView` would also scroll the page.
  const header = command.selected === 0 ? 40 : 4
  const top = row.element.offsetTop - list.offsetTop
  if (top - header < list.scrollTop) list.scrollTop = top - header
  else if (top + 52 > list.scrollTop + list.clientHeight) list.scrollTop = top + 52 - list.clientHeight
}

function applyPreset(preset) {
  const focused = document.activeElement?.closest?.('#cmd-presets') != null
  command.preset = preset.id
  renderCommandBar()
  if (focused) $('[aria-pressed="true"]', $('#cmd-presets')).focus()
  $('#cmd-status').textContent = text().did.preset(preset[lang])
}

function run() {
  const entry = command.rows[command.selected]?.entry
  if (!entry) return
  if (entry.kind === 'preset') return applyPreset(entry)
  $('#cmd-status').textContent = text().did[entry.kind](entry.title)
}

function setQuery(query) {
  input.value = query
  $('#cmd-status').textContent = ''
  renderCommandBar()
}

input.addEventListener('input', () => setQuery(input.value))
input.addEventListener('keydown', event => {
  // While an input method is composing, these keys belong to it.
  if (event.isComposing || event.keyCode === 229) return
  const actions = { ArrowDown: () => select(command.selected + 1), ArrowUp: () => select(command.selected - 1), Enter: run, Escape: () => setQuery('') }
  if (!actions[event.key] || (event.key === 'Escape' && !input.value)) return
  event.preventDefault()
  actions[event.key]()
})
$('#cmd-filter').addEventListener('click', () => {
  command.filter = (command.filter + 1) % text().filters.length
  renderCommandBar()
})
for (const chip of $$('[data-query]')) chip.addEventListener('click', () => {
  setQuery(chip.dataset.query)
  // Focusing on a touch device would cover the results with the keyboard.
  if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true })
})
onLanguage.push(() => { $('#cmd-status').textContent = ''; renderCommandBar() })

// MARK: - Purchase

/** What the button of a plan sells at the moment. */
const offerOf = plan => plan === 'personal' && CHECKOUT.launchOfferEnabled ? 'launch' : plan

/** Only HTTPS, and only on the given hosts if there are any. A mistyped address then counts as missing. */
function secureUrl(address, hosts) {
  let url
  try { url = new URL(address) } catch { return null }
  if (url.protocol !== 'https:' || url.username || url.password) return null
  return !hosts || hosts.some(host => url.hostname === host || url.hostname.endsWith(`.${host}`)) ? url : null
}

const hasPaddleToken = () => /^(live|test)_[a-zA-Z0-9]{27}$/.test(CHECKOUT.paddleClientToken)

/** How to buy a plan, or `null` while it is not on sale. Addresses come from `CHECKOUT` only, never from the page address. */
function checkoutOf(plan) {
  if (CHECKOUT.provider !== 'paddle') return null
  const offer = offerOf(plan)
  const priceId = CHECKOUT.priceIds[offer]
  if (hasPaddleToken() && /^pri_[a-z0-9]{26}$/.test(priceId)) return { priceId }
  const url = secureUrl(CHECKOUT.hostedCheckoutUrls[offer], CHECKOUT_HOSTS)
  return url && { url }
}

let soonPlan = 'personal'

function showPlans() {
  const other = lang === 'ja' ? 'en' : 'ja'
  for (const element of $$('[data-launch]')) element.hidden = !CHECKOUT.launchOfferEnabled
  for (const element of $$('[data-price]')) element.textContent = PRICES[offerOf(element.dataset.price)][lang]
  for (const element of $$('[data-price-alt]')) element.textContent = PRICES[offerOf(element.dataset.priceAlt)][other]
  $('[data-price-regular]').textContent = `${PRICES.personal[lang]} / ${PRICES.personal[other]}`
  for (const note of $$('[data-buy-note]')) note.textContent = checkoutOf(note.dataset.buyNote) ? text().buyOpen : text().buySoon
  $('#soon-body').textContent = text().soonBody(soonPlan === 'lifetime' ? 'Lifetime' : 'Personal')
}
onLanguage.push(showPlans)

let paddle = null
/** Loads Paddle.js on the way to a checkout, so that nobody who only reads the page contacts Paddle. */
function loadPaddle() {
  paddle ??= new Promise((resolve, reject) => {
    const script = create('script', { src: 'https://cdn.paddle.com/paddle/v2/paddle.js' })
    script.addEventListener('load', () => {
      if (CHECKOUT.paddleClientToken.startsWith('test_')) Paddle.Environment.set('sandbox')
      Paddle.Initialize({
        token: CHECKOUT.paddleClientToken,
        eventCallback({ name, data }) {
          if (name !== 'checkout.completed') return
          Paddle.Checkout.close()
          showPurchase(data?.transaction_id)
        },
      })
      resolve(Paddle)
    })
    script.addEventListener('error', () => {
      script.remove()
      paddle = null
      reject(new Error('Paddle.js did not load'))
    })
    document.head.append(script)
  })
  return paddle
}

async function buy(plan) {
  const checkout = checkoutOf(plan)
  if (!checkout) {
    soonPlan = plan
    showPlans()
    return $('#soon').showModal()
  }
  if (checkout.url) {
    checkout.url.searchParams.set('locale', lang)
    checkout.url.searchParams.set('theme', root.dataset.theme)
    return location.assign(checkout.url)
  }
  try {
    const [{ Checkout }, { token, customData }] = await Promise.all([loadPaddle(), createClaim()])
    claimToken = token
    Checkout.open({ items: [{ priceId: checkout.priceId, quantity: 1 }], customData, settings: { displayMode: 'overlay', theme: root.dataset.theme, locale: lang } })
  } catch { toast(text().checkoutFailed) }
}
for (const button of $$('[data-buy]')) button.addEventListener('click', () => buy(button.dataset.buy))

for (const sheet of $$('.sheet')) sheet.addEventListener('click', ({ target }) => {
  // A click on the backdrop reaches the dialog itself. Its padding belongs to the inner elements.
  if (target === sheet || target.closest('[data-close]')) sheet.close()
})

// MARK: - License key after the purchase

let purchaseState = 'mail'
function showPurchaseState(state = purchaseState) {
  purchaseState = state
  $('#purchase-status').textContent = text().purchase[state]
  $('#purchase-key').hidden = state !== 'ready'
}
onLanguage.push(() => showPurchaseState())

const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')

/** Proves to the license server that this page opened the checkout. Kept in memory only, as it gives access to the key. */
let claimToken = ''
/** The server learns the hash through Paddle, and the token itself with the question for the key. */
async function createClaim() {
  if (!secureUrl(CHECKOUT.licenseLookupBaseUrl)) return { token: '' }
  const token = hex(crypto.getRandomValues(new Uint8Array(32)))
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return { token, customData: { license_token_sha256: hex(new Uint8Array(hash)) } }
}

/** The server answers 403 until Paddle has reported the payment, and also if it never will. So this gives up after about a minute. */
async function lookUpKey(transaction, token, isWanted) {
  const address = new URL('/api/license', CHECKOUT.licenseLookupBaseUrl)
  address.search = new URLSearchParams({ transaction_id: transaction, token })
  for (let attempt = 0; attempt < 20 && isWanted(); attempt++) {
    if (attempt) await new Promise(resolve => setTimeout(resolve, 3000))
    if (!isWanted()) break
    try {
      const response = await fetch(address, { cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000) })
      if (response.status === 200) {
        const { key, plan } = await response.json()
        const valid = ['launch', 'personal', 'lifetime'].includes(plan) && typeof key === 'string' &&
          key.length <= 8192 && /^KUMOBAR-1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{86}$/.test(key)
        return valid ? { state: 'ready', key } : { state: 'mail' }
      }
      if (response.status === 410) return { state: 'refunded' }
      if (response.status !== 403) break
    } catch { /* Offline for a moment, or the answer took too long */ }
  }
  return { state: 'mail' }
}

// Closing or replacing the dialog retires its lookup, including any outstanding fetch.
let purchaseRevision = 0
$('#purchase').addEventListener('close', () => {
  purchaseRevision++
  $('#license-key').textContent = ''
})

async function showPurchase(transaction) {
  const sheet = $('#purchase')
  const revision = ++purchaseRevision
  const isWanted = () => sheet.open && revision === purchaseRevision
  const token = claimToken
  claimToken = ''
  $('#license-key').textContent = ''
  const canLookUp = token && /^txn_[a-z0-9]{26}$/.test(transaction)
  showPurchaseState(canLookUp ? 'waiting' : 'mail')
  if (!sheet.open) sheet.showModal()
  if (!canLookUp) return
  const { state, key = '' } = await lookUpKey(transaction, token, isWanted)
  if (!isWanted()) return
  $('#license-key').textContent = key
  showPurchaseState(state)
}

/** A hosted checkout returns to `?paddle_txn=…`, where only the e-mail has the key. `_ptxn` is a payment link, which Paddle.js opens by itself. */
function resumePurchase() {
  const url = new URL(location.href)
  if (url.searchParams.has('paddle_txn')) {
    url.searchParams.delete('paddle_txn')
    history.replaceState(null, '', url)
    showPurchase()
  } else if (url.searchParams.has('_ptxn') && hasPaddleToken()) {
    loadPaddle().catch(() => toast(text().checkoutFailed))
  }
}

// MARK: - Start

for (const button of $$('[data-lang]')) button.addEventListener('click', () => setLanguage(button.dataset.lang))
$('#site-menu').addEventListener('click', ({ target }) => {
  if (target.closest('a') && $('#site-menu').matches(':popover-open')) $('#site-menu').hidePopover()
})

statusItems.append(...items)
const requested = new URLSearchParams(location.search).get('lang')
setLanguage(requested ?? storage.get('lang') ?? 'ja', { save: requested === 'ja' || requested === 'en' })
root.classList.remove('translating')
startDesk()
loadRelease()
resumePurchase()
