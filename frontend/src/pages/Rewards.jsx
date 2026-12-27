import { useEffect, useState } from 'react'
import { Routes, Route, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { api, getToken } from '../utils/api.js'
import {
  Coins,
  Gift,
  Sprout,
  Ticket,
  Package,
  ShoppingBag,
  Crown,
  Lock,
  CheckCircle2,
  History,
  LayoutGrid,
} from 'lucide-react'

const ICONS = { Sprout, Ticket, Gift, Package, ShoppingBag, Crown }

const TIERS = [
  { id: 'tree', title: 'Plant a Tree', description: 'We plant a native sapling in your name', points_required: 300, category: 'donation', icon: 'Sprout' },
  { id: 'v50', title: '₹50 Green Voucher', description: 'Off at 50+ eco partner brands', points_required: 500, category: 'voucher', icon: 'Ticket' },
  { id: 'v100', title: '₹100 Shopping Voucher', description: 'Redeemable on eco marketplaces', points_required: 950, category: 'voucher', icon: 'Gift' },
  { id: 'compost', title: 'Home Compost Kit', description: 'Starter kit delivered to your door', points_required: 1200, category: 'goodie', icon: 'Package' },
  { id: 'hamper', title: 'Eco Hamper', description: 'Bamboo essentials + organic goodies', points_required: 2000, category: 'goodie', icon: 'ShoppingBag' },
  { id: 'v500', title: '₹500 Mega Voucher', description: 'Top-tier reward for eco champions', points_required: 4500, category: 'voucher', icon: 'Crown' },
]

const initialClaimed = [
  { id: 'c1', title: '₹100 Shopping Voucher', code: 'ECO-8X2K1Q', date: '10 Sep 2026', points: 950 },
  { id: 'c2', title: 'Plant a Tree', code: 'ECO-TREE42', date: '28 Aug 2026', points: 300 },
]

function TierCard({ tier, balance, onRedeem, index }) {
  const Icon = ICONS[tier.icon] ?? Gift
  const affordable = balance >= tier.points_required
  const pct = Math.min(100, Math.round((balance / tier.points_required) * 100))
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className={`glass-premium card-highlight relative overflow-hidden rounded-3xl p-5 sm:p-6 ${
        affordable ? '' : 'opacity-95'
      }`}
    >
      {!affordable && (
        <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-white/60">
          <Lock size={11} /> Upcoming
        </span>
      )}
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg ${
        affordable ? 'from-amber-300 to-orange-500 shadow-orange-500/25' : 'from-white/10 to-white/5'
      }`}>
        <Icon size={22} className={affordable ? 'text-white' : 'text-white/40'} />
      </div>
      <p className="mt-4 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-300/70">{tier.category}</p>
      <h3 className="mt-1 text-base font-black text-white sm:text-lg">{tier.title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-emerald-50/55 sm:text-sm">{tier.description}</p>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, delay: 0.2 + index * 0.07, ease: 'easeOut' }}
          className={`h-full rounded-full ${affordable ? 'bg-gradient-to-r from-amber-300 to-emerald-400' : 'bg-emerald-400/60'}`}
        />
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-sm font-black tabular-nums text-amber-200">{tier.points_required.toLocaleString('en-IN')} pts</span>
        {affordable ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => onRedeem(tier)}
            className="btn-shine rounded-xl bg-gradient-to-r from-amber-300 to-orange-400 px-5 py-2 text-xs font-black text-orange-950 shadow-lg shadow-orange-500/25"
          >
            Redeem
          </motion.button>
        ) : (
          <span className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-[11px] font-bold text-white/50">
            {(tier.points_required - balance).toLocaleString('en-IN')} pts to go
          </span>
        )}
      </div>
    </motion.div>
  )
}

export default function Rewards() {
  const [balance, setBalance] = useState(2450)
  const [tiers, setTiers] = useState(TIERS)
  const [claimed, setClaimed] = useState(initialClaimed)
  const [toast, setToast] = useState(null)

  const flash = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2400)
  }

  const toClaimed = (ledger) =>
    ledger
      .filter((e) => e.kind === 'redeem')
      .map((e) => ({
        id: e.id,
        title: e.description,
        code: `ECO-${e.id.slice(-6).toUpperCase()}`,
        date: new Date(e.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        points: -e.points,
      }))

  // Real data when logged in (falls back to demo content offline)
  useEffect(() => {
    if (!getToken()) return
    ;(async () => {
      try {
        const cat = await api.catalog()
        if (cat.tiers?.length) setTiers(cat.tiers)
        setBalance(cat.balance)
        const rw = await api.rewards()
        const live = toClaimed(rw.ledger)
        if (live.length) setClaimed(live)
      } catch {
        /* keep demo data */
      }
    })()
  }, [])

  const redeem = async (tier) => {
    if (balance < tier.points_required) return
    if (getToken()) {
      try {
        await api.redeem(tier.points_required, tier.title)
        const rw = await api.rewards()
        setBalance(rw.balance)
        const live = toClaimed(rw.ledger)
        if (live.length) setClaimed(live)
        flash(`🎉 ${tier.title} claimed!`)
        return
      } catch (err) {
        flash(err.message || 'Redeem failed')
        return
      }
    }
    setBalance((b) => b - tier.points_required)
    setClaimed((prev) => [
      { id: `c${Date.now()}`, title: tier.title, code: `ECO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, date: 'Today', points: tier.points_required },
      ...prev,
    ])
    flash(`🎉 ${tier.title} claimed! Code sent to your email`)
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 lg:px-12">
      {/* Balance hero */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="glass-premium card-highlight relative overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl" aria-hidden />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
              <Gift size={14} /> Rewards
            </p>
            <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">Turn points into green goodies 🌱</h1>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 px-6 py-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 shadow-lg">
              <Coins size={22} className="text-white" />
            </span>
            <span>
              <span className="block text-3xl font-black tabular-nums text-white">{balance.toLocaleString('en-IN')}</span>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-200/70">pts balance</span>
            </span>
          </div>
        </div>
      </motion.div>

      {/* Tabs (URL-driven) */}
      <nav className="mt-6 flex gap-2" aria-label="Rewards sections">
        {[
          { to: '/rewards', end: true, label: 'Available & Upcoming', icon: LayoutGrid },
          { to: '/rewards/claimed', label: `Claimed (${claimed.length})`, icon: History },
        ].map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `relative flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition ${
                isActive ? 'text-emerald-950' : 'border border-white/10 bg-white/[0.05] text-white/65 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="rewards-tab"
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
          <Route
            index
            element={
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {tiers.map((t, i) => (
                  <TierCard key={t.id} tier={t} balance={balance} onRedeem={redeem} index={i} />
                ))}
              </div>
            }
          />
          <Route
            path="claimed"
            element={
              <div className="space-y-2.5">
                <AnimatePresence initial={false}>
                  {claimed.map((c) => (
                    <motion.div
                      key={c.id}
                      layout
                      initial={{ opacity: 0, x: -18 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15">
                        <CheckCircle2 size={20} className="text-emerald-300" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-black text-white">{c.title}</p>
                        <p className="text-xs text-emerald-100/50">
                          {c.date} • Code <span className="font-mono font-bold text-emerald-200">{c.code}</span>
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-[11px] font-black tabular-nums text-white/60">
                        −{c.points.toLocaleString('en-IN')} pts
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {claimed.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-white/50">
                    Nothing claimed yet — redeem your first reward above 🎁
                  </p>
                )}
              </div>
            }
          />
          <Route path="*" element={
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tiers.map((t, i) => (
                <TierCard key={t.id} tier={t} balance={balance} onRedeem={redeem} index={i} />
              ))}
            </div>
          } />
        </Routes>
      </div>

      {/* Toast */}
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
    </div>
  )
}
