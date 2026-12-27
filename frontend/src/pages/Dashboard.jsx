import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, animate } from 'framer-motion'
import {
  Coins,
  Truck,
  Leaf,
  Plus,
  Package,
  Newspaper,
  Cpu,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Flame,
  Sparkles,
  Wine,
  Wrench,
} from 'lucide-react'
import { api, getToken } from '../utils/api.js'

const WASTE_ICON = { plastic: Package, paper: Newspaper, glass: Wine, metal: Wrench, ewaste: Cpu, organic: Leaf }
const STATUS_LABEL = { pending: 'Scheduled', accepted: 'In Transit', completed: 'Completed', cancelled: 'Cancelled' }

const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1)

function toCard(p) {
  const addr = p.location?.address || ''
  const when = `${p.preferred_date || ''} ${p.preferred_time || ''}`.trim()
  return {
    icon: WASTE_ICON[p.waste_type] || Package,
    title: `${cap(p.waste_type)} — ${p.actual_weight || p.estimated_weight} kg`,
    meta: p.status === 'completed' ? `Completed • +${p.points_earned} pts earned` : `${when} • ${addr}`.trim(),
    pts: p.status === 'completed' ? `+${p.points_earned} pts` : `~${p.points_earned} pts`,
    status: STATUS_LABEL[p.status] || p.status,
  }
}

/* ---------- buttery count-up (spring-eased) ---------- */
function useCountUp(target, duration = 2) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    const controls = animate(0, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    })
    return () => controls.stop()
  }, [target, duration])
  return value.toLocaleString('en-IN')
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } },
}
const card = {
  hidden: { opacity: 0, y: 28, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}

const stats = [
  { icon: Truck, value: '18', suffix: '', label: 'Total Pickups', delta: '+3 this month', gradient: 'from-emerald-400 to-teal-600', glow: 'shadow-emerald-500/25' },
  { icon: Coins, value: '2,450', suffix: ' pts', label: 'Points Earned', delta: '+320 this week', gradient: 'from-amber-300 to-orange-500', glow: 'shadow-orange-500/25' },
  { icon: Leaf, value: '96', suffix: ' kg', label: 'CO₂ Saved', delta: '≈ 4 trees planted', gradient: 'from-green-400 to-emerald-600', glow: 'shadow-green-500/25' },
]

const statusStyle = {
  Scheduled: 'border-sky-300/30 bg-sky-400/15 text-sky-200',
  'In Transit': 'border-amber-300/30 bg-amber-400/15 text-amber-200',
  Completed: 'border-emerald-300/30 bg-emerald-400/15 text-emerald-200',
  Cancelled: 'border-red-300/30 bg-red-400/15 text-red-200',
}

const statusIcon = {
  Scheduled: Clock,
  'In Transit': Truck,
  Completed: CheckCircle2,
  Cancelled: XCircle,
}

const pickups = [
  { icon: Package, title: 'Plastic Bottles — 5 kg', meta: 'Today, 4:00 PM • Koramangala', pts: '+150 pts', status: 'Scheduled' },
  { icon: Cpu, title: 'E-waste — 2 kg', meta: 'Yesterday • HSR Layout • Agent en route', pts: '+160 pts', status: 'In Transit' },
  { icon: Newspaper, title: 'Cardboard — 8 kg', meta: '12 Sep • Completed & verified', pts: '+180 pts', status: 'Completed' },
  { icon: Package, title: 'Metal Scrap — 3 kg', meta: '08 Sep • Completed & verified', pts: '+150 pts', status: 'Completed' },
  { icon: Leaf, title: 'Organic — 6 kg', meta: '02 Sep • Cancelled by user', pts: '—', status: 'Cancelled' },
]

export default function Dashboard() {
  const [basePoints, setBasePoints] = useState(2450)
  const [livePickups, setLivePickups] = useState(null)
  const [totals, setTotals] = useState({ total: '18', co2: '96' })
  const points = useCountUp(basePoints)
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('ecocollect_user') || 'null')
    } catch {
      return null
    }
  })()
  const name = user?.email ? user.email.split('@')[0] : 'eco-warrior'

  // Real data when logged in (falls back to demo content offline)
  useEffect(() => {
    if (!getToken()) return
    ;(async () => {
      try {
        const [mine, rw] = await Promise.all([api.myPickups(), api.rewards()])
        if (mine.length) setLivePickups(mine.map(toCard))
        setBasePoints(rw.balance)
        const doneKg = mine
          .filter((p) => p.status === 'completed')
          .reduce((s, p) => s + (p.actual_weight || p.estimated_weight || 0), 0)
        setTotals({ total: String(mine.length), co2: String(Math.round(doneKg * 2.1)) })
      } catch {
        /* keep demo data */
      }
    })()
  }, [])

  const shownPickups = livePickups ?? pickups
  const liveStats = [
    { icon: Truck, value: totals.total, suffix: '', label: 'Total Pickups', delta: livePickups ? 'synced just now' : '+3 this month', gradient: 'from-emerald-400 to-teal-600', glow: 'shadow-emerald-500/25' },
    { icon: Coins, value: points, suffix: ' pts', label: 'Points Earned', delta: livePickups ? 'live balance' : '+320 this week', gradient: 'from-amber-300 to-orange-500', glow: 'shadow-orange-500/25' },
    { icon: Leaf, value: totals.co2, suffix: ' kg', label: 'CO₂ Saved', delta: '≈ 4 trees planted', gradient: 'from-green-400 to-emerald-600', glow: 'shadow-green-500/25' },
  ]

  return (
    <div className="relative mx-auto w-full max-w-7xl px-4 pb-28 pt-8 sm:px-8 lg:px-12">
      <div className="pointer-events-none absolute -top-10 left-1/3 h-[300px] w-[500px] rounded-full bg-emerald-500/10 blur-[120px]" aria-hidden />

      <motion.div variants={container} initial="hidden" animate="show" className="relative">
        {/* Welcome + points hero */}
        <motion.div
          variants={card}
          className="glass-premium card-highlight relative overflow-hidden rounded-3xl p-6 sm:p-8"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" aria-hidden />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
                <Sparkles size={14} /> Welcome back, {name} 👋
              </p>
              <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
                Your green impact is growing 🌱
              </h1>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-emerald-50/60">
                <Flame size={15} className="text-orange-400" /> 6-day recycling streak — keep it up!
              </p>
            </div>
            <div className="shrink-0 rounded-2xl border border-white/10 bg-black/30 px-6 py-5 text-center backdrop-blur sm:min-w-[220px]">
              <p className="flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-200/80">
                <Coins size={13} /> Points balance
              </p>
              <p className="text-shimmer mt-1 text-5xl font-black tabular-nums">
                {points}
              </p>
              <p className="mt-1 text-xs font-medium text-emerald-50/50">≈ ₹245 redeemable</p>
            </div>
          </div>
          {/* progress */}
          <div className="relative mt-6">
            <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '68%' }}
                transition={{ duration: 1.2, delay: 0.5, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300"
              />
            </div>
            <p className="mt-2 text-xs text-emerald-50/60">550 pts to unlock the <span className="font-bold text-amber-200">₹500 voucher</span> tier 🎉</p>
          </div>
        </motion.div>

        {/* Quick stats */}
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {liveStats.map((s) => (
            <motion.div
              key={s.label}
              variants={card}
              whileHover={{ y: -7, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="glass-premium card-highlight group relative overflow-hidden rounded-3xl p-5 transition-colors hover:border-emerald-300/30"
            >
              <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-emerald-400/10 blur-2xl opacity-0 transition-opacity group-hover:opacity-100" />
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${s.gradient} shadow-lg ${s.glow}`}>
                <s.icon size={22} className="text-white" />
              </div>
              <p className="mt-4 text-3xl font-black tabular-nums text-white">
                {s.value}<span className="text-base font-bold text-emerald-300">{s.suffix}</span>
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white/80">{s.label}</p>
              <p className="mt-1 text-xs font-medium text-emerald-200/60">{s.delta}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent pickups */}
        <motion.div
          variants={card}
          className="mt-5 rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl sm:p-7"
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <CalendarCheck size={20} className="text-emerald-300" /> Recent pickups
            </h2>
            <Link to="/create-pickup" className="flex items-center gap-1 text-sm font-semibold text-emerald-300 transition hover:text-emerald-200">
              View all <ArrowRight size={15} />
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {shownPickups.map((p, i) => {
              const SIcon = statusIcon[p.status] || Clock
              return (
                <motion.div
                  key={p.title + i}
                  initial={{ opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.08, duration: 0.45 }}
                  whileHover={{ x: 4, backgroundColor: 'rgba(255,255,255,0.05)' }}
                  className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/20 p-3.5 transition-colors sm:p-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15">
                    <p.icon size={19} className="text-emerald-300" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-white">{p.title}</p>
                    <p className="truncate text-xs text-emerald-100/50">{p.meta}</p>
                  </div>
                  <div className="hidden shrink-0 text-xs font-black text-amber-200/90 sm:block">{p.pts}</div>
                  <span className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusStyle[p.status]}`}>
                    <SIcon size={12} />
                    {p.status}
                  </span>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </motion.div>

      {/* Floating action button */}
      <motion.div
        initial={{ opacity: 0, scale: 0.6, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.9, type: 'spring', stiffness: 260, damping: 20 }}
        className="fixed bottom-6 right-5 z-40 sm:right-8"
      >
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
          className="absolute inset-0 rounded-2xl bg-emerald-400/50 blur-md"
          aria-hidden
        />
        <Link to="/create-pickup">
          <motion.span
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.93 }}
            className="group relative flex items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 py-3.5 pl-4 pr-4 shadow-2xl shadow-emerald-500/40 sm:pr-6"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-950/20">
              <Plus size={20} strokeWidth={3} className="text-emerald-950" />
            </span>
            <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-black text-emerald-950 transition-all duration-300 group-hover:max-w-[140px] sm:max-w-[140px]">
              Create New Request
            </span>
          </motion.span>
        </Link>
      </motion.div>
    </div>
  )
}
