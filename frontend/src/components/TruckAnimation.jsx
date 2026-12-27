import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useAnimationControls, useReducedMotion } from 'framer-motion'
import { Milk, Newspaper, CupSoda, Coins, RotateCcw, Home, Recycle } from 'lucide-react'

const BAG_DEFS = [
  { Icon: Milk, name: 'Plastic bottle', gradient: 'from-sky-400 to-cyan-600', left: '6%' },
  { Icon: Newspaper, name: 'Paper', gradient: 'from-amber-300 to-orange-500', left: '14%' },
  { Icon: CupSoda, name: 'Can', gradient: 'from-rose-400 to-red-600', left: '22%' },
]

const TRUCK_STOP = '38%'
const BED = { left: '42%', top: '22%' }

const PHASE_TEXT = [
  'Pickup truck arriving…',
  'Loading your waste…',
  '+50 points earned!',
  'Off to recycle ♻️',
]

const PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 83 + 7) % 100}%`,
  top: `${8 + ((i * 37) % 58)}%`,
  size: 2 + ((i * 7) % 3),
  delay: (i % 5) * 0.7,
  dur: 3 + (i % 4),
  amber: i % 4 === 0,
}))

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function Wheel({ className, spinning }) {
  return (
    <div className={`absolute ${className}`}>
      <motion.div
        animate={spinning ? { rotate: 360 } : { rotate: 0 }}
        transition={spinning ? { duration: 0.7, repeat: Infinity, ease: 'linear' } : { duration: 0.3 }}
        className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-b from-zinc-600 via-zinc-800 to-black shadow-[0_6px_14px_rgba(0,0,0,0.6)] ring-2 ring-zinc-900"
      >
        <span className="absolute h-[2px] w-6 rounded bg-white/15" aria-hidden />
        <span className="absolute h-6 w-[2px] rounded bg-white/15" aria-hidden />
        <span className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full bg-gradient-to-b from-emerald-200 to-emerald-500 shadow">
          <span className="h-1 w-1 rounded-full bg-emerald-950" />
        </span>
      </motion.div>
    </div>
  )
}

export default function TruckAnimation({ onPhase }) {
  const reduceMotion = useReducedMotion()
  const [runId, setRunId] = useState(0)
  const [phase, setPhase] = useState(0)
  const truck = useAnimationControls()
  const body = useAnimationControls()
  const shadow = useAnimationControls()
  const glow = useAnimationControls()
  const points = useAnimationControls()
  const bag1 = useAnimationControls()
  const bag2 = useAnimationControls()
  const bag3 = useAnimationControls()
  const bags = [bag1, bag2, bag3]

  const moving = phase === 0 || phase === 3

  const goPhase = (p) => {
    setPhase(p)
    onPhase?.(p)
  }

  useEffect(() => {
    if (reduceMotion) {
      goPhase(2)
      return
    }
    let cancelled = false

    async function play() {
      // reset to start frame
      truck.set({ left: '-34%', y: 0 })
      body.set({ scale: 1 })
      shadow.set({ scaleX: 1, opacity: 0.9 })
      glow.set({ opacity: 0, scale: 0.8 })
      points.set({ opacity: 0, y: 0 })
      bags.forEach((b, i) => b.set({ left: BAG_DEFS[i].left, top: '66%', scale: 1, opacity: 1 }))

      while (!cancelled) {
        // 1 — eco-truck slides in smoothly from the left, stops center
        goPhase(0)
        await truck.start({ left: TRUCK_STOP, transition: { duration: 1.5, ease: [0.22, 1, 0.36, 1] } })
        if (cancelled) return

        // 2 — soft bounce as it stops
        await truck.start({ y: [0, -12, 0], transition: { duration: 0.55, ease: 'easeInOut' } })
        shadow.start({ scaleX: [1, 0.86, 1], opacity: [0.9, 0.6, 0.9], transition: { duration: 0.55 } })
        if (cancelled) return
        await sleep(200)

        // 3 — waste items fly into the back with spring physics
        goPhase(1)
        for (const b of bags) {
          if (cancelled) return
          b.start({
            left: BED.left,
            top: BED.top,
            scale: 0.35,
            opacity: 0,
            transition: { type: 'spring', stiffness: 110, damping: 15 },
          })
          await sleep(420)
        }
        await sleep(450)
        if (cancelled) return

        // 4 — green glow + slight scale-up
        goPhase(2)
        body.start({ scale: [1, 1.07, 1], transition: { duration: 1.1, ease: 'easeInOut' } })
        shadow.start({ scaleX: [1, 1.12, 1], transition: { duration: 1.1 } })
        glow.start({ opacity: [0, 0.9, 0.45], scale: [0.8, 1.15, 1], transition: { duration: 1.3, ease: 'easeInOut' } })

        // 5 — "+50 Points" floats upward with fade
        await points.start({
          opacity: [0, 1, 1, 0],
          y: [0, -26, -58, -86],
          transition: { duration: 1.5, times: [0, 0.25, 0.7, 1], ease: 'easeOut' },
        })
        if (cancelled) return

        // 6 — truck drives away smoothly to the right
        goPhase(3)
        await truck.start({ left: '118%', transition: { duration: 1.2, ease: 'easeIn' } })
        if (cancelled) return

        // 7 — reset and loop (~9–10s cycle)
        await sleep(1400)
        truck.set({ left: '-34%', y: 0 })
        body.set({ scale: 1 })
        shadow.set({ scaleX: 1, opacity: 0.9 })
        glow.set({ opacity: 0, scale: 0.8 })
        points.set({ opacity: 0, y: 0 })
        bags.forEach((b, i) => b.set({ left: BAG_DEFS[i].left, top: '66%', scale: 1, opacity: 1 }))
        await sleep(500)
      }
    }

    play()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, reduceMotion])

  return (
    <div className="glass-premium card-highlight relative overflow-hidden rounded-3xl">
      {/* scene */}
      <div className="relative h-64 overflow-hidden sm:h-72" style={{ perspective: 900 }}>
        {/* backdrop */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,#052e1b_0%,#04120c_65%)]" />
        <div className="absolute -left-10 top-0 h-44 w-44 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="absolute -right-10 top-8 h-44 w-44 rounded-full bg-teal-400/10 blur-3xl" />

        {/* light rays */}
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-12 left-[28%] h-72 w-14 rotate-[18deg] bg-gradient-to-b from-emerald-200/15 to-transparent blur-xl"
          aria-hidden
        />
        <motion.div
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute -top-12 left-[62%] h-72 w-10 rotate-[18deg] bg-gradient-to-b from-teal-200/10 to-transparent blur-xl"
          aria-hidden
        />

        {/* floating particles */}
        {PARTICLES.map((p, i) => (
          <motion.span
            key={i}
            animate={{ y: [0, -18, 0], opacity: [0.15, 0.65, 0.15] }}
            transition={{ duration: p.dur, repeat: Infinity, ease: 'easeInOut', delay: p.delay }}
            className={`absolute rounded-full ${p.amber ? 'bg-amber-200' : 'bg-emerald-200'}`}
            style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
            aria-hidden
          />
        ))}

        {/* house */}
        <div className="absolute bottom-[72px] left-[3%] z-10 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur">
          <Home size={22} className="text-emerald-200" />
        </div>

        {/* road */}
        <div className="absolute inset-x-0 bottom-6 h-10 bg-black/40">
          <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-emerald-200/30" />
        </div>

        {/* waste items */}
        {BAG_DEFS.map((bag, i) => (
          <motion.div
            key={bag.left}
            animate={bags[i]}
            initial={{ left: bag.left, top: '66%', scale: 1, opacity: 1 }}
            className="absolute z-10"
            title={bag.name}
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${bag.gradient} shadow-lg ring-1 ring-white/20`}>
              <bag.Icon size={19} className="text-white drop-shadow" />
            </div>
          </motion.div>
        ))}

        {/* 3D-style eco truck (pure CSS + motion) */}
        <motion.div
          animate={truck}
          initial={{ left: reduceMotion ? TRUCK_STOP : '-34%' }}
          className="absolute top-[30%] z-20"
        >
          <motion.div animate={body} initial={{ scale: 1 }} className="relative flex items-end" style={{ transformStyle: 'preserve-3d' }}>
            {/* glow */}
            <motion.div
              animate={glow}
              initial={{ opacity: 0, scale: 0.8 }}
              className="absolute -inset-8 rounded-full bg-emerald-400/40 blur-3xl"
              aria-hidden
            />
            {/* cargo box */}
            <div
              className="relative h-[76px] w-[118px] rounded-lg bg-gradient-to-b from-emerald-300 via-emerald-500 to-green-900 shadow-[0_20px_38px_-12px_rgba(6,40,26,0.95)] ring-1 ring-emerald-200/30"
              style={{ transform: 'rotateX(7deg)' }}
            >
              <div className="absolute inset-x-2 top-1 h-2 rounded-full bg-white/30 blur-[1px]" aria-hidden />
              <div className="absolute inset-y-0 right-0 w-4 rounded-r-lg bg-black/25" aria-hidden />
              <div className="absolute inset-y-2 left-1.5 w-[3px] rounded bg-black/20" aria-hidden />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                <span className="rounded-md bg-amber-300 px-2 py-0.5 text-[10px] font-black tracking-widest text-emerald-950 shadow">
                  ECO
                </span>
                <Recycle size={20} className="text-white drop-shadow-md" />
              </div>
            </div>
            {/* cab */}
            <div className="relative -ml-1 h-[62px] w-[62px]">
              <div className="absolute bottom-0 h-[44px] w-full rounded-r-xl bg-gradient-to-b from-emerald-400 via-emerald-600 to-green-800 shadow-[0_16px_30px_-12px_rgba(6,40,26,0.9)] ring-1 ring-emerald-200/25" />
              <div className="absolute right-1.5 top-0 h-[26px] w-[38px] rounded-tr-lg bg-gradient-to-b from-sky-100/95 via-sky-200/70 to-sky-400/30 [clip-path:polygon(20%_0,100%_0,100%_100%,0_100%)]" />
              <div className="absolute -right-0.5 bottom-2.5 h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.9)]" />
              <div className="absolute bottom-0 left-0 h-1.5 w-full rounded-bl-md bg-black/30" />
            </div>
            {/* wheels */}
            <Wheel className="-bottom-4 left-4" spinning={moving} />
            <Wheel className="-bottom-4 left-[84px]" spinning={moving} />
            <Wheel className="-bottom-4 right-1" spinning={moving} />
          </motion.div>
          {/* ground shadow */}
          <motion.div
            animate={shadow}
            initial={{ scaleX: 1, opacity: 0.9 }}
            className="mx-auto mt-2 h-3 w-[190px] rounded-[50%] bg-black/55 blur-md"
            aria-hidden
          />
        </motion.div>

        {/* floating points */}
        <motion.div animate={points} initial={{ opacity: 0, y: 0 }} className="absolute left-1/2 top-[13%] z-30 -translate-x-1/2">
          <span className="flex items-center gap-1.5 rounded-full border border-amber-200/40 bg-amber-400/15 px-4 py-1.5 text-sm font-black text-amber-200 shadow-lg shadow-amber-500/20 backdrop-blur">
            <Coins size={16} /> +50 Points
          </span>
        </motion.div>

        {/* replay */}
        <button
          onClick={() => setRunId((v) => v + 1)}
          aria-label="Replay animation"
          className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-emerald-100/70 backdrop-blur transition hover:bg-emerald-400/20 hover:text-white"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {/* caption */}
      <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5">
        <AnimatePresence mode="wait">
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="text-sm font-bold text-emerald-100"
          >
            {PHASE_TEXT[phase]}
          </motion.p>
        </AnimatePresence>
        <div className="flex shrink-0 gap-1.5">
          {PHASE_TEXT.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === phase ? 'w-6 bg-emerald-400' : 'w-1.5 bg-white/20'}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
