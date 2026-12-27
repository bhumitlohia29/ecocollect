import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Recycle,
  Leaf,
  Trash2,
  Sprout,
  Truck,
  ArrowRight,
  PlayCircle,
  Coins,
  MapPin,
  CheckCircle2,
  Star,
  Package,
  CalendarCheck,
} from 'lucide-react'

/* ---------------------------------- */
/* Animation variants                  */
/* ---------------------------------- */
const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1, delayChildren: 0.15, ease: [0.22, 1, 0.36, 1] },
  },
}

const fadeUp = {
  hidden: { opacity: 0, y: 36, filter: 'blur(8px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
  },
}

/* Floating background icons config */
const floatingIcons = [
  { Icon: Recycle, top: '12%', left: '6%', size: 44, duration: 6, delay: 0, opacity: 0.18 },
  { Icon: Leaf, top: '22%', left: '88%', size: 36, duration: 7.5, delay: 0.6, opacity: 0.2 },
  { Icon: Trash2, top: '68%', left: '4%', size: 32, duration: 8, delay: 1.2, opacity: 0.14 },
  { Icon: Sprout, top: '78%', left: '92%', size: 40, duration: 6.8, delay: 0.3, opacity: 0.16 },
  { Icon: Coins, top: '45%', left: '94%', size: 28, duration: 5.5, delay: 1.6, opacity: 0.18 },
  { Icon: Package, top: '8%', left: '48%', size: 26, duration: 7, delay: 0.9, opacity: 0.12 },
  { Icon: Truck, top: '82%', left: '45%', size: 30, duration: 9, delay: 0.2, opacity: 0.12 },
]

const steps = [
  { icon: Package, label: 'List your waste' },
  { icon: Truck, label: 'Request pickup' },
  { icon: Coins, label: 'Earn points' },
]

const stats = [
  { value: '12k+', label: 'Pickups done' },
  { value: '48T', label: 'Waste recycled' },
  { value: '4.9', label: 'User rating', star: true },
]

function FloatingIcon({ Icon, top, left, size, duration, delay, opacity }) {
  return (
    <motion.div
      className="glass-premium pointer-events-none absolute hidden sm:flex items-center justify-center rounded-2xl"
      style={{ top, left, width: size + 28, height: size + 28 }}
      initial={{ opacity: 0, scale: 0.6, filter: 'blur(6px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 1.2, delay, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden
    >
      <motion.div
        animate={{ y: [0, -18, 0], rotate: [0, 8, -8, 0] }}
        transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
      >
        <Icon size={size} className="text-emerald-300" style={{ opacity }} strokeWidth={1.6} />
      </motion.div>
    </motion.div>
  )
}

export default function Hero() {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 50, damping: 20 })
  const sy = useSpring(my, { stiffness: 50, damping: 20 })
  const orbX = useTransform(sx, [-0.5, 0.5], [-24, 24])
  const orbY = useTransform(sy, [-0.5, 0.5], [-18, 18])
  const cardX = useTransform(sx, [-0.5, 0.5], [-10, 10])
  const cardY = useTransform(sy, [-0.5, 0.5], [-8, 8])

  const onMouseMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  return (
    <section onMouseMove={onMouseMove} className="relative w-full overflow-hidden bg-[#04120c] text-white">
      {/* ---------- Background layers ---------- */}
      <div className="absolute inset-0" aria-hidden>
        {/* Base gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#052e1b_0%,#04120c_55%,#020805_100%)]" />
        {/* Emerald glow orbs */}
        <motion.div
          className="absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full bg-emerald-500/20 blur-[130px]"
          style={{ x: orbX, y: orbY }}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-1/3 -right-40 h-[520px] w-[520px] rounded-full bg-green-500/15 blur-[140px]"
          animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-0 left-1/3 h-[380px] w-[620px] rounded-full bg-teal-400/10 blur-[120px]"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(52,211,153,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(52,211,153,0.06)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black_40%,transparent_100%)]" />
      </div>

      {/* Floating recycling icons */}
      {floatingIcons.map((f, i) => (
        <FloatingIcon key={i} {...f} />
      ))}

      {/* ---------- Content ---------- */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col px-5 sm:px-8 lg:px-12">
        {/* Hero grid */}
        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-8">
          {/* ----- Left: copy ----- */}
          <motion.div variants={container} initial="hidden" animate="show" className="max-w-2xl">
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 py-1.5 pl-1.5 pr-4 text-xs font-semibold text-emerald-200 backdrop-blur-xl sm:text-sm"
            >
              <span className="flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-1 text-[11px] font-bold text-emerald-950 sm:text-xs">
                <Sprout size={14} /> NEW
              </span>
              Earn up to 500 pts per pickup
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="mt-6 text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl"
            >
              Turn Your{' '}
              <span className="text-shimmer relative inline-block">
                Waste
                <motion.svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 220 12"
                  fill="none"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1, duration: 0.8 }}
                >
                  <motion.path
                    d="M3 9C60 3 160 3 217 8"
                    stroke="#34d399"
                    strokeWidth="4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 1, duration: 0.9, ease: 'easeOut' }}
                  />
                </motion.svg>
              </span>
              <br />
              Into Rewards
            </motion.h1>

            {/* Subheading steps */}
            <motion.div variants={fadeUp} className="mt-7 flex flex-wrap items-center gap-y-3 text-base font-medium text-emerald-50/80 sm:text-lg">
              {steps.map((s, i) => (
                <span key={s.label} className="flex items-center">
                  <span className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10">
                      <s.icon size={16} className="text-emerald-300" />
                    </span>
                    {s.label}
                  </span>
                  {i < steps.length - 1 && (
                    <ArrowRight size={18} className="mx-3 shrink-0 text-emerald-500" />
                  )}
                </span>
              ))}
            </motion.div>

            <motion.p variants={fadeUp} className="mt-5 max-w-xl text-sm leading-relaxed text-emerald-50/60 sm:text-base">
              Join 12,000+ eco-warriors recycling smarter. Schedule doorstep pickups in
              seconds and redeem points for cash, vouchers & exclusive green goodies.
            </motion.p>

            {/* CTAs */}
            <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <motion.div
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              >
                <Link
                  to="/create-pickup"
                  className="btn-shine group flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-300 via-emerald-400 to-green-500 px-8 py-4 text-base font-bold text-emerald-950 shadow-[0_18px_50px_-12px_rgba(52,211,153,0.55)] transition-shadow hover:shadow-[0_22px_60px_-12px_rgba(52,211,153,0.7)]"
                >
                  <Truck size={20} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  Request Pickup
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              >
                <a
                  href="#how-it-works"
                  className="glass-premium flex items-center justify-center gap-2 rounded-2xl px-8 py-4 text-base font-semibold text-white transition hover:border-emerald-300/40"
                >
                  <PlayCircle size={20} className="text-emerald-300" />
                  How it Works
                </a>
              </motion.div>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={fadeUp}
              className="mt-10 grid max-w-lg grid-cols-3 gap-2 sm:gap-3"
            >
              {stats.map((st) => (
                <div
                  key={st.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] px-2 py-3.5 text-center backdrop-blur-xl sm:px-4"
                >
                  <div className="flex items-center justify-center gap-1 text-xl font-extrabold text-white sm:text-2xl">
                    {st.value}
                    {st.star && <Star size={16} className="fill-amber-400 text-amber-400" />}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-emerald-50/60 sm:text-xs">
                    {st.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* ----- Right: glass cards ----- */}
          <motion.div
            initial={{ opacity: 0, x: 60, filter: 'blur(10px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            style={{ x: cardX, y: cardY }}
            className="relative mx-auto w-full max-w-md lg:max-w-none"
          >
            {/* Glow behind */}
            <div className="absolute inset-8 rounded-[2rem] bg-emerald-500/20 blur-3xl" aria-hidden />

            {/* Main card: pickup request */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="glass-premium card-highlight relative rounded-3xl p-6 shadow-2xl shadow-black/40 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/30">
                    <CalendarCheck size={22} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Next Pickup</p>
                    <p className="flex items-center gap-1 text-xs text-emerald-200/70">
                      <MapPin size={12} /> Koramangala, Bengaluru
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-200">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
                  Scheduled
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  { icon: Package, title: 'Plastic Bottles — 5 kg', sub: 'Today, 4:00 PM', done: true },
                  { icon: Trash2, title: 'E-waste — 2 kg', sub: 'Tomorrow, 10:00 AM', done: false },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-3.5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15">
                      <item.icon size={18} className="text-emerald-300" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.title}</p>
                      <p className="text-xs text-emerald-100/50">{item.sub}</p>
                    </div>
                    {item.done ? (
                      <CheckCircle2 size={20} className="shrink-0 text-emerald-400" />
                    ) : (
                      <span className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                        Queued
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-white/[0.08] py-3 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20">
                + Add more waste
              </button>
            </motion.div>

            {/* Floating reward card */}
            <motion.div
              initial={{ opacity: 0, y: 30, rotate: -4 }}
              animate={{ opacity: 1, y: 0, rotate: -3 }}
              transition={{ delay: 0.9, duration: 0.7 }}
              className="absolute -left-3 -bottom-8 sm:-left-8"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                className="flex items-center gap-3 rounded-2xl border border-emerald-300/25 bg-[#06281a]/90 p-4 shadow-xl shadow-emerald-950/50 backdrop-blur-2xl"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 shadow-lg shadow-orange-500/25">
                  <Coins size={24} className="text-white" />
                </div>
                <div>
                  <p className="text-2xl font-black leading-none text-white">2,450 <span className="text-sm font-bold text-emerald-300">pts</span></p>
                  <p className="mt-1 text-xs font-medium text-emerald-100/60">≈ ₹245 redeemable</p>
                </div>
                <motion.div
                  className="ml-2 rounded-lg bg-emerald-400 px-2.5 py-1 text-xs font-extrabold text-emerald-950"
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  +120
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Floating eco badge */}
            <motion.div
              initial={{ opacity: 0, y: -30, rotate: 5 }}
              animate={{ opacity: 1, y: 0, rotate: 3 }}
              transition={{ delay: 1.1, duration: 0.7 }}
              className="absolute -right-2 -top-7 sm:-right-5"
            >
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/[0.08] px-4 py-3 shadow-xl backdrop-blur-2xl"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-green-400 to-emerald-600">
                  <Leaf size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-extrabold">32 kg CO₂</p>
                  <p className="text-[11px] font-medium text-emerald-100/60">saved this month 🌱</p>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom trust row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.8 }}
          className="relative z-10 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] py-6 text-xs text-emerald-50/50 sm:flex-row sm:text-sm"
        >
          <p className="flex items-center gap-2">
            <span className="flex -space-x-2">
              {['AK', 'RS', 'PM'].map((n) => (
                <span key={n} className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#04120c] bg-gradient-to-br from-emerald-500 to-teal-700 text-[10px] font-bold text-white">
                  {n}
                </span>
              ))}
            </span>
            Trusted by 12,000+ households & 200+ societies
          </p>
          <p className="flex items-center gap-1.5">
            <Recycle size={15} className="text-emerald-400" />
            100% verified recyclers • Zero landfill goal
          </p>
        </motion.div>
      </div>
    </section>
  )
}
