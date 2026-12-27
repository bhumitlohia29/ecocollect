import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Package,
  Newspaper,
  Wine,
  Wrench,
  Cpu,
  Leaf,
  MapPin,
  CalendarDays,
  Clock,
  Weight,
  Camera,
  X,
  UploadCloud,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  Truck,
  Navigation,
  ImagePlus,
} from 'lucide-react'
import { api, getToken } from '../utils/api.js'

const wasteTypes = [
  { id: 'plastic', icon: Package, label: 'Plastic', pts: 30, hint: 'Bottles, covers', gradient: 'from-sky-400 to-cyan-600' },
  { id: 'paper', icon: Newspaper, label: 'Paper', pts: 20, hint: 'Newspaper, boxes', gradient: 'from-amber-300 to-yellow-600' },
  { id: 'glass', icon: Wine, label: 'Glass', pts: 25, hint: 'Bottles, jars', gradient: 'from-teal-300 to-emerald-600' },
  { id: 'metal', icon: Wrench, label: 'Metal', pts: 50, hint: 'Cans, scrap', gradient: 'from-slate-300 to-slate-600' },
  { id: 'ewaste', icon: Cpu, label: 'E-waste', pts: 80, hint: 'Phones, batteries', gradient: 'from-violet-400 to-purple-600' },
  { id: 'organic', icon: Leaf, label: 'Organic', pts: 15, hint: 'Food, garden', gradient: 'from-lime-400 to-green-600' },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
}

// Deterministic confetti particles (no extra dependency)
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  angle: (i / 18) * Math.PI * 2 + (i % 3) * 0.2,
  dist: 90 + ((i * 37) % 70),
  size: 5 + ((i * 13) % 5),
  color: ['#34d399', '#fbbf24', '#2dd4bf', '#a7f3d0', '#f59e0b'][i % 5],
  delay: (i % 6) * 0.04,
}))

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

function SectionLabel({ n, icon: Icon, children, right }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-100/60">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-400/15 text-[11px] font-black text-emerald-300">{n}</span>
        <Icon size={14} className="text-emerald-300/80" />
        {children}
      </p>
      {right}
    </div>
  )
}

export default function CreatePickup() {
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [type, setType] = useState('plastic')
  const [weight, setWeight] = useState(5)
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [time, setTime] = useState('16:00')
  const [address, setAddress] = useState('')
  const [photos, setPhotos] = useState([]) // { file, url, name }
  const [dragging, setDragging] = useState(false)
  const [locating, setLocating] = useState(false)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const activeType = wasteTypes.find((w) => w.id === type)
  const estPts = weight * (activeType?.pts ?? 30)
  const progressSteps = [
    true,
    weight >= 1,
    Boolean(date && time),
    photos.length > 0,
    address.trim().length > 5,
  ]
  const progress = Math.round((progressSteps.filter(Boolean).length / progressSteps.length) * 100)

  const addFiles = (files) => {
    const imgs = Array.from(files || []).filter((f) => f.type.startsWith('image/')).slice(0, 4 - photos.length)
    if (!imgs.length) return
    setPhotos((prev) => [...prev, ...imgs.map((f) => ({ file: f, url: URL.createObjectURL(f), name: f.name }))].slice(0, 4))
  }

  const useMyLocation = () => {
    setLocating(true)
    setTimeout(() => {
      setAddress('221, 5th Main, Koramangala, Bengaluru 560095')
      setLocating(false)
    }, 800)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setSubmitError('')
    try {
      // 1 — upload photos (skip when offline / not logged in → demo mode)
      let photoUrl = ''
      if (photos.length > 0 && getToken()) {
        const urls = []
        for (const p of photos) {
          if (!p.file) continue
          const r = await api.upload(p.file)
          if (r?.url) urls.push(r.url)
        }
        photoUrl = urls[0] || ''
      }
      // 2 — create the pickup request
      try {
        await api.createPickup({
          waste_type: type,
          estimated_weight: weight,
          location: { address, lat: null, lng: null },
          preferred_date: date,
          preferred_time: time,
          photo_url: photoUrl,
        })
      } catch (err) {
        if (!err.offline && err.status !== 401) throw err
        // offline or guest → demo success
      }
      setDone(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setSubmitError(err.message || 'Could not schedule pickup')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 lg:py-12">
      {/* ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 -z-0 h-[320px] w-[520px] -translate-x-1/2 rounded-full bg-emerald-500/12 blur-[120px]" aria-hidden />

      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm font-semibold text-emerald-300/80 transition hover:text-emerald-200"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <motion.div variants={container} initial="hidden" animate="show" className="relative">
        <motion.div variants={fadeUp}>
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-bold text-emerald-200">
            <Truck size={14} /> Free doorstep pickup
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
            Create Pickup{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">Request</span>
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-emerald-50/60">
            Tell us what you are recycling — earn <span className="font-bold text-emerald-300">~{estPts} pts</span> for this pickup.
          </p>
          {/* premium progress */}
          <div className="mt-4 overflow-hidden rounded-full border border-white/10 bg-white/[0.06] p-1">
            <div className="h-2 overflow-hidden rounded-full bg-black/30">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300"
                initial={false}
                animate={{ width: `${progress}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 22 }}
              />
            </div>
            <p className="mt-1.5 px-1 text-[11px] font-semibold text-emerald-100/50">{progress}% complete — photos + address boost partner trust</p>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {done ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="relative mt-6 overflow-hidden rounded-3xl border border-emerald-300/25 bg-emerald-400/10 p-8 text-center backdrop-blur-xl sm:p-10"
            >
              {/* confetti burst */}
              {CONFETTI.map((c, i) => (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                  animate={{ x: Math.cos(c.angle) * c.dist, y: Math.sin(c.angle) * c.dist - 34, opacity: 0, scale: 0.4, rotate: 200 }}
                  transition={{ duration: 1.2, delay: 0.25 + c.delay, ease: 'easeOut' }}
                  className="pointer-events-none absolute left-1/2 top-24 rounded-[2px]"
                  style={{ width: c.size, height: c.size * 0.6, background: c.color }}
                  aria-hidden
                />
              ))}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.1 }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400 shadow-xl shadow-emerald-500/30"
              >
                <CheckCircle2 size={32} className="text-emerald-950" />
              </motion.div>
              <h2 className="mt-5 text-2xl font-black text-white">Pickup scheduled! 🎉</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-emerald-50/65">
                {weight} kg {activeType?.label} • {date} at {time}. {photos.length > 0 && `${photos.length} photo${photos.length > 1 ? 's' : ''} attached. `}
                You will earn ~{estPts} pts.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 px-7 py-3 text-sm font-bold text-emerald-950 transition hover:brightness-110"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => {
                    setDone(false)
                    setPhotos([])
                  }}
                  className="rounded-2xl border border-white/15 bg-white/5 px-7 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Book Another
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              variants={container}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, y: -12 }}
              onSubmit={handleSubmit}
              className="mt-6 space-y-5"
            >
              {/* 1 — Waste type */}
              <motion.div variants={fadeUp} className="glass-premium card-highlight rounded-3xl p-5 sm:p-6">
                <SectionLabel n="1" icon={Package} right={<span className="text-[11px] font-bold text-emerald-300">{activeType?.pts} pts/kg</span>}>
                  Waste type
                </SectionLabel>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {wasteTypes.map((w) => {
                    const selected = type === w.id
                    return (
                      <motion.button
                        key={w.id}
                        type="button"
                        onClick={() => setType(w.id)}
                        whileHover={{ y: -4, scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        className={`group relative overflow-hidden rounded-2xl border p-3.5 text-left transition-colors ${
                          selected
                            ? 'border-emerald-300/60 bg-emerald-400/15 shadow-lg shadow-emerald-500/10'
                            : 'border-white/10 bg-black/20 hover:border-emerald-300/30 hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${w.gradient} shadow-md transition-transform group-hover:scale-110 group-hover:-rotate-6`}>
                          <w.icon size={19} className="text-white" />
                        </div>
                        <p className="mt-2.5 text-sm font-bold text-white">{w.label}</p>
                        <p className="truncate text-[11px] text-emerald-100/50">{w.hint}</p>
                        {selected && (
                          <motion.span
                            layoutId="waste-check"
                            className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400"
                          >
                            <CheckCircle2 size={14} className="text-emerald-950" />
                          </motion.span>
                        )}
                      </motion.button>
                    )
                  })}
                </div>
              </motion.div>

              {/* 2 — Weight */}
              <motion.div variants={fadeUp} className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl sm:p-6">
                <SectionLabel
                  n="2"
                  icon={Weight}
                  right={<span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-black text-emerald-200">{weight} kg • ~{estPts} pts</span>}
                >
                  Approx. weight
                </SectionLabel>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={1}
                    max={50}
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-gradient-to-r from-emerald-500/60 to-emerald-300/40 accent-emerald-400"
                    aria-label="Weight in kg"
                  />
                  <div className="flex w-20 shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-black/30 px-2.5 py-2">
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={weight}
                      onChange={(e) => setWeight(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
                      className="w-full bg-transparent text-center text-sm font-black text-white focus:outline-none"
                      aria-label="Weight value"
                    />
                    <span className="text-[11px] font-bold text-white/40">kg</span>
                  </div>
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] font-medium text-white/35"><span>1 kg</span><span>50 kg</span></div>
              </motion.div>

              {/* 3 — Date & time */}
              <motion.div variants={fadeUp} className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl sm:p-6">
                <SectionLabel n="3" icon={CalendarDays}>Date & time</SectionLabel>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-black/25 px-4 py-1 transition focus-within:border-emerald-300/50">
                    <CalendarDays size={17} className="shrink-0 text-emerald-300/70" />
                    <input
                      type="date"
                      required
                      value={date}
                      min={new Date().toISOString().slice(0, 10)}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-transparent py-3 text-sm font-semibold text-white [color-scheme:dark] focus:outline-none"
                    />
                  </label>
                  <label className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-black/25 px-4 py-1 transition focus-within:border-emerald-300/50">
                    <Clock size={17} className="shrink-0 text-emerald-300/70" />
                    <input
                      type="time"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full bg-transparent py-3 text-sm font-semibold text-white [color-scheme:dark] focus:outline-none"
                    />
                  </label>
                </div>
              </motion.div>

              {/* 4 — Photos */}
              <motion.div variants={fadeUp} className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl sm:p-6">
                <SectionLabel n="4" icon={Camera} right={<span className="text-[11px] text-white/40">{photos.length}/4</span>}>
                  Waste photos
                </SectionLabel>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileRef.current?.click()}
                  onKeyDown={(e) => e.key === 'Enter' && fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragging(true)
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragging(false)
                    addFiles(e.dataTransfer.files)
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                    dragging ? 'border-emerald-300 bg-emerald-400/10' : 'border-white/15 bg-black/20 hover:border-emerald-300/40 hover:bg-emerald-400/5'
                  }`}
                >
                  <motion.div animate={dragging ? { scale: 1.15, y: -4 } : { scale: 1, y: 0 }} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15">
                    {dragging ? <UploadCloud size={24} className="text-emerald-300" /> : <ImagePlus size={24} className="text-emerald-300" />}
                  </motion.div>
                  <p className="mt-3 text-sm font-bold text-white">
                    {dragging ? 'Drop photos here' : 'Drag & drop or tap to upload'}
                  </p>
                  <p className="mt-1 text-xs text-emerald-50/50">PNG / JPG up to 4 photos — helps partners verify</p>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => {
                      addFiles(e.target.files)
                      e.target.value = ''
                    }}
                  />
                </div>

                <AnimatePresence>
                  {photos.length > 0 && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {photos.map((p, i) => (
                          <motion.div
                            key={p.url}
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ delay: i * 0.05 }}
                            className="group relative aspect-square overflow-hidden rounded-2xl border border-white/10"
                          >
                            <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 transition group-hover:opacity-100" />
                            <button
                              type="button"
                              onClick={() => setPhotos((prev) => prev.filter((_, j) => j !== i))}
                              className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-red-500"
                              aria-label="Remove photo"
                            >
                              <X size={15} />
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* 5 — Location */}
              <motion.div variants={fadeUp} className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl sm:p-6">
                <SectionLabel
                  n="5"
                  icon={MapPin}
                  right={
                    <button
                      type="button"
                      onClick={useMyLocation}
                      disabled={locating}
                      className="flex items-center gap-1 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-400/20 disabled:opacity-60"
                    >
                      {locating ? <Loader2 size={12} className="animate-spin" /> : <Navigation size={12} />}
                      {locating ? 'Locating…' : 'Use my location'}
                    </button>
                  }
                >
                  Pickup location
                </SectionLabel>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat / Street / Area / City"
                  className="w-full resize-none rounded-2xl border border-white/10 bg-black/25 p-4 text-sm text-white placeholder:text-white/30 focus:border-emerald-300/50 focus:outline-none"
                />
                {/* Map placeholder */}
                <div className="relative mt-3 h-36 overflow-hidden rounded-2xl border border-white/10 bg-[#06281a]">
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(52,211,153,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(52,211,153,0.12)_1px,transparent_1px)] bg-[size:28px_28px]" aria-hidden />
                  <div className="absolute left-1/4 top-1/3 h-20 w-40 -rotate-12 rounded-full bg-emerald-500/20 blur-2xl" aria-hidden />
                  {/* fake roads */}
                  <div className="absolute left-0 top-1/2 h-[3px] w-full bg-emerald-100/15" aria-hidden />
                  <div className="absolute left-1/2 top-0 h-full w-[3px] bg-emerald-100/15" aria-hidden />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>
                      <MapPin size={30} className="fill-emerald-400/30 text-emerald-300" />
                    </motion.div>
                    <p className="mt-1.5 max-w-[220px] truncate px-3 text-[11px] font-semibold text-emerald-100/70">
                      {address || 'Your pickup pin will appear here'}
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Submit */}
              <motion.div variants={fadeUp} className="pb-4">
                <AnimatePresence>
                  {submitError && (
                    <motion.p
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mb-3 rounded-xl border border-red-300/30 bg-red-400/10 px-4 py-2.5 text-xs font-bold text-red-200"
                    >
                      {submitError}
                    </motion.p>
                  )}
                </AnimatePresence>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  disabled={loading}
                  className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 py-4 text-base font-black text-emerald-950 shadow-xl shadow-emerald-500/25 transition disabled:opacity-80"
                >
                  {loading && (
                    <motion.span
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      animate={{ x: ['-100%', '100%'] }}
                      transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                      aria-hidden
                    />
                  )}
                  {loading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" /> Scheduling pickup…
                    </>
                  ) : (
                    <>
                      <Truck size={20} /> Confirm Pickup • ~{estPts} pts
                    </>
                  )}
                </motion.button>
                <p className="mt-2.5 text-center text-[11px] text-emerald-50/40">
                  By confirming you agree to keep waste segregated & ready at the slot.
                </p>
              </motion.div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
