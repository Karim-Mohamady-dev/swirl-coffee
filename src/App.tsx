import { useEffect, useMemo, useState } from 'react'
import {
  ArrowClockwise,
  ArrowRight,
  Check,
  Coffee,
  Drop,
  Flame,
  List,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  X,
} from '@phosphor-icons/react'
import { detectLang, getByPath, useDict, type Lang } from './i18n'

type FlavorId = 'espresso' | 'caramel' | 'mocha' | 'vanilla' | 'hazelnut'
const FLAVORS: FlavorId[] = ['espresso', 'caramel', 'mocha', 'vanilla', 'hazelnut']

const FLAVOR_THEME: Record<FlavorId, { accent: string; contrast: string; liquid: string; tint: string; soft: string }> = {
  espresso: { accent: '#2b1d16', contrast: '#f7efe3', liquid: '#1a0f0a', tint: '#f3e7d3', soft: '#e7d3b8' },
  caramel: { accent: '#b45309', contrast: '#fff7ed', liquid: '#9a5a1d', tint: '#fbeed3', soft: '#f3d9a8' },
  mocha: { accent: '#6b4226', contrast: '#fdf6ec', liquid: '#4a2c1a', tint: '#f0e2d2', soft: '#e0c9ae' },
  vanilla: { accent: '#8c6d2f', contrast: '#fffaf0', liquid: '#d9b96a', tint: '#fbf3dd', soft: '#efe0b4' },
  hazelnut: { accent: '#7c4a21', contrast: '#fdf3e3', liquid: '#6b4423', tint: '#f2e4cf', soft: '#e3cba4' },
}

type Drink = { id: string; price: number; flavor: FlavorId; iced?: boolean }
const DRINKS: Drink[] = [
  { id: 'espresso', price: 3.5, flavor: 'espresso' },
  { id: 'americano', price: 4, flavor: 'espresso' },
  { id: 'latte', price: 5, flavor: 'vanilla' },
  { id: 'cappuccino', price: 5, flavor: 'hazelnut' },
  { id: 'mocha', price: 5.5, flavor: 'mocha' },
  { id: 'coldBrew', price: 5.5, flavor: 'caramel', iced: true },
  { id: 'caramelMacchiato', price: 6, flavor: 'caramel' },
  { id: 'flatWhite', price: 5, flavor: 'hazelnut' },
]

type Bean = { id: string; price: number; roast: 'roastLight' | 'roastMedium' | 'roastDark' }
const BEANS: Bean[] = [
  { id: 'ethiopia', price: 16, roast: 'roastLight' },
  { id: 'colombia', price: 15, roast: 'roastMedium' },
  { id: 'brazil', price: 14, roast: 'roastDark' },
  { id: 'houseBlend', price: 18, roast: 'roastMedium' },
]

type CartItem = { id: string; kind: 'drink' | 'bean'; qty: number }

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem('swirl-cart')
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.id === 'string' && typeof i.qty === 'number') : []
  } catch {
    return []
  }
}
function loadFlavor(): FlavorId {
  try {
    const saved = localStorage.getItem('swirl-flavor')
    if (saved && (FLAVORS as string[]).includes(saved)) return saved as FlavorId
  } catch {
    // ignore
  }
  return 'espresso'
}

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t, dict } = useDict(lang)
  const [flavor, setFlavor] = useState<FlavorId>(() => loadFlavor())
  const [cart, setCart] = useState<CartItem[]>(() => loadCart())
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [checkoutState, setCheckoutState] = useState<'idle' | 'done'>('idle')
  const [orderNo, setOrderNo] = useState('')
  const [justAdded, setJustAdded] = useState<string>('')
  const [newsEmail, setNewsEmail] = useState('')
  const [newsMsg, setNewsMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [contact, setContact] = useState({ name: '', email: '', message: '' })
  const [contactMsg, setContactMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const theme = FLAVOR_THEME[flavor]
  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('swirl-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])
  useEffect(() => {
    try {
      localStorage.setItem('swirl-flavor', flavor)
    } catch {
      // ignore
    }
  }, [flavor])
  useEffect(() => {
    try {
      localStorage.setItem('swirl-cart', JSON.stringify(cart))
    } catch {
      // ignore
    }
  }, [cart])

  const nameOf = (kind: 'drink' | 'bean', id: string) => {
    const v = getByPath(dict, kind === 'drink' ? `drinks.${id}.name` : `beanItems.${id}.name`)
    return typeof v === 'string' ? v : id
  }
  const descOf = (kind: 'drink' | 'bean', id: string) => {
    const v = getByPath(dict, kind === 'drink' ? `drinks.${id}.desc` : `beanItems.${id}.desc`)
    return typeof v === 'string' ? v : ''
  }
  const priceOf = (item: CartItem) => {
    if (item.kind === 'drink') return DRINKS.find((d) => d.id === item.id)?.price ?? 0
    return BEANS.find((b) => b.id === item.id)?.price ?? 0
  }
  const subtotal = cart.reduce((s, i) => s + priceOf(i) * i.qty, 0)

  const addToCart = (id: string, kind: 'drink' | 'bean') => {
    setCart((prev) => {
      const found = prev.find((i) => i.id === id && i.kind === kind)
      if (found) return prev.map((i) => (i.id === id && i.kind === kind ? { ...i, qty: i.qty + 1 } : i))
      return [...prev, { id, kind, qty: 1 }]
    })
    setJustAdded(`${kind}:${id}`)
    window.setTimeout(() => setJustAdded(''), 1400)
  }
  const setQty = (id: string, kind: 'drink' | 'bean', qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((i) => !(i.id === id && i.kind === kind))
        : prev.map((i) => (i.id === id && i.kind === kind ? { ...i, qty } : i)),
    )
  }

  const stir = () => {
    const idx = FLAVORS.indexOf(flavor)
    setFlavor(FLAVORS[(idx + 1) % FLAVORS.length])
  }

  const checkout = () => {
    setOrderNo(`SW-${String(Date.now()).slice(-6)}`)
    setCheckoutState('done')
    setCart([])
  }

  const subscribe = () => {
    if (!isValidEmail(newsEmail)) {
      setNewsMsg({ ok: false, text: t('footer.invalidEmail') })
      return
    }
    setNewsMsg({ ok: true, text: t('footer.subscribed') })
    setNewsEmail('')
  }

  const sendContact = () => {
    if (!isValidEmail(contact.email)) {
      setContactMsg({ ok: false, text: t('contact.invalidEmail') })
      return
    }
    setContactMsg({ ok: true, text: t('contact.sent') })
    setContact({ name: '', email: '', message: '' })
  }

  const navLinks: { href: string; label: string }[] = [
    { href: '#drinks', label: t('nav.drinks') },
    { href: '#beans', label: t('nav.beans') },
    { href: '#story', label: t('nav.story') },
    { href: '#shop', label: t('nav.shop') },
    { href: '#contact', label: t('nav.contact') },
  ]

  return (
    <div
      className="theme-shift min-h-screen"
      style={{ backgroundColor: theme.tint, color: '#1c110a', ['--accent' as string]: theme.accent, ['--liquid' as string]: theme.liquid } as React.CSSProperties}
    >
      {/* Top nav */}
      <header className="sticky top-0 z-40 border-b border-black/10 bg-[#f7efe3]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full text-[#f7efe3]" style={{ backgroundColor: theme.accent }}>
              <Coffee size={20} weight="fill" />
            </span>
            <span className="font-display text-2xl font-black tracking-wide">SWIRL</span>
            <span className="hidden rounded-full border border-black/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest sm:inline">
              {t('common.demo')}
            </span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex" aria-label="Main">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="hover:opacity-60">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="rounded-full border border-black/20 px-3 py-1.5 text-sm font-bold hover:bg-black/5"
            >
              {t('common.language')}
            </button>
            <button
              type="button"
              onClick={() => {
                setCheckoutState('idle')
                setCartOpen(true)
              }}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-black/20 hover:bg-black/5"
              aria-label={t('nav.bag')}
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -end-1 grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundColor: theme.accent }}
                >
                  {cartCount}
                </span>
              )}
            </button>
            <a
              href="#drinks"
              className="hidden rounded-full px-4 py-2 text-sm font-bold text-white sm:inline-block"
              style={{ backgroundColor: '#1c110a' }}
            >
              {t('nav.order')}
            </a>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full border border-black/20 md:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menu"
            >
              {menuOpen ? <X size={20} /> : <List size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-black/10 px-4 py-3 md:hidden" aria-label="Mobile">
            <div className="flex flex-col gap-1 text-sm font-semibold">
              {navLinks.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-2 py-2 hover:bg-black/5">
                  {l.label}
                </a>
              ))}
              <a href="#drinks" onClick={() => setMenuOpen(false)} className="mt-1 rounded-full bg-[#1c110a] px-4 py-2 text-center font-bold text-white">
                {t('nav.order')}
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* Hero */}
      <main id="top">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <span
              className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold tracking-widest text-white"
              style={{ backgroundColor: theme.accent }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white" />• {t('flavors.' + flavor).toUpperCase()}
            </span>
            <h1 className="font-display mt-5 text-6xl leading-[0.95] font-black sm:text-7xl">
              {t('hero.titleA')}
              <br />
              {t('hero.titleB')}
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-black/70">{t('hero.sub')}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={stir}
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold text-white shadow-lg transition-transform hover:scale-[1.03] active:scale-95"
                style={{ backgroundColor: theme.accent }}
              >
                <ArrowClockwise size={20} weight="bold" />
                {t('hero.stir')}
              </button>
              <a
                href="#drinks"
                className="inline-flex items-center gap-2 rounded-full border-2 px-6 py-3 font-bold"
                style={{ borderColor: theme.accent, color: theme.accent }}
              >
                {t('hero.scroll')}
                <ArrowRight size={18} weight="bold" />
              </a>
            </div>
            <p className="mt-3 max-w-md text-sm text-black/60">{t('hero.stirHint')}</p>

            {/* Flavor dots / pagination */}
            <div className="mt-8">
              <p className="text-xs font-bold uppercase tracking-widest text-black/50">
                {t('hero.currentFlavor')}: {t('flavors.' + flavor)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Flavors">
                {FLAVORS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFlavor(f)}
                    aria-pressed={f === flavor}
                    className={`flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-sm font-bold transition-all ${
                      f === flavor ? 'scale-105' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ borderColor: f === flavor ? FLAVOR_THEME[f].accent : 'rgba(0,0,0,0.15)', backgroundColor: f === flavor ? FLAVOR_THEME[f].soft : 'transparent' }}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ backgroundColor: FLAVOR_THEME[f].liquid }} />
                    {t('flavors.' + f)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Espresso cup visual */}
          <div className="relative mx-auto flex w-full max-w-md items-center justify-center" aria-label={t('hero.cupLabel')}>
            <div
              className="swirl-spin absolute h-72 w-72 rounded-full border-2 border-dashed opacity-40 sm:h-96 sm:w-96"
              style={{ borderColor: theme.accent }}
            />
            <div className="absolute h-56 w-56 rounded-full opacity-30 blur-2xl sm:h-72 sm:w-72" style={{ backgroundColor: theme.accent }} />
            <div className="cup-bob relative">
              <svg viewBox="0 0 320 260" className="relative h-64 w-80 sm:h-80 sm:w-96" role="img" aria-label={t('hero.cupLabel')}>
                {/* steam */}
                <path className="steam" d="M140 78 C130 60, 152 48, 142 30" fill="none" stroke={theme.accent} strokeWidth="5" strokeLinecap="round" opacity="0.7" />
                <path className="steam steam-2" d="M162 78 C152 58, 174 46, 164 26" fill="none" stroke={theme.accent} strokeWidth="5" strokeLinecap="round" opacity="0.7" />
                <path className="steam steam-3" d="M184 78 C174 60, 196 48, 186 30" fill="none" stroke={theme.accent} strokeWidth="5" strokeLinecap="round" opacity="0.7" />
                {/* handle */}
                <path d="M228 118 C262 118, 262 168, 226 168" fill="none" stroke="#1c110a" strokeWidth="14" strokeLinecap="round" />
                {/* cup body */}
                <path d="M84 96 L236 96 L222 196 C220 212, 206 220, 160 220 C114 220, 100 212, 98 196 Z" fill="#1c110a" />
                {/* liquid */}
                <ellipse cx="160" cy="98" rx="74" ry="12" fill="var(--liquid)" />
                {/* swirl on the liquid */}
                <path d="M128 98 C140 90, 152 106, 162 98 C172 90, 184 104, 194 98" fill="none" stroke="#f7efe3" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
                {/* saucer */}
                <ellipse cx="160" cy="232" rx="104" ry="12" fill="#1c110a" opacity="0.9" />
                {/* beans */}
                <ellipse cx="252" cy="228" rx="16" ry="11" fill={theme.liquid} transform="rotate(-20 252 228)" />
                <ellipse cx="72" cy="234" rx="13" ry="9" fill={theme.liquid} transform="rotate(15 72 234)" />
              </svg>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#1c110a] px-4 py-1.5 text-xs font-bold tracking-widest text-[#f7efe3]">
                • {t('flavors.' + flavor).toUpperCase()}
              </div>
            </div>
          </div>
        </section>

        {/* Drinks menu */}
        <section id="drinks" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-4xl font-black">{t('menu.title')}</h2>
              <p className="mt-2 max-w-xl text-black/65">{t('menu.sub')}</p>
            </div>
            <span className="rounded-full border border-black/20 px-3 py-1 text-xs font-bold uppercase tracking-widest">{t('common.demo')}</span>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DRINKS.map((d) => {
              const matches = d.flavor === flavor
              const added = justAdded === `drink:${d.id}`
              return (
                <article
                  key={d.id}
                  className="flex flex-col rounded-3xl border-2 bg-white/70 p-5 shadow-sm"
                  style={{ borderColor: matches ? theme.accent : 'rgba(0,0,0,0.08)' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl text-white" style={{ backgroundColor: matches ? theme.accent : '#1c110a' }}>
                      <Coffee size={22} weight="fill" />
                    </span>
                    <span className="text-lg font-black">${d.price.toFixed(2)}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold">{nameOf('drink', d.id)}</h3>
                  <p className="mt-1 flex-1 text-sm leading-relaxed text-black/60">{descOf('drink', d.id)}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/5 px-2 py-0.5 text-xs font-bold">
                      {d.iced ? <Drop size={12} /> : <Flame size={12} />}
                      {d.iced ? t('menu.iced') : t('menu.hot')}
                    </span>
                    {matches && (
                      <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ backgroundColor: theme.accent }}>
                        <Star size={12} weight="fill" />
                        {t('menu.match')}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(d.id, 'drink')}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold text-white transition-transform hover:scale-[1.02] active:scale-95"
                    style={{ backgroundColor: added ? '#15803d' : '#1c110a' }}
                  >
                    {added ? <Check size={16} weight="bold" /> : <Plus size={16} weight="bold" />}
                    {t('menu.add')}
                  </button>
                </article>
              )
            })}
          </div>
          <p className="mt-4 text-sm text-black/50">{t('menu.demoNote')}</p>
        </section>

        {/* Beans */}
        <section id="beans" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6">
          <h2 className="font-display text-4xl font-black">{t('beans.title')}</h2>
          <p className="mt-2 max-w-xl text-black/65">{t('beans.sub')}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BEANS.map((b) => {
              const added = justAdded === `bean:${b.id}`
              return (
                <article key={b.id} className="flex flex-col rounded-3xl border border-black/10 bg-white/70 p-5 shadow-sm">
                  <div
                    className="flex h-28 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: theme.soft }}
                  >
                    <Coffee size={52} weight="fill" style={{ color: theme.accent }} />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold">{nameOf('bean', b.id)}</h3>
                  <p className="mt-1 flex-1 text-sm leading-relaxed text-black/60">{descOf('bean', b.id)}</p>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="rounded-full bg-black/5 px-2 py-0.5 font-bold">{t('beans.' + b.roast)}</span>
                    <span className="text-black/50">{t('beans.bagSize')}</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-black">${b.price.toFixed(2)}</span>
                    <button
                      type="button"
                      onClick={() => addToCart(b.id, 'bean')}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold text-white transition-transform hover:scale-[1.03] active:scale-95"
                      style={{ backgroundColor: added ? '#15803d' : theme.accent }}
                    >
                      {added ? <Check size={15} weight="bold" /> : <Plus size={15} weight="bold" />}
                      {t('beans.add')}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* Story */}
        <section id="story" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6">
          <div className="grid gap-8 rounded-3xl bg-[#1c110a] p-8 text-[#f7efe3] lg:grid-cols-2">
            <div>
              <h2 className="font-display text-4xl font-black">{t('story.title')}</h2>
              <p className="mt-4 leading-relaxed text-white/75">{t('story.body')}</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { v: t('story.stat1Value'), l: t('story.stat1Label') },
                { v: t('story.stat2Value'), l: t('story.stat2Label') },
                { v: t('story.stat3Value'), l: t('story.stat3Label') },
              ].map((s) => (
                <div key={s.l} className="rounded-2xl bg-white/10 p-4 text-center">
                  <div className="font-display text-3xl font-black" style={{ color: theme.soft }}>{s.v}</div>
                  <div className="mt-1 text-xs leading-snug text-white/70">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Shop anchor + Contact */}
        <section id="shop" className="scroll-mt-24" />
        <section id="contact" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-4xl font-black">{t('contact.title')}</h2>
              <p className="mt-2 max-w-md text-black/65">{t('contact.sub')}</p>
              <div className="mt-6 space-y-2 text-sm font-semibold">
                <p>{t('contact.address')}</p>
                <p>{t('contact.phone')}</p>
                <p>{t('contact.hours')}</p>
              </div>
            </div>
            <form
              className="rounded-3xl border border-black/10 bg-white/70 p-6 shadow-sm"
              onSubmit={(e) => {
                e.preventDefault()
                sendContact()
              }}
            >
              <label className="block text-sm font-bold">
                {t('contact.name')}
                <input
                  type="text"
                  value={contact.name}
                  onChange={(e) => setContact({ ...contact, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-black/50"
                />
              </label>
              <label className="mt-4 block text-sm font-bold">
                {t('contact.email')}
                <input
                  type="email"
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-black/50"
                />
              </label>
              <label className="mt-4 block text-sm font-bold">
                {t('contact.message')}
                <textarea
                  rows={4}
                  value={contact.message}
                  onChange={(e) => setContact({ ...contact, message: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-black/50"
                />
              </label>
              {contactMsg && (
                <p className={`mt-3 text-sm font-bold ${contactMsg.ok ? 'text-green-700' : 'text-red-700'}`}>{contactMsg.text}</p>
              )}
              <button
                type="submit"
                className="mt-5 w-full rounded-full py-3 font-bold text-white transition-transform hover:scale-[1.01] active:scale-95"
                style={{ backgroundColor: theme.accent }}
              >
                {t('contact.send')}
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#1c110a] text-[#f7efe3]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-display text-2xl font-black">SWIRL</p>
            <p className="mt-2 text-sm text-white/70">{t('footer.tagline')}</p>
            <p className="mt-4 text-sm font-bold">{t('footer.hoursTitle')}: {t('footer.hours')}</p>
            <p className="mt-4 text-xs text-white/50">{t('footer.demo')}</p>
          </div>
          <div>
            <p className="font-bold">{t('footer.newsletterTitle')}</p>
            <p className="mt-2 text-sm text-white/70">{t('footer.newsletterSub')}</p>
            <div className="mt-4 flex gap-2">
              <input
                type="email"
                value={newsEmail}
                onChange={(e) => {
                  setNewsEmail(e.target.value)
                  setNewsMsg(null)
                }}
                placeholder={t('footer.newsletterPlaceholder')}
                className="min-w-0 flex-1 rounded-full border border-white/25 bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-white/60"
                aria-label={t('footer.newsletterPlaceholder')}
              />
              <button
                type="button"
                onClick={subscribe}
                className="shrink-0 rounded-full bg-[#f7efe3] px-4 py-2.5 text-sm font-bold text-[#1c110a] transition-transform hover:scale-[1.03] active:scale-95"
              >
                {t('footer.subscribe')}
              </button>
            </div>
            {newsMsg && (
              <p className={`mt-2 text-sm font-bold ${newsMsg.ok ? 'text-green-300' : 'text-red-300'}`}>{newsMsg.text}</p>
            )}
          </div>
          <div className="text-sm">
            <p className="font-bold">{t('contact.title')}</p>
            <p className="mt-2 text-white/70">{t('contact.address')}</p>
            <p className="mt-1 text-white/70">{t('contact.phone')}</p>
            <p className="mt-1 text-white/70">{t('contact.hours')}</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">© 2026 {t('footer.rights')}</div>
      </footer>

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <button type="button" aria-label={t('common.close')} onClick={() => setCartOpen(false)} className="fade-in absolute inset-0 bg-black/50" />
          <aside className="drawer-in absolute end-0 top-0 flex h-full w-full max-w-md flex-col bg-[#f7efe3] shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 px-5 py-4">
              <h2 className="font-display text-2xl font-black">{t('cart.title')}</h2>
              <button type="button" onClick={() => setCartOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5" aria-label={t('common.close')}>
                <X size={20} />
              </button>
            </div>
            {checkoutState === 'done' ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-green-700 text-white">
                  <Check size={32} weight="bold" />
                </span>
                <h3 className="font-display text-2xl font-black">{t('cart.confirmTitle')}</h3>
                <p className="text-black/65">{t('cart.confirmBody')}</p>
                <p className="rounded-full bg-black/5 px-3 py-1 text-sm font-bold">
                  {t('cart.orderNumber')} {orderNo}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutState('idle')
                    setCartOpen(false)
                  }}
                  className="mt-2 rounded-full bg-[#1c110a] px-6 py-3 font-bold text-white"
                >
                  {t('cart.continue')}
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
                <ShoppingBag size={40} className="text-black/30" />
                <p className="font-bold">{t('cart.empty')}</p>
                <p className="text-sm text-black/55">{t('cart.emptyHint')}</p>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="mt-3 rounded-full bg-[#1c110a] px-6 py-3 font-bold text-white"
                >
                  {t('cart.continue')}
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  <ul className="space-y-3">
                    {cart.map((item) => (
                      <li key={`${item.kind}:${item.id}`} className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white/70 p-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{ backgroundColor: theme.accent }}>
                          <Coffee size={20} weight="fill" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{nameOf(item.kind, item.id)}</p>
                          <p className="text-sm text-black/55">${priceOf(item).toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => setQty(item.id, item.kind, item.qty - 1)} className="grid h-8 w-8 place-items-center rounded-full border border-black/15 hover:bg-black/5" aria-label="Decrease">
                            <Minus size={14} weight="bold" />
                          </button>
                          <span className="w-6 text-center font-bold">{item.qty}</span>
                          <button type="button" onClick={() => setQty(item.id, item.kind, item.qty + 1)} className="grid h-8 w-8 place-items-center rounded-full border border-black/15 hover:bg-black/5" aria-label="Increase">
                            <Plus size={14} weight="bold" />
                          </button>
                        </div>
                        <button type="button" onClick={() => setQty(item.id, item.kind, 0)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-red-700 hover:bg-red-50" aria-label={t('cart.remove')}>
                          <X size={16} weight="bold" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => setCart([])} className="mt-4 text-sm font-bold text-red-700 underline">
                    {t('cart.clear')}
                  </button>
                </div>
                <div className="border-t border-black/10 px-5 py-4">
                  <div className="flex items-center justify-between text-lg font-black">
                    <span>{t('cart.subtotal')}</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <p className="mt-1 text-xs text-black/55">{t('cart.demoNote')}</p>
                  <button
                    type="button"
                    onClick={checkout}
                    className="mt-3 w-full rounded-full py-3 font-bold text-white transition-transform hover:scale-[1.01] active:scale-95"
                    style={{ backgroundColor: theme.accent }}
                  >
                    {t('cart.checkout')}
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
