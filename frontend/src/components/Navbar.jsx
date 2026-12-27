import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Leaf, Menu, X, Home, Sprout, Gift, LogIn, Bell, CheckCheck } from 'lucide-react'
import { api, getToken } from '../utils/api.js'

const links = [
  { label: 'Home', to: '/', type: 'route', icon: Home },
  { label: 'How it Works', to: '/#how-it-works', href: '/#how-it-works', type: 'anchor', hash: '#how-it-works', icon: Sprout },
  { label: 'Rewards', to: '/rewards', type: 'route', icon: Gift },
  { label: 'Login', to: '/login', type: 'route', icon: LogIn },
]

function isActiveLink(link, pathname, hash) {
  if (link.type === 'route' && link.to === '/') return pathname === '/' && !hash
  if (link.type === 'route') return pathname === link.to
  // anchor links: active when on home + matching hash
  if (link.type === 'anchor') return pathname === '/' && hash === link.hash
  return false
}

function NavUnderline({ active }) {
  return (
    <>
      {/* hover underline */}
      <span
        aria-hidden
        className="absolute -bottom-1.5 left-0 h-[2px] w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-emerald-300 to-green-400 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      />
      {/* active: soft pill + glowing underline that slides */}
      {active && (
        <>
          <motion.span
            aria-hidden
            layoutId="nav-active-pill"
            className="absolute -inset-x-3 -inset-y-1.5 -z-10 rounded-full border border-emerald-300/20 bg-emerald-400/10"
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
          />
          <motion.span
            aria-hidden
            layoutId="nav-active-underline"
            className="absolute -bottom-1.5 left-0 h-[2px] w-full rounded-full bg-gradient-to-r from-emerald-300 to-green-400 shadow-[0_0_12px_rgba(52,211,153,0.7)]"
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
          />
        </>
      )}
    </>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [notifs, setNotifs] = useState([])
  const [bellOpen, setBellOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const unread = notifs.filter((n) => !n.read).length

  const refreshNotifs = async () => {
    if (!getToken()) {
      setNotifs([])
      return
    }
    try {
      setNotifs(await api.myNotifications())
    } catch {
      /* offline → keep silent */
    }
  }

  const openBell = () => {
    setBellOpen((v) => !v)
    refreshNotifs()
  }

  const markOne = async (id) => {
    try {
      await api.markRead(id)
    } catch {
      /* demo mode */
    }
    setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menus + poll notifications
  useEffect(() => {
    setOpen(false)
    setBellOpen(false)
  }, [pathname, hash])

  useEffect(() => {
    refreshNotifs()
    const t = setInterval(refreshNotifs, 60000)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <motion.header
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`sticky top-0 z-50 w-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        scrolled
          ? 'border-b border-white/10 bg-[#04120c]/80 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.7)] backdrop-blur-xl saturate-150'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8 lg:px-12">
        {/* Logo */}
        <Link to="/" className="group flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: -12, scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 shadow-lg shadow-emerald-500/30"
          >
            <Leaf size={22} className="text-white" />
          </motion.div>
          <span className="text-lg font-extrabold tracking-tight text-white">
            Eco<span className="text-emerald-400">Collect</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => {
            const active = isActiveLink(link, pathname, hash)
            const cls = `group relative py-1 text-sm font-semibold transition-colors duration-200 ${
              active ? 'text-emerald-300' : 'text-emerald-50/70 hover:text-white'
            }`
            return link.type === 'route' ? (
              <Link key={link.label} to={link.to} className={cls}>
                {link.label}
                <NavUnderline active={active} />
              </Link>
            ) : (
              <a key={link.label} href={link.href} className={cls}>
                {link.label}
                <NavUnderline active={active} />
              </a>
            )
          })}
        </div>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            onClick={openBell}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-emerald-100/80 transition hover:bg-emerald-400/15 hover:text-white"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-black text-amber-950 shadow">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
          <motion.button
            whileHover={{ scale: 1.05, y: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            onClick={() => navigate('/create-pickup')}
            className="btn-shine rounded-xl bg-gradient-to-r from-emerald-300 via-emerald-400 to-green-500 px-5 py-2.5 text-sm font-bold text-emerald-950 shadow-[0_12px_36px_-10px_rgba(52,211,153,0.6)] transition hover:brightness-110"
          >
            Request Pickup
          </motion.button>
        </div>

        {/* Mobile bell + toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={openBell}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-emerald-100/80 transition hover:bg-white/10"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-black text-amber-950 shadow">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
          <button
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition hover:bg-white/10"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Notifications dropdown */}
      <AnimatePresence>
        {bellOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-4 top-[calc(100%+8px)] z-50 rounded-2xl border border-white/10 bg-[#06281a]/95 p-3 shadow-2xl backdrop-blur-2xl sm:left-auto sm:right-8 sm:w-96"
          >
            <div className="flex items-center justify-between px-2 pb-2">
              <p className="text-sm font-black text-white">Notifications {unread > 0 && `(${unread})`}</p>
              <CheckCheck size={16} className="text-emerald-300/60" />
            </div>
            <div className="max-h-80 space-y-1.5 overflow-y-auto">
              {notifs.length === 0 && (
                <p className="rounded-xl bg-white/[0.04] px-4 py-6 text-center text-xs text-white/50">
                  No notifications yet 🔔
                </p>
              )}
              {notifs.slice(0, 8).map((n) => (
                <button
                  key={n.id}
                  onClick={() => markOne(n.id)}
                  className={`block w-full rounded-xl border px-4 py-3 text-left transition ${
                    n.read ? 'border-transparent bg-white/[0.03]' : 'border-emerald-300/20 bg-emerald-400/10'
                  }`}
                >
                  <p className="flex items-center gap-2 text-xs font-black text-white">
                    {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300" />}
                    <span className="truncate">{n.title}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-emerald-50/60">{n.message}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden border-b border-white/10 bg-[#04120c]/95 backdrop-blur-xl md:hidden"
          >
            <div className="space-y-1 px-5 pb-5 pt-1">
              {links.map((link, i) => {
                const active = isActiveLink(link, pathname, hash)
                const Icon = link.icon
                const cls = `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? 'border border-emerald-300/25 bg-emerald-400/15 text-emerald-200'
                    : 'border border-transparent text-emerald-50/70 hover:bg-white/5 hover:text-white'
                }`
                const inner = (
                  <>
                    <Icon size={17} className={active ? 'text-emerald-300' : ''} />
                    {link.label}
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                    )}
                  </>
                )
                return (
                  <motion.div
                    key={link.label}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    {link.type === 'route' ? (
                      <Link to={link.to} className={cls} onClick={() => setOpen(false)}>
                        {inner}
                      </Link>
                    ) : (
                      <a href={link.href} className={cls} onClick={() => setOpen(false)}>
                        {inner}
                      </a>
                    )}
                  </motion.div>
                )
              })}
              <motion.button
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                onClick={() => {
                  setOpen(false)
                  navigate('/create-pickup')
                }}
                className="mt-3 w-full rounded-xl bg-gradient-to-r from-emerald-400 to-green-500 py-3 text-sm font-bold text-emerald-950"
              >
                Request Pickup
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
