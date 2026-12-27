import { motion } from 'framer-motion'
import { User, ClipboardList, Truck, Recycle, Coins } from 'lucide-react'

const NODES = [
  { Icon: User, label: 'User' },
  { Icon: ClipboardList, label: 'Request' },
  { Icon: Truck, label: 'Collector' },
  { Icon: Recycle, label: 'Recycle' },
  { Icon: Coins, label: 'Reward' },
]

export default function ProgressPath() {
  return (
    <div className="glass-premium card-highlight rounded-3xl px-4 py-6 sm:px-8" aria-label="Pickup journey">
      <div className="relative">
        {/* track */}
        <div className="absolute left-[10%] right-[10%] top-6 h-[3px] rounded-full bg-white/10" aria-hidden />
        {/* drawn progress line */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ originX: 0 }}
          className="absolute left-[10%] right-[10%] top-6 h-[3px] rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300"
          aria-hidden
        />
        {/* travelling dot */}
        <motion.span
          animate={{ left: ['10%', '90%'] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-6 z-10 block h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,0.9)]"
          aria-hidden
        />
        {/* nodes */}
        <div className="relative flex justify-between">
          {NODES.map((n, i) => (
            <motion.div
              key={n.label}
              initial={{ opacity: 0, scale: 0.5, y: 10 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: 0.25 + i * 0.3, type: 'spring', stiffness: 300, damping: 18 }}
              className="flex w-14 flex-col items-center gap-2 sm:w-20"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/25 bg-[#06281a] shadow-lg shadow-emerald-950/40">
                <n.Icon size={21} className={i === NODES.length - 1 ? 'text-amber-300' : 'text-emerald-300'} />
              </span>
              <span className="text-center text-[10px] font-bold text-emerald-50/70 sm:text-xs">{n.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
