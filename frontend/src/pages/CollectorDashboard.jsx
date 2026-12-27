import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { api, getToken } from '../utils/api.js'
import {
  Package,
  Newspaper,
  Cpu,
  Wrench,
  Leaf,
  MapPin,
  Navigation,
  Check,
  X,
  Truck,
  Weight,
  Star,
  Coins,
  Route as RouteIcon,
  Signal,
} from 'lucide-react'

const filters = ['Pending', 'Accepted', 'Completed']

const WASTE_ICON = { plastic: Package, paper: Newspaper, metal: Wrench, ewaste: Cpu, organic: Leaf }
const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1)

function toRequest(p) {
  const h = [...String(p.id)].reduce((s, ch) => s + ch.charCodeAt(0), 0)
  return {
    id: p.id,
    icon: WASTE_ICON[p.waste_type] || Package,
    type: cap(p.waste_type),
    weight: p.actual_weight || p.estimated_weight,
    distance: 'nearby',
    address: p.location?.address || '',
    slot: `${p.preferred_date || ''} ${p.preferred_time || ''}`.trim(),
    pts: p.points_earned,
    status: cap(p.status),
    pin: { x: `${15 + (h % 65)}%`, y: `${18 + (h % 55)}%` },
    server: true,
  }
}

const initialRequests = [
  { id: 1, icon: Package, type: 'Plastic', weight: 5, distance: '0.8 km', address: '14th Cross, Koramangala', slot: 'Today, 4–6 PM', pts: 150, status: 'Pending', pin: { x: '22%', y: '30%' } },
  { id: 2, icon: Cpu, type: 'E-waste', weight: 2, distance: '1.2 km', address: 'HSR Layout, Sector 2', slot: 'Today, 5–7 PM', pts: 160, status: 'Pending', pin: { x: '68%', y: '22%' } },
  { id: 3, icon: Newspaper, type: 'Paper', weight: 8, distance: '2.1 km', address: 'BTM Layout, 16th Main', slot: 'Tomorrow, 9–11 AM', pts: 160, status: 'Pending', pin: { x: '48%', y: '62%' } },
  { id: 4, icon: Wrench, type: 'Metal', weight: 4, distance: '1.6 km', address: 'JP Nagar, 6th Phase', slot: 'Today, 6–8 PM', pts: 200, status: 'Accepted', pin: { x: '78%', y: '55%' } },
  { id: 5, icon: Leaf, type: 'Organic', weight: 6, distance: '0.5 km', address: 'Koramangala, 5th Block', slot: 'Completed • 11:30 AM', pts: 90, status: 'Completed', pin: { x: '35%', y: '75%' } },
  { id: 6, icon: Package, type: 'Plastic', weight: 10, distance: '3.0 km', address: 'Indiranagar, 100ft Road', slot: 'Completed • 9:15 AM', pts: 300, status: 'Completed', pin: { x: '58%', y: '40%' } },
]

const todayStats = [
  { icon: Truck, value: '7', label: 'Collections', sub: '2 pending pickup' },
  { icon: Weight, value: '42 kg', label: 'Waste collected', sub: '+12 kg vs yesterday' },
  { icon: Coins, value: '860', label: 'Points earned', sub: '≈ ₹86 bonus' },
  { icon: Star, value: '4.9', label: 'Avg. rating', sub: '32 reviews' },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

export default function CollectorDashboard() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState(initialRequests)
  const [activeFilter, setActiveFilter] = useState('Pending')
  const [online, setOnline] = useState(true)
  const [toast, setToast] = useState(null)

  // Route guard: sirf collector/admin role andar aa sakta hai
  useEffect(() => {
    let session = null
    try {
      session = JSON.parse(localStorage.getItem('ecocollect_user') || 'null')
    } catch {
      session = null
    }
    if (!session || !['collector', 'admin'].includes(session.role)) navigate('/login', { replace: true })
  }, [navigate])

  const counts = useMemo(() => {
    const c = { Pending: 0, Accepted: 0, Completed: 0 }
    requests.forEach((r) => {
      if (c[r.status] !== undefined) c[r.status] += 1
    })
    return c
  }, [requests])

  const visible = requests.filter((r) => r.status === activeFilter)

  const flash = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2200)
  }

  const accept = async (id) => {
    const item = requests.find((r) => String(r.id) === String(id))
    if (item?.server && getToken()) {
      try {
        await api.accept(id)
      } catch (err) {
        flash(err.message || 'Accept failed')
        return
      }
    }
    setRequests((prev) => prev.map((r) => (String(r.id) === String(id) ? { ...r, status: 'Accepted' } : r)))
    flash('Request accepted — added to your route ✅')
  }

  const reject = (id) => {
    setRequests((prev) => prev.filter((r) => String(r.id) !== String(id)))
    flash('Request rejected')
  }

  const complete = async (id) => {
    const item = requests.find((r) => String(r.id) === String(id))
    if (item?.server && getToken()) {
      try {
        await api.complete(id, item.weight)
      } catch (err) {
        flash(err.message || 'Complete failed')
        return
      }
    }
    setRequests((prev) => prev.map((r) => (String(r.id) === String(id) ? { ...r, status: 'Completed' } : r)))
    flash('Marked as completed 🎉')
  }

  // Real data when logged in as collector (falls back to demo content)
  useEffect(() => {
    if (!getToken()) return
    ;(async () => {
      try {
        const all = await api.allPickups()
        if (all.length) setRequests(all.map(toRequest))
      } catch {
        /* keep demo data */
      }
    })()
  }, [])

  return (
    <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-8 lg:px-12">
      <div className="pointer-events-none absolute -top-10 right-1/4 h-[280px] w-[480px] rounded-full bg-emerald-500/10 blur-[120px]" aria-hidden />

      <motion.div variants={container} initial="hidden" animate="show" className="relative">
        {/* Header */}
        <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
              <Truck size={14} /> Collector dashboard
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Nearby requests <span className="bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">around you</span>
            </h1>
          </div>
          <button
            onClick={() => setOnline((v) => !v)}
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-sm font-bold transition ${
              online
                ? 'border-emerald-300/30 bg-emerald-400/15 text-emerald-200'
                : 'border-white/15 bg-white/5 text-white/60'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              {online && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              )}
              <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${online ? 'bg-emerald-400' : 'bg-white/30'}`} />
            </span>
            <Signal size={15} />
            {online ? 'Online' : 'Offline'}
          </button>
        </motion.div>

        {/* Today's stats */}
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {todayStats.map((s) => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              whileHover={{ y: -5, scale: 1.02 }}
              className="rounded-3xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-xl sm:p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15">
                <s.icon size={19} className="text-emerald-300" />
              </div>
              <p className="mt-3 text-2xl font-black tabular-nums text-white">{s.value}</p>
              <p className="text-xs font-bold text-white/80">{s.label}</p>
              <p className="mt-0.5 truncate text-[11px] text-emerald-200/50">{s.sub}</p>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <motion.div variants={fadeUp} className="mt-6 flex gap-2 overflow-x-auto pb-1">
          {filters.map((f) => {
            const active = activeFilter === f
            return (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`relative flex shrink-0 items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition ${
                  active ? 'text-emerald-950' : 'border border-white/10 bg-white/[0.05] text-white/65 hover:border-emerald-300/30 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="collector-filter"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 shadow-lg shadow-emerald-500/25"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">{f}</span>
                <span className={`relative rounded-full px-2 py-0.5 text-[11px] font-black ${active ? 'bg-emerald-950/20' : 'bg-white/10'}`}>
                  {counts[f]}
                </span>
              </button>
            )
          })}
        </motion.div>

        {/* Main grid */}
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
          {/* Request cards */}
          <motion.div layout className="space-y-3">
            <AnimatePresence mode="popLayout">
              {visible.map((r) => (
                <motion.div
                  key={r.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: r.status === 'Accepted' ? 120 : -120, scale: 0.95 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -3 }}
                  className="rounded-3xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-xl sm:p-5"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/20">
                      <r.icon size={22} className="text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-black text-white sm:text-base">
                          {r.type} • {r.weight} kg
                        </p>
                        <span className="rounded-full bg-amber-300/15 px-2 py-0.5 text-[11px] font-black text-amber-200">
                          +{r.pts} pts
                        </span>
                      </div>
                      <p className="mt-1 flex items-center gap-1 truncate text-xs text-emerald-100/60">
                        <MapPin size={12} className="shrink-0" /> {r.address} • {r.distance}
                      </p>
                      <p className="mt-0.5 text-xs text-white/40">{r.slot}</p>
                    </div>
                  </div>

                  {r.status === 'Pending' && (
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => accept(r.id)}
                        className="flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 py-2.5 text-sm font-black text-emerald-950 shadow-lg shadow-emerald-500/25"
                      >
                        <Check size={17} strokeWidth={3} /> Accept
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => reject(r.id)}
                        className="flex items-center justify-center gap-1.5 rounded-2xl border border-red-300/25 bg-red-400/10 py-2.5 text-sm font-bold text-red-200 transition hover:bg-red-400/20"
                      >
                        <X size={17} strokeWidth={3} /> Reject
                      </motion.button>
                    </div>
                  )}

                  {r.status === 'Accepted' && (
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => complete(r.id)}
                        className="flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 py-2.5 text-sm font-black text-emerald-950 shadow-lg shadow-emerald-500/25"
                      >
                        <Check size={17} strokeWidth={3} /> Complete
                      </motion.button>
                      <button
                        onClick={() => reject(r.id)}
                        className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-white/5 py-2.5 text-sm font-bold text-white/70 transition hover:bg-white/10"
                      >
                        <Navigation size={15} /> Navigate
                      </button>
                    </div>
                  )}

                  {r.status === 'Completed' && (
                    <div className="mt-3 flex items-center gap-1.5 rounded-2xl border border-emerald-300/20 bg-emerald-400/10 px-4 py-2.5 text-xs font-bold text-emerald-200">
                      <Check size={15} strokeWidth={3} /> Collected — points credited
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {visible.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl border border-dashed border-white/15 bg-white/[0.03] p-10 text-center"
              >
                <Truck size={30} className="mx-auto text-emerald-300/40" />
                <p className="mt-3 font-bold text-white">No {activeFilter.toLowerCase()} requests</p>
                <p className="mt-1 text-sm text-emerald-50/50">
                  {activeFilter === 'Pending' ? 'New nearby requests will appear here.' : `Switch tabs to manage other requests.`}
                </p>
              </motion.div>
            )}
          </motion.div>

          {/* Map + route */}
          <motion.div variants={fadeUp} className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative h-72 overflow-hidden rounded-3xl border border-white/10 bg-[#06281a] lg:h-80">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(52,211,153,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(52,211,153,0.12)_1px,transparent_1px)] bg-[size:30px_30px]" aria-hidden />
              <div className="absolute left-0 top-1/2 h-[3px] w-full bg-emerald-100/15" aria-hidden />
              <div className="absolute left-1/3 top-0 h-full w-[3px] bg-emerald-100/15" aria-hidden />
              <div className="absolute left-2/3 top-0 h-full w-[2px] bg-emerald-100/10" aria-hidden />
              {/* route path */}
              <svg className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
                <motion.path
                  d="M40 220 C 120 160, 140 120, 220 100 S 300 60, 340 40"
                  stroke="#34d399"
                  strokeWidth="3"
                  strokeDasharray="8 8"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2, ease: 'easeOut' }}
                />
              </svg>
              {/* pins */}
              {requests
                .filter((r) => r.status !== 'Completed')
                .map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.4 + i * 0.12, type: 'spring', stiffness: 300, damping: 16 }}
                    className="absolute"
                    style={{ left: r.pin.x, top: r.pin.y }}
                  >
                    <span className="absolute -inset-2 animate-ping rounded-full bg-emerald-400/30" aria-hidden />
                    <span className={`relative flex h-8 w-8 items-center justify-center rounded-full border shadow-lg ${r.status === 'Accepted' ? 'border-amber-200/50 bg-amber-400 text-amber-950' : 'border-emerald-200/50 bg-emerald-400 text-emerald-950'}`}>
                      <r.icon size={15} strokeWidth={2.5} />
                    </span>
                  </motion.div>
                ))}
              <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-3 py-1.5 text-[11px] font-bold text-emerald-100 backdrop-blur">
                <RouteIcon size={13} className="text-emerald-300" /> 4 stops • 5.6 km route
              </div>
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-2xl border border-white/10 bg-black/55 px-4 py-2.5 backdrop-blur">
                <p className="text-xs font-semibold text-white/70">Map preview — live tracking plugs in here</p>
                <button className="flex shrink-0 items-center gap-1 rounded-xl bg-emerald-400 px-3 py-1.5 text-xs font-black text-emerald-950 transition hover:brightness-110">
                  <Navigation size={13} /> Start
                </button>
              </div>
            </div>

            {/* Next stop */}
            <div className="mt-3 rounded-3xl border border-emerald-300/20 bg-gradient-to-br from-emerald-500/15 to-transparent p-5 backdrop-blur-xl">
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">Next stop</p>
              <p className="mt-1.5 text-sm font-black text-white">14th Cross, Koramangala — 0.8 km</p>
              <p className="text-xs text-emerald-50/55">Plastic • 5 kg • Today, 4–6 PM</p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-2xl border border-emerald-300/25 bg-[#06281a]/95 px-5 py-3 text-sm font-bold text-emerald-100 shadow-2xl backdrop-blur-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
