import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Leaf,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  CheckCircle2,
  Milk,
  Newspaper,
  CupSoda,
  Recycle,
  Coins,
} from 'lucide-react'
import { inferRole } from '../utils/auth.js'
import { api } from '../utils/api.js'

const RISING = Array.from({ length: 10 }, (_, i) => ({
  left: `${6 + ((i * 89) % 88)}%`,
  size: 2 + ((i * 5) % 3),
  delay: (i % 5) * 0.9,
  dur: 4.5 + (i % 4),
  amber: i % 4 === 0,
}))

const FLOATERS = [
  { Icon: Milk, className: 'left-[10%] top-[16%]', gradient: 'from-sky-400 to-cyan-600', dur: 5, delay: 0 },
  { Icon: Newspaper, className: 'right-[12%] top-[26%]', gradient: 'from-amber-300 to-orange-500', dur: 6, delay: 0.8 },
  { Icon: CupSoda, className: 'left-[16%] bottom-[20%]', gradient: 'from-rose-400 to-red-600', dur: 5.5, delay: 0.4 },
  { Icon: Coins, className: 'right-[14%] bottom-[24%]', gradient: 'from-amber-300 to-yellow-600', dur: 6.5, delay: 1.2 },
]

function MiniTruck() {
  return (
    <div className="relative flex items-end" style={{ transform: 'rotateX(0deg)' }}>
      <div className="absolute -inset-7 rounded-full bg-emerald-400/25 blur-3xl" aria-hidden />
      {/* cargo */}
      <div className="relative h-[68px] w-[108px] rounded-lg bg-gradient-to-b from-emerald-300 via-emerald-500 to-green-900 shadow-[0_20px_38px_-12px_rgba(6,40,26,0.95)] ring-1 ring-emerald-200/30">
        <div className="absolute inset-x-2 top-1 h-2 rounded-full bg-white/30 blur-[1px]" aria-hidden />
        <div className="absolute inset-y-0 right-0 w-4 rounded-r-lg bg-black/25" aria-hidden />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className="rounded-md bg-amber-300 px-2 py-0.5 text-[10px] font-black tracking-widest text-emerald-950 shadow">
            ECO
          </span>
          <Recycle size={18} className="text-white drop-shadow-md" />
        </div>
      </div>
      {/* cab */}
      <div className="relative -ml-1 h-[56px] w-[56px]">
        <div className="absolute bottom-0 h-[40px] w-full rounded-r-xl bg-gradient-to-b from-emerald-400 via-emerald-600 to-green-800 ring-1 ring-emerald-200/25" />
        <div className="absolute right-1.5 top-0 h-[24px] w-[34px] rounded-tr-lg bg-gradient-to-b from-sky-100/95 via-sky-200/70 to-sky-400/30 [clip-path:polygon(20%_0,100%_0,100%_100%,0_100%)]" />
        <div className="absolute -right-0.5 bottom-2 h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.9)]" />
      </div>
      {/* wheels */}
      {['left-4', 'left-[78px]', 'right-1'].map((pos) => (
        <div key={pos} className={`absolute -bottom-3.5 ${pos}`}>
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-b from-zinc-600 via-zinc-800 to-black shadow-lg ring-2 ring-zinc-900">
            <span className="flex h-3 w-3 items-center justify-center rounded-full bg-gradient-to-b from-emerald-200 to-emerald-500">
              <span className="h-1 w-1 rounded-full bg-emerald-950" />
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

function Illustration() {
  return (
    <div className="glass-premium card-highlight relative flex h-72 flex-col overflow-hidden rounded-3xl sm:h-80 lg:h-full lg:min-h-[560px]">
      {/* backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#052e1b_0%,#04120c_70%)]" />
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.08, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/20 blur-[100px]"
        aria-hidden
      />
      {/* light rays */}
      <motion.div
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-10 left-[30%] h-80 w-14 rotate-[16deg] bg-gradient-to-b from-emerald-200/15 to-transparent blur-xl"
        aria-hidden
      />
      <motion.div
        animate={{ opacity: [1, 0.4, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute -top-10 right-[26%] h-80 w-10 rotate-[16deg] bg-gradient-to-b from-teal-200/10 to-transparent blur-xl"
        aria-hidden
      />
      {/* rising particles */}
      {RISING.map((p, i) => (
        <motion.span
          key={i}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: [20, -260], opacity: [0, 0.8, 0] }}
          transition={{ duration: p.dur, repeat: Infinity, ease: 'linear', delay: p.delay }}
          className={`absolute bottom-6 rounded-full ${p.amber ? 'bg-amber-200' : 'bg-emerald-200'}`}
          style={{ left: p.left, width: p.size, height: p.size }}
          aria-hidden
        />
      ))}

      {/* branding */}
      <div className="relative z-10 flex items-center gap-2.5 p-5 sm:p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 shadow-lg shadow-emerald-500/30">
          <Leaf size={22} className="text-white" />
        </span>
        <span>
          <span className="block text-lg font-extrabold leading-none text-white">
            Eco<span className="text-emerald-400">Collect</span>
          </span>
          <span className="mt-1 block text-[11px] font-semibold text-emerald-100/60">Turn Waste into Rewards</span>
        </span>
      </div>

      {/* floating truck */}
      <div className="relative z-10 flex flex-1 items-center justify-center pb-6">
        <motion.div
          animate={{ x: [-16, 16, -16], y: [0, -9, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        >
          <MiniTruck />
        </motion.div>
        {/* floating waste icons */}
        {FLOATERS.map((f, i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -14, 0], rotate: [0, 12, -10, 0] }}
            transition={{ duration: f.dur, repeat: Infinity, ease: 'easeInOut', delay: f.delay }}
            className={`absolute ${f.className} z-10`}
          >
            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${f.gradient} shadow-lg ring-1 ring-white/20`}>
              <f.Icon size={20} className="text-white drop-shadow" />
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [state, setState] = useState('idle') // idle | loading | success
  const [error, setError] = useState('')

  const succeed = (email, role, token) => {
    if (token) localStorage.setItem('ecocollect_token', token)
    localStorage.setItem('ecocollect_user', JSON.stringify({ email, role }))
    setState('success')
    setTimeout(() => navigate(role === 'admin' ? '/admin' : role === 'collector' ? '/collector' : '/dashboard'), 1200)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (state !== 'idle') return
    setError('')
    setState('loading')
    try {
      const data = await api.login({ email: form.email, password: form.password })
      localStorage.setItem('ecocollect_token', data.access_token)
      succeed(data.user.email, data.user.role, null)
    } catch (err) {
      if (err.offline) {
        // Backend down → demo mode (mock session)
        const email = form.email || 'demo@ecocollect.app'
        succeed(email, inferRole(email), null)
      } else {
        setError(err.message || 'Login failed')
        setState('idle')
      }
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 lg:py-12">
      {/* slow background drift */}
      <motion.div
        animate={{ x: [0, 40, 0], y: [0, -24, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-20 left-1/4 h-[380px] w-[520px] rounded-full bg-emerald-500/12 blur-[130px]"
        aria-hidden
      />

      <div className="relative grid items-stretch gap-5 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <Illustration />
        </motion.div>

        {/* form side */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center"
        >
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="glass-premium card-highlight w-full rounded-3xl p-7 sm:p-10"
          >
            <AnimatePresence mode="wait">
              {state === 'success' ? (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-10 text-center"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
                    className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-400 shadow-[0_0_50px_rgba(52,211,153,0.5)]"
                  >
                    <CheckCircle2 size={42} className="text-emerald-950" />
                  </motion.span>
                  <h1 className="mt-5 text-2xl font-black text-white">Welcome back! 🎉</h1>
                  <p className="mt-2 text-sm text-emerald-50/60">Taking you to your dashboard…</p>
                </motion.div>
              ) : (
                <motion.div key="form" exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
                  <h1 className="text-2xl font-black text-white sm:text-3xl">Welcome back 🌱</h1>
                  <p className="mt-2 text-sm text-emerald-50/60">Sign in to track pickups & redeem points</p>

                  <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-emerald-100/60">Email</span>
                      <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/25 px-4 transition-all duration-300 focus-within:border-emerald-300/70 focus-within:shadow-[0_0_0_3px_rgba(52,211,153,0.15),0_0_24px_rgba(52,211,153,0.2)]">
                        <Mail size={17} className="shrink-0 text-emerald-300/70" />
                        <input
                          type="email"
                          required
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="w-full bg-transparent py-3.5 text-sm text-white placeholder:text-white/30 focus:outline-none"
                        />
                      </div>
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-emerald-100/60">Password</span>
                      <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/25 px-4 transition-all duration-300 focus-within:border-emerald-300/70 focus-within:shadow-[0_0_0_3px_rgba(52,211,153,0.15),0_0_24px_rgba(52,211,153,0.2)]">
                        <Lock size={17} className="shrink-0 text-emerald-300/70" />
                        <input
                          type={showPw ? 'text' : 'password'}
                          required
                          placeholder="••••••••"
                          value={form.password}
                          onChange={(e) => setForm({ ...form, password: e.target.value })}
                          className="w-full bg-transparent py-3.5 text-sm text-white placeholder:text-white/30 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw((v) => !v)}
                          aria-label={showPw ? 'Hide password' : 'Show password'}
                          className="shrink-0 text-emerald-100/50 transition hover:text-emerald-200"
                        >
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                              key={showPw ? 'off' : 'on'}
                              initial={{ opacity: 0, rotate: -60, scale: 0.7 }}
                              animate={{ opacity: 1, rotate: 0, scale: 1 }}
                              exit={{ opacity: 0, rotate: 60, scale: 0.7 }}
                              transition={{ duration: 0.18 }}
                              className="block"
                            >
                              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                            </motion.span>
                          </AnimatePresence>
                        </button>
                      </div>
                    </label>

                    <AnimatePresence>
                      {error && (
                        <motion.p
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="rounded-xl border border-red-300/30 bg-red-400/10 px-4 py-2.5 text-xs font-bold text-red-200"
                        >
                          {error}
                        </motion.p>
                      )}
                    </AnimatePresence>

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                      disabled={state === 'loading'}
                      className="btn-shine flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-300 via-emerald-400 to-green-500 py-3.5 font-black text-emerald-950 shadow-[0_16px_44px_-12px_rgba(52,211,153,0.6)] transition hover:shadow-[0_20px_54px_-12px_rgba(52,211,153,0.75)] disabled:opacity-80"
                    >
                      {state === 'loading' ? (
                        <>
                          <Loader2 size={19} className="animate-spin" /> Signing in…
                        </>
                      ) : (
                        <>
                          Sign In <ArrowRight size={18} />
                        </>
                      )}
                    </motion.button>
                  </form>

                  <p className="mt-6 text-center text-sm text-emerald-50/55">
                    Don&apos;t have an account?{' '}
                    <Link to="/create-pickup" className="group relative font-bold text-emerald-300">
                      Register
                      <span className="absolute -bottom-0.5 left-0 h-[2px] w-full origin-left scale-x-0 rounded-full bg-emerald-300 transition-transform duration-300 group-hover:scale-x-100" />
                    </Link>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
