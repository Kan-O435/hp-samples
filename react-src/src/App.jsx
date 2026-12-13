import { useRef, useState, useEffect } from 'react'
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  useInView,
  animate,
} from 'motion/react'

/* ---------- 共通 ---------- */

// 動きを減らす設定のときは、スクロール連動の変化を止めて「rest」の値に固定する。
// rest を省くと、output の最初の値(動き出す前の、ふつうの状態)になる。
function useScrollValue(progress, input, output, rest = output[0]) {
  const reduce = useReducedMotion()
  const value = useTransform(progress, input, output)
  return reduce ? rest : value
}

// 画面幅の判定(スマホでは星座を、指で横にめくる形にする)
function useMedia(query) {
  const [m, setM] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setM(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return m
}

const NOTE = '見本サイトのため、実在のアプリではなく、ダウンロードはできません。'

function SampleButton({ children, variant = 'solid' }) {
  const [shown, setShown] = useState(false)
  return (
    <span className="sample-btn">
      <button className={'btn btn--' + variant} onClick={() => setShown(true)}>
        {children}
      </button>
      {shown && (
        <span className="sample-note" role="status">
          {NOTE}
        </span>
      )}
    </span>
  )
}

/* ---------- 上部の進捗バーとヘッダー ---------- */

function Header() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const btnRef = useRef(null)
  const close = () => setOpen(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="header">
      <a className="logo" href="#top" aria-label="NOVA トップへ">
        <span className="logo__dot" aria-hidden="true" />
        NOVA
      </a>
      <a className="head-cta" href="#start">はじめる</a>
      <button
        ref={btnRef}
        className="menu-btn"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen(!open)}
      >
        <span className="sr-only">{open ? 'メニューを閉じる' : 'メニューを開く'}</span>
        <i aria-hidden="true" />
      </button>
      <nav id="site-nav" aria-label="メインメニュー" className={open ? 'is-open' : ''}>
        <a href="#features" onClick={close}>特長</a>
        <a href="#story" onClick={close}>使い方</a>
        <a href="#sky" onClick={close}>星座</a>
        <a className="nav__cta" href="#start" onClick={close}>はじめる</a>
      </nav>
      <motion.div
        className="progress"
        style={reduce ? { scaleX: 0 } : { scaleX }}
        aria-hidden="true"
      />
    </header>
  )
}

/* ---------- ファーストビュー ---------- */

function Orbit({ progress }) {
  const rotate = useScrollValue(progress, [0, 1], [0, 220], 0)
  const rotateRev = useScrollValue(progress, [0, 1], [0, -320], 0)
  const scale = useScrollValue(progress, [0, 1], [1, 1.35], 1)
  return (
    <motion.div className="orbit" style={{ scale }} aria-hidden="true">
      <motion.svg viewBox="0 0 400 400" style={{ rotate }}>
        <defs>
          <radialGradient id="planet" cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#ffd9a0" />
            <stop offset=".55" stopColor="#ff9f4a" />
            <stop offset="1" stopColor="#7a3b86" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="150" className="ring ring--1" />
        <circle cx="200" cy="200" r="185" className="ring ring--2" />
        <circle cx="200" cy="200" r="62" fill="url(#planet)" />
        <circle cx="350" cy="200" r="9" fill="#8b7bff" />
        <circle cx="62" cy="120" r="5" fill="#ffd9a0" />
      </motion.svg>
      <motion.svg className="orbit__inner" viewBox="0 0 400 400" style={{ rotate: rotateRev }}>
        <circle cx="200" cy="200" r="105" className="ring ring--3" />
        <circle cx="200" cy="95" r="7" fill="#fff" />
      </motion.svg>
    </motion.div>
  )
}

function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const textY = useScrollValue(scrollYProgress, [0, 1], [0, -90], 0)
  const textOpacity = useScrollValue(scrollYProgress, [0, 0.7], [1, 0], 1)
  return (
    <section className="hero" id="top" ref={ref}>
      <Stars />
      <motion.div className="hero__text" style={{ y: textY, opacity: textOpacity }}>
        <p className="eyebrow">星空観察アプリ(架空)</p>
        <h1>
          夜空を、
          <br />
          手のひらに。
        </h1>
        <p className="lead">
          空にかざすだけで、いま見えている星と星座が分かる。
          <br className="pc" />
          NOVA は、はじめての星空を少しだけ近くするアプリです。
        </p>
        <div className="hero__cta">
          <SampleButton>無料ではじめる</SampleButton>
          <a className="btn btn--ghost" href="#story">使い方を見る</a>
        </div>
        <p className="fine">※ 架空のアプリの見本ページです</p>
      </motion.div>
      <Orbit progress={scrollYProgress} />
      <a className="scroll-hint" href="#features" aria-label="下へスクロール">
        <span>SCROLL</span>
        <i aria-hidden="true" />
      </a>
    </section>
  )
}

function Stars() {
  // 乱数を毎回変えないよう、決まった式で星を並べる
  const stars = Array.from({ length: 70 }, (_, i) => ({
    x: (i * 37) % 100,
    y: (i * 61 + (i % 7) * 13) % 100,
    s: 1 + (i % 3),
    d: (i % 9) * 0.6,
  }))
  return (
    <div className="stars" aria-hidden="true">
      {stars.map((s, i) => (
        <i
          key={i}
          style={{
            left: s.x + '%',
            top: s.y + '%',
            width: s.s,
            height: s.s,
            animationDelay: s.d + 's',
          }}
        />
      ))}
    </div>
  )
}

/* ---------- 流れる帯 ---------- */

function Marquee() {
  const words = ['星座', '惑星', '流星群', '月齢', '観測ログ', '星空予報']
  const row = words.concat(words)
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {row.concat(row).map((w, i) => (
          <span key={i}>
            {w}
            <b>✦</b>
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------- 特長:右下から回りながら入る ---------- */

const FEATURES = [
  { n: '01', t: 'かざすだけで分かる', d: 'スマホを空に向けると、見えている星と星座の名前が重なって表示されます。' },
  { n: '02', t: '今夜の見ごろを教える', d: '月の明るさと雲の予報から、星がよく見える時間帯をお知らせします。' },
  { n: '03', t: '観た星を記録する', d: '見つけた星や日付を残して、自分だけの星空ノートをつくれます。' },
]

function FeatureCard({ f, i }) {
  const reduce = useReducedMotion()
  return (
    <motion.li
      className="card"
      initial={reduce ? false : { opacity: 0, x: 140, y: 140, rotate: 18 }}
      whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 70, damping: 16, delay: i * 0.12 }}
    >
      <span className="card__n">{f.n}</span>
      <h3>{f.t}</h3>
      <p>{f.d}</p>
    </motion.li>
  )
}

function Features() {
  return (
    <section className="section" id="features">
      <div className="wrap">
        <p className="eyebrow">FEATURES</p>
        <h2>むずかしい知識は、いりません。</h2>
        <ul className="cards">
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.n} f={f} i={i} />
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- 使い方:スクロールに合わせて場面が変わる ---------- */

const STEPS = [
  { time: '18:30', t: '夕方に、予報を見る', d: '今夜の天気と月の明るさを、ひと目で確認します。' },
  { time: '21:00', t: '夜に、空にかざす', d: 'スマホを向けるだけ。見えている星に名前がつきます。' },
  { time: '04:50', t: '明け方に、記録を残す', d: '見つけた星をノートに。次の観測のヒントになります。' },
]

function Story() {
  const ref = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const reduce = useReducedMotion()
  const bg = useTransform(p, [0, 0.5, 1], ['#3a2a5c', '#0a1030', '#4a3550'])
  const dial = useScrollValue(p, [0, 1], [-60, 240], 0)
  const sun = useScrollValue(p, [0, 1], [0, 1], 0.6)
  const idx = useTransform(p, (v) => Math.min(STEPS.length - 1, Math.floor(v * STEPS.length)))
  const [active, setActive] = useState(0)
  useEffect(() => idx.on('change', setActive), [idx])

  return (
    <section className={'story' + (reduce ? ' story--static' : '')} id="story" ref={ref}>
      <motion.div className="story__stage" style={reduce ? undefined : { backgroundColor: bg }}>
        <div className="wrap story__inner">
          <div className="story__copy">
            <p className="eyebrow">HOW IT WORKS</p>
            <h2>
              一晩の、<span className="nb">星空の使い方。</span>
            </h2>
            <ol className="steps" aria-label="使い方の3ステップ">
              {STEPS.map((s, i) => (
                <li key={s.time} className={i === active || reduce ? 'is-on' : ''}>
                  <time>{s.time}</time>
                  <div>
                    <h3>{s.t}</h3>
                    <p>{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="dial" aria-hidden="true">
            <motion.div className="dial__disc" style={{ rotate: dial }}>
              <span className="dial__sun" />
              <span className="dial__moon" />
              {Array.from({ length: 24 }, (_, i) => (
                <i key={i} style={{ transform: `rotate(${i * 15}deg) translateY(calc(var(--r) * -1))` }} />
              ))}
            </motion.div>
            <span className="dial__pointer" />
            <motion.span className="dial__glow" style={{ opacity: sun }} />
          </div>
        </div>
      </motion.div>
    </section>
  )
}

/* ---------- 星座:縦スクロールで横に流れる ---------- */

const SKY = [
  { name: 'オリオン座', season: '冬', note: '三つ星が目印。いちばん見つけやすい星座です。', hue: 250 },
  { name: 'はくちょう座', season: '夏', note: '天の川にそって、翼を広げる大きな十字。', hue: 200 },
  { name: 'カシオペヤ座', season: '秋', note: 'W の形。北極星を探す手がかりになります。', hue: 320 },
  { name: 'さそり座', season: '夏', note: '赤いアンタレスが、さそりの心臓です。', hue: 20 },
  { name: 'おおぐま座', season: '春', note: '北斗七星はこの星座の一部です。', hue: 160 },
]

function ConstellationArt({ hue }) {
  const pts = [
    [20, 70], [55, 40], [90, 55], [120, 20], [155, 45], [190, 25],
  ]
  return (
    <svg viewBox="0 0 210 100" aria-hidden="true">
      <polyline
        points={pts.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke={`hsl(${hue} 80% 75%)`}
        strokeWidth="1.2"
        strokeDasharray="3 4"
      />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 3.5 : 2.5} fill={`hsl(${hue} 90% 85%)`} />
      ))}
    </svg>
  )
}

function Sky() {
  const ref = useRef(null)
  const trackRef = useRef(null)
  const [dist, setDist] = useState(0)
  const reduce = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(p, [0, 1], [0, -dist])

  useEffect(() => {
    const measure = () => {
      const t = trackRef.current
      if (t) setDist(Math.max(0, t.scrollWidth - t.parentElement.clientWidth))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  // 動きを減らす設定のとき、またはスマホでは、指でめくる普通の横スクロールにする
  const narrow = useMedia('(max-width: 759px)')
  const fallback = reduce || narrow
  return (
    <section
      className={'sky' + (fallback ? ' sky--static' : '')}
      id="sky"
      ref={ref}
      style={fallback ? undefined : { height: `calc(100vh + ${dist}px)` }}
    >
      <div className="sky__stage">
        <div className="wrap sky__head">
          <p className="eyebrow">CONSTELLATIONS</p>
          <h2>季節ごとの、道しるべ。</h2>
        </div>
        <div
          className="sky__view"
          {...(fallback ? { tabIndex: 0, role: 'region', 'aria-label': '星座の一覧(横にスクロールできます)' } : {})}
        >
          <motion.ul className="sky__track" ref={trackRef} style={fallback ? undefined : { x }}>
            {SKY.map((s) => (
              <li className="sky__card" key={s.name} style={{ '--h': s.hue }}>
                <ConstellationArt hue={s.hue} />
                <span className="sky__season">{s.season}</span>
                <h3>{s.name}</h3>
                <p>{s.note}</p>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  )
}

/* ---------- 数字(架空) ---------- */

function Counter({ to, suffix = '', label }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const [v, setV] = useState(reduce ? to : 0)
  useEffect(() => {
    if (!inView || reduce) return
    const c = animate(0, to, { duration: 1.6, ease: 'easeOut', onUpdate: (n) => setV(Math.round(n)) })
    return () => c.stop()
  }, [inView, reduce, to])
  return (
    <div className="count" ref={ref}>
      <b>
        {v.toLocaleString('ja-JP')}
        <small>{suffix}</small>
      </b>
      <span>{label}</span>
    </div>
  )
}

function Numbers() {
  return (
    <section className="section section--dark">
      <div className="wrap">
        <p className="eyebrow">NUMBERS(サンプル)</p>
        <h2>数字で見る NOVA。</h2>
        <div className="counts">
          <Counter to={88} suffix="星座" label="収録している星座" />
          <Counter to={9000} suffix="個" label="名前がつく星" />
          <Counter to={365} suffix="日" label="毎晩の見ごろ予報" />
        </div>
        <p className="fine">※ 数字はすべてデザイン見本用の架空の値です。</p>
      </div>
    </section>
  )
}

/* ---------- 最後の呼びかけ ---------- */

function Finale() {
  const ref = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const rotate = useScrollValue(p, [0, 1], [-25, 0], 0)
  const scale = useScrollValue(p, [0, 1], [0.7, 1], 1)
  return (
    <section className="finale" id="start" ref={ref}>
      <motion.div className="finale__box" style={{ rotate, scale }}>
        <h2>今夜、空を見上げよう。</h2>
        <p>星の名前を、ひとつだけ覚える夜から。</p>
        <SampleButton>無料ではじめる</SampleButton>
      </motion.div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <p className="notice">
          このページは、React とスクロール連動の動きを見せるための<strong>自主制作の見本</strong>です。NOVA は実在のアプリではなく、数字・機能・名称はすべて架空です。
        </p>
        <p className="fine">
          <a href="../">← 制作見本の一覧にもどる</a>
        </p>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <a className="skip" href="#features">本文へ移動</a>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Features />
        <Story />
        <Sky />
        <Numbers />
        <Finale />
      </main>
      <Footer />
    </>
  )
}
