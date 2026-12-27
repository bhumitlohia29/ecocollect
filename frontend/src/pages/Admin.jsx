import { useEffect, useState } from 'react'
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Users,
  Truck,
  Search,
  Megaphone,
  Check,
  ShieldCheck,
  Coins,
  Package,
  MapPin,
  ChevronDown,
} from 'lucide-react'

import { api, getToken } from '../utils/api.js'

const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1)

const tabs = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/dispatch', label: 'Dispatch', icon: Truck },
]

const initialUsers = [
  { id: 'u1', name: 'Asha Sharma', email: 'asha@x.app', role: 'user', points: 2450 },
  { id: 'u2', name: 'Rohan Mehta', email: 'rohan@x.app', role: 'user', points: 860 },
  { id: 'u3', name: 'Kabir Singh', email: 'kabir@x.app', role: 'collector', points: 120 },
  { id: 'u4', name: 'Meera Iyer', email: 'meera@x.app', role: 'collector', points: 340 },
  { id: 'u5', name: 'Admin', email: 'admin@x.app', role: 'admin', points: 0 },
]

const collectors = initialUsers.filter((u) => u.role === 'collector')

const initialPickups = [
  { id: 'p1', type: 'Plastic', weight: 5.5, address: 'Sector 15, Noida', slot: '2026-09-20 • 10:00', pts: 165, status: 'pending' },
  { id: 'p2', type: 'E-waste', weight: 2, address: 'HSR Layout, Bengaluru', slot: 'Today • 5–7 PM', pts: 160, status: 'pending' },
  { id: 'p3', type: 'Paper', weight: 8, address: 'BTM Layout, Bengaluru', slot: 'Tomorrow • 9–11 AM', pts: 160, status: 'pending' },
  { id: 'p4', type: 'Metal', weight: 4, address: 'JP Nagar, Bengaluru', slot: 'Today • 6–8 PM', status: 'accepted', pts: 200, collector: 'Kabir Singh' },
]

const roleColor = {
  user: 'border-sky-300/30 bg-sky-400/10 text-sky-200',
  collector: 'border-amber-300/30 bg-amber-400/10 text-amber-200',
  admin: 'border-violet-300/30 bg-violet-400/10 text-violet-200',
}

function useToast() {
  const [toast, setToast] = useState(null)
  const flash = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2200)
  }
  const node = (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.95 }}
          className="fixed bottom-6 left-1/2 z-50 w-[calc(100vw-2.5rem)] max-w-md -translate-x-1/2 rounded-2xl border border-emerald-300/25 bg-[#06281a]/95 px-5 py-3 text-center text-sm font-bold text-emerald-100 shadow-2xl backdrop-blur-xl"
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
  return [flash, node]
}

function Overview() {
  const [live, setLive] = useState(null)
  useEffect(() => {
    if (!getToken()) return
    api.adminStats().then(setLive).catch(() => {})
  }, [])
  const cards = [
    { icon: Users, value: live ? String(live.total_users) : '1,240', label: 'Total users', gradient: 'from-sky-400 to-cyan-600' },
    { icon: Truck, value: live ? String(live.total_collectors) : '86', label: 'Collectors', gradient: 'from-amber-300 to-orange-500' },
    { icon: Package, value: live ? String(live.pending_pickups) : '32', label: 'Pending pickups', gradient: 'from-emerald-400 to-teal-600' },
    { icon: Coins, value: live ? live.total_points.toLocaleString('en-IN') : '1.2L', label: 'Points distributed', gradient: 'from-violet-400 to-purple-600' },
  ]
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -5 }}
            className="glass-premium card-highlight rounded-3xl p-4 sm:p-5"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${s.gradient} shadow-lg`}>
              <s.icon size={19} className="text-white" />
            </div>
            <p className="mt-3 text-2xl font-black text-white">{s.value}</p>
            <p className="text-xs font-semibold text-white/60">{s.label}</p>
          </motion.div>
        ))}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        className="mt-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl sm:p-6"
      >
        <h3 className="text-sm font-black uppercase tracking-widest text-emerald-300">Recent activity</h3>
        <ul className="mt-3 space-y-2.5 text-sm">
          {[
            'Kabir accepted Plastic • 5.5 kg — Sector 15, Noida',
            'Asha earned +165 pts — pickup #A102 completed',
            'New collector registered — Meera Iyer',
            'Admin dispatched E-waste request to Meera 📢',
          ].map((a) => (
            <li key={a} className="flex items-center gap-2.5 rounded-xl bg-black/20 px-4 py-2.5 text-emerald-50/70">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" /> {a}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  )
}

function UsersTab({ users, setUsers, flash }) {
  const [q, setQ] = useState('')
  const [role, setRole] = useState('all')

  // Real data when logged in as admin (demo fallback offline)
  useEffect(() => {
    if (!getToken()) return
    ;(async () => {
      try {
        const live = await api.adminUsers()
        if (live.length) setUsers(live.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, points: u.points })))
      } catch {
        /* keep demo data */
      }
    })()
  }, [setUsers])

  const isRemote = (id) => /^[a-f0-9]{24}$/i.test(id) && !!getToken()

  const changeRole = async (u, nextRole) => {
    if (isRemote(u.id)) {
      try {
        const upd = await api.manageUser(u.id, { role: nextRole })
        setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, role: upd.role, points: upd.points } : x)))
      } catch (err) {
        flash(err.message || 'Update failed')
        return
      }
    } else {
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, role: nextRole } : x)))
    }
    flash(`${u.name} → ${nextRole} ✅`)
  }

  const addPoints = async (u) => {
    if (isRemote(u.id)) {
      try {
        const upd = await api.manageUser(u.id, { points_delta: 50 })
        setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, points: upd.points } : x)))
      } catch (err) {
        flash(err.message || 'Update failed')
        return
      }
    } else {
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, points: x.points + 50 } : x)))
    }
    flash(`+50 pts → ${u.name} 🪙`)
  }
  const list = users.filter(
    (u) =>
      (role === 'all' || u.role === role) &&
      (u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()))
  )
  return (
    <div>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <label className="flex flex-1 items-center gap-2 rounded-2xl border border-white/10 bg-black/25 px-4 transition focus-within:border-emerald-300/50">
          <Search size={16} className="shrink-0 text-emerald-300/70" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or email…"
            className="w-full bg-transparent py-3 text-sm text-white placeholder:text-white/30 focus:outline-none"
          />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['all', 'user', 'collector', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-black capitalize transition ${
                role === r ? 'bg-emerald-400 text-emerald-950' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 hidden overflow-x-auto rounded-3xl border border-white/10 sm:block">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-black/30 text-[11px] uppercase tracking-widest text-emerald-100/50">
              <th className="px-5 py-3.5">User</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">Points</th>
              <th className="px-5 py-3.5 text-right">Manage</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {list.map((u) => (
                <motion.tr
                  key={u.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                >
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-white">{u.name}</p>
                    <p className="text-xs text-white/40">{u.email}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full border px-2.5 py-1 text-[11px] font-black capitalize ${roleColor[u.role]}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-black tabular-nums text-amber-200">{u.points.toLocaleString('en-IN')}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <div className="relative">
                        <select
                          value={u.role}
                            onChange={(e) => changeRole(u, e.target.value)}
                          className="appearance-none rounded-xl border border-white/10 bg-black/30 py-2 pl-3 pr-8 text-xs font-bold text-white focus:border-emerald-300/50 focus:outline-none"
                          aria-label={`Change role for ${u.name}`}
                        >
                          {['user', 'collector', 'admin'].map((r) => (
                            <option key={r} value={r} className="bg-[#06281a]">
                              {r}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40" />
                      </div>
                      <button
                        onClick={() => addPoints(u)}
                        className="rounded-xl border border-amber-300/25 bg-amber-400/10 px-3 py-2 text-xs font-black text-amber-200 transition hover:bg-amber-400/20"
                      >
                        +50
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Mobile cards (table becomes cards below sm) */}
      <div className="mt-4 space-y-2.5 sm:hidden">
        <AnimatePresence initial={false}>
          {list.map((u) => (
            <motion.div
              key={u.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold text-white">{u.name}</p>
                  <p className="truncate text-xs text-white/40">{u.email}</p>
                </div>
                <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-black capitalize ${roleColor[u.role]}`}>
                  {u.role}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                <span className="text-sm font-black tabular-nums text-amber-200">{u.points.toLocaleString('en-IN')} pts</span>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u, e.target.value)}
                      className="appearance-none rounded-xl border border-white/10 bg-black/30 py-2 pl-3 pr-8 text-xs font-bold text-white focus:border-emerald-300/50 focus:outline-none"
                      aria-label={`Change role for ${u.name}`}
                    >
                      {['user', 'collector', 'admin'].map((r) => (
                        <option key={r} value={r} className="bg-[#06281a]">
                          {r}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40" />
                  </div>
                  <button
                    onClick={() => addPoints(u)}
                    className="rounded-xl border border-amber-300/25 bg-amber-400/10 px-3 py-2 text-xs font-black text-amber-200 transition hover:bg-amber-400/20"
                  >
                    +50
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {list.length === 0 && (
          <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-white/50">
            No users match your search
          </p>
        )}
      </div>
    </div>
  )
}

function DispatchTab({ pickups, setPickups, flash }) {
  const [assignFor, setAssignFor] = useState(null)
  const [collectorList, setCollectorList] = useState(collectors)
  const [collectorId, setCollectorId] = useState(collectors[0]?.id ?? '')
  const pending = pickups.filter((p) => p.status === 'pending')
  const accepted = pickups.filter((p) => p.status === 'accepted')

  // Real data when logged in as admin (demo fallback offline)
  useEffect(() => {
    if (!getToken()) return
    ;(async () => {
      try {
        const [pend, cols] = await Promise.all([api.adminPickups('pending'), api.adminUsers('collector')])
        if (pend.length) {
          setPickups(
            pend.map((p) => ({
              id: p.id,
              type: cap(p.waste_type),
              weight: p.actual_weight || p.estimated_weight,
              address: p.location?.address || '',
              slot: `${p.preferred_date || ''} ${p.preferred_time || ''}`.trim(),
              pts: p.points_earned,
              status: 'pending',
              server: true,
            }))
          )
        }
        if (cols.length) {
          const mapped = cols.map((c) => ({ id: c.id, name: c.name }))
          setCollectorList(mapped)
          setCollectorId(mapped[0].id)
        }
      } catch {
        /* keep demo data */
      }
    })()
  }, [setPickups])

  const dispatch = async (pickup) => {
    const c = collectorList.find((x) => x.id === collectorId) ?? collectorList[0]
    if (pickup.server && getToken() && /^[a-f0-9]{24}$/i.test(pickup.id)) {
      try {
        await api.dispatch({ pickup_id: pickup.id, collector_id: c.id })
      } catch (err) {
        flash(err.message || 'Dispatch failed')
        return
      }
    }
    setPickups((prev) => prev.map((p) => (p.id === pickup.id ? { ...p, status: 'accepted', collector: c?.name } : p)))
    setAssignFor(null)
    flash(`📢 ${c?.name} notified — ${pickup.address}`)
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-emerald-300">
          <Megaphone size={15} /> Pending — assign collector vehicle ({pending.length})
        </h3>
        <div className="mt-3 space-y-2.5">
          <AnimatePresence initial={false}>
            {pending.map((p) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 80 }}
                className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-5"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/15">
                    <Package size={19} className="text-emerald-300" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-black text-white">
                      {p.type} • {p.weight} kg <span className="text-amber-200">+{p.pts} pts</span>
                    </p>
                    <p className="flex items-center gap-1 truncate text-xs text-emerald-100/55">
                      <MapPin size={12} /> {p.address} • {p.slot}
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setAssignFor(assignFor === p.id ? null : p.id)}
                    className="rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 px-5 py-2.5 text-xs font-black text-emerald-950 shadow-lg shadow-emerald-500/25"
                  >
                    Assign + Notify
                  </motion.button>
                </div>
                <AnimatePresence>
                  {assignFor === p.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 flex flex-col gap-2 rounded-2xl border border-emerald-300/20 bg-emerald-400/5 p-3 sm:flex-row">
                        <select
                          value={collectorId}
                          onChange={(e) => setCollectorId(e.target.value)}
                          className="flex-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm font-bold text-white focus:border-emerald-300/50 focus:outline-none"
                          aria-label="Choose collector"
                        >
                          {collectorList.map((c) => (
                            <option key={c.id} value={c.id} className="bg-[#06281a]">
                              {c.name} — vehicle {c.id.toUpperCase()}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => dispatch(p)}
                          className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-black text-emerald-950 transition hover:brightness-110"
                        >
                          <Check size={16} strokeWidth={3} /> Send notification
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
          {pending.length === 0 && (
            <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-white/50">
              All caught up — no pending pickups 🎉
            </p>
          )}
        </div>
      </div>

      {accepted.length > 0 && (
        <div>
          <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-emerald-300">
            <ShieldCheck size={15} /> Dispatched ({accepted.length})
          </h3>
          <div className="mt-3 space-y-2.5">
            {accepted.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-emerald-300/15 bg-emerald-400/5 px-4 py-3 text-sm">
                <Truck size={17} className="shrink-0 text-emerald-300" />
                <p className="min-w-0 flex-1 truncate text-white/80">
                  <span className="font-bold text-white">{p.type} • {p.weight} kg</span> → {p.collector} • {p.address}
                </p>
                <span className="shrink-0 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-2.5 py-1 text-[11px] font-black text-emerald-200">
                  Notified
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Admin() {
  const navigate = useNavigate()
  const [users, setUsers] = useState(initialUsers)
  const [pickups, setPickups] = useState(initialPickups)
  const [flash, toast] = useToast()
  const [allowed, setAllowed] = useState(null) // null = checking, true/false after

  // Route guard: sirf admin role andar aa sakta hai
  useEffect(() => {
    let session = null
    try {
      session = JSON.parse(localStorage.getItem('ecocollect_user') || 'null')
    } catch {
      session = null
    }
    setAllowed(session?.role === 'admin')
  }, [])

  if (allowed === null) {
    return (
      <div className="mx-auto flex w-full max-w-7xl animate-pulse px-4 py-8 sm:px-8 lg:px-12">
        <div className="h-10 w-64 rounded-xl bg-white/10" />
      </div>
    )
  }

  if (!allowed) {
    return (
      <div className="mx-auto flex w-full max-w-lg px-4 py-16 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="glass-premium card-highlight w-full rounded-3xl p-8 text-center sm:p-10"
        >
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-red-400 to-orange-500 shadow-lg shadow-red-500/25"
          >
            <ShieldCheck size={30} className="text-white" />
          </motion.span>
          <h1 className="mt-5 text-2xl font-black text-white">Admins only 🔒</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-emerald-50/60">
            Ye page sirf admin role wale users ke liye hai. Aapka current session admin nahi hai.
          </p>
          <div className="mt-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-xs text-white/60">
            Demo me <span className="font-mono font-bold text-emerald-300">admin@test.app</span> se login karo
            (password kuch bhi) — ya backend me real admin JWT use karo.
          </div>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              onClick={() => navigate('/login')}
              className="rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 px-7 py-3 text-sm font-black text-emerald-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110"
            >
              Login as Admin
            </button>
            <button
              onClick={() => navigate('/')}
              className="rounded-2xl border border-white/15 bg-white/5 px-7 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Go Home
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 lg:px-12">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
          <ShieldCheck size={14} /> Admin panel
        </p>
        <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">Control Center</h1>
      </motion.div>

      {/* URL-driven tabs */}
      <nav className="mt-6 flex gap-2 overflow-x-auto pb-1" aria-label="Admin sections">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `relative flex shrink-0 items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition ${
                isActive ? 'text-emerald-950' : 'border border-white/10 bg-white/[0.05] text-white/65 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="admin-tab"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 shadow-lg shadow-emerald-500/25"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <t.icon size={16} className="relative" />
                <span className="relative">{t.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-5">
        <Routes>
          <Route index element={<Overview />} />
          <Route path="users" element={<UsersTab users={users} setUsers={setUsers} flash={flash} />} />
          <Route path="dispatch" element={<DispatchTab pickups={pickups} setPickups={setPickups} flash={flash} />} />
          <Route path="*" element={<Overview />} />
        </Routes>
      </div>

      <button onClick={() => navigate(-1)} className="mt-6 text-sm font-semibold text-emerald-300/70 hover:text-emerald-200">
        ← Back
      </button>
      {toast}
    </div>
  )
}
