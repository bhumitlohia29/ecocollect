import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Package, Truck, Coins, Leaf, ArrowRight, ShieldCheck, Gift } from 'lucide-react'
import Hero from '../components/Hero.jsx'
import FeatureCard from '../components/FeatureCard.jsx'
import TruckAnimation from '../components/TruckAnimation.jsx'
import ProgressPath from '../components/ProgressPath.jsx'

const features = [
  {
    icon: Package,
    title: 'List Waste in Seconds',
    description: 'Snap, categorize and weigh your recyclables — plastic, e-waste, paper, metal and more.',
    points: 50,
    accent: 'from-emerald-400 to-teal-600',
  },
  {
    icon: Truck,
    title: 'Doorstep Pickup',
    description: 'Verified green partners collect from your home on your schedule. Live tracking included.',
    points: 100,
    accent: 'from-green-400 to-emerald-600',
  },
  {
    icon: Coins,
    title: 'Earn Green Points',
    description: 'Get rewarded per kg recycled. Redeem for cash, vouchers and exclusive eco goodies.',
    points: 500,
    accent: 'from-amber-300 to-orange-500',
  },
  {
    icon: Leaf,
    title: 'Track CO₂ Impact',
    description: 'See exactly how much landfill and carbon you save with every single pickup.',
    points: null,
    accent: 'from-teal-400 to-green-600',
  },
  {
    icon: ShieldCheck,
    title: '100% Verified Recyclers',
    description: 'Every partner is audited for zero-landfill, ethical recycling compliance.',
    points: null,
    accent: 'from-cyan-400 to-teal-600',
  },
  {
    icon: Gift,
    title: 'Rewards Marketplace',
    description: 'Redeem points across 50+ brands, UPI cashout, and donation to green causes.',
    points: 250,
    accent: 'from-lime-400 to-emerald-600',
  },
]

export default function Home() {
  const [demoPhase, setDemoPhase] = useState(0)
  const demoSteps = [
    { icon: Truck, title: 'Truck arrives', desc: 'Verified partner reaches your doorstep on schedule.' },
    { icon: Package, title: 'Waste loaded', desc: 'Bags are weighed and loaded in seconds.' },
    { icon: Coins, title: 'Points earned', desc: '+50 pts credited instantly to your wallet.' },
  ]
  const activeStep = Math.min(demoPhase, 2)

  return (
    <div className="bg-[#04120c]">
      <Hero />

      {/* Features / How it works */}
      <section id="how-it-works" className="relative mx-auto w-full max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">How it works</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
            Recycling that <span className="bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">pays you back</span>
          </h2>
          <p className="mt-3 text-sm text-emerald-50/60 sm:text-base">
            Three simple steps. Zero hassle. Real rewards for doing right by the planet.
          </p>
        </motion.div>

        {/* Journey path */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-10"
        >
          <ProgressPath />
        </motion.div>

        {/* Live truck demo + synced steps */}
        <div className="mt-5 grid items-stretch gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <TruckAnimation onPhase={setDemoPhase} />
          <div className="flex flex-col gap-3">
            {demoSteps.map((s, i) => {
              const active = activeStep === i
              return (
                <motion.div
                  key={s.title}
                  animate={{
                    scale: active ? 1.02 : 1,
                    opacity: active ? 1 : 0.65,
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className={`flex flex-1 items-center gap-4 rounded-3xl border p-4 backdrop-blur-xl sm:p-5 ${
                    active
                      ? 'border-emerald-300/40 bg-emerald-400/10 shadow-lg shadow-emerald-500/10'
                      : 'border-white/10 bg-white/[0.04]'
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br transition-all ${
                      active ? 'from-emerald-300 to-green-500 shadow-lg shadow-emerald-500/30' : 'from-white/10 to-white/5'
                    }`}
                  >
                    <s.icon size={22} className={active ? 'text-emerald-950' : 'text-emerald-200/60'} />
                  </span>
                  <span>
                    <span className="block text-sm font-black text-white sm:text-base">
                      {i + 1}. {s.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-emerald-50/60 sm:text-sm">{s.desc}</span>
                  </span>
                  {active && (
                    <motion.span
                      layoutId="demo-step-glow"
                      className="ml-auto h-2 w-2 shrink-0 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(52,211,153,1)]"
                    />
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <FeatureCard key={f.title} {...f} index={i} />
          ))}
        </div>

        <motion.div
          id="rewards"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-12 flex scroll-mt-24 flex-col items-center justify-between gap-5 rounded-3xl border border-emerald-300/20 bg-gradient-to-r from-emerald-500/15 via-green-500/10 to-teal-400/10 p-8 backdrop-blur-xl sm:flex-row"
        >
          <div>
            <h3 className="text-xl font-extrabold text-white sm:text-2xl">Ready for your first pickup?</h3>
            <p className="mt-1 text-sm text-emerald-50/60">It takes under a minute — earn 100 bonus points today.</p>
          </div>
          <Link
            to="/create-pickup"
            className="group flex shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 px-7 py-3.5 font-bold text-emerald-950 shadow-xl shadow-emerald-500/25 transition hover:brightness-110"
          >
            Get Started
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </section>
    </div>
  )
}
