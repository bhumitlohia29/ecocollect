import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'

export default function FeatureCard({ icon: Icon, title, description, points, index = 0, accent = 'from-emerald-400 to-teal-600' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.12, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6, scale: 1.015 }}
      className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl transition-colors hover:border-emerald-300/30"
    >
      {/* hover glow */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-emerald-400/10 blur-3xl transition-opacity opacity-0 group-hover:opacity-100" />

      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} shadow-lg`}>
        <Icon size={22} className="text-white" />
      </div>

      <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-emerald-50/60">{description}</p>

      <div className="mt-5 flex items-center justify-between">
        {points ? (
          <span className="rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-200">
            +{points} pts
          </span>
        ) : (
          <span />
        )}
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-emerald-200 transition group-hover:border-emerald-300/40 group-hover:bg-emerald-400/20">
          <ArrowUpRight size={17} />
        </span>
      </div>
    </motion.div>
  )
}
