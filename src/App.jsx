import { useState, useEffect, useRef } from 'react'

function calculateRisk({ filesChanged, linesAdded, hoursSinceLastDeploy, isFridayAfternoon }) {
  let score = 0

  // Files changed: 0-35 points
  if (filesChanged <= 1) score += 5
  else if (filesChanged <= 5) score += 15
  else if (filesChanged <= 15) score += 25
  else if (filesChanged <= 30) score += 32
  else score += 35

  // Lines added: 0-35 points
  if (linesAdded <= 10) score += 3
  else if (linesAdded <= 50) score += 10
  else if (linesAdded <= 200) score += 20
  else if (linesAdded <= 500) score += 30
  else score += 35

  // Time since last deploy: 0-30 points (stale = riskier)
  if (hoursSinceLastDeploy <= 2) score += 5
  else if (hoursSinceLastDeploy <= 24) score += 10
  else if (hoursSinceLastDeploy <= 72) score += 18
  else if (hoursSinceLastDeploy <= 168) score += 24
  else score += 30

  // Friday afternoon override
  if (isFridayAfternoon) {
    score = Math.max(score, 95)
  }

  return Math.min(100, score)
}

function getRiskLevel(score, isFridayAfternoon) {
  if (isFridayAfternoon && score >= 95) {
    return {
      label: "FRIDAY DEPLOY??",
      emoji: "💀",
      color: "from-purple-500 via-pink-500 to-red-500",
      textColor: "text-white",
      barColor: "bg-gradient-to-r from-purple-500 via-pink-500 to-red-500",
      bgColor: "from-purple-950 via-pink-950 to-slate-900",
      message: "It's Friday... but hey, YOLO! 🚀",
      subMessage: "Your on-call rotation is about to hate you. Weekend warriors unite!",
      glowClass: "glow-red",
    }
  }
  if (score < 20) return {
    label: "All Clear",
    emoji: "✅",
    color: "from-emerald-400 to-green-500",
    textColor: "text-emerald-400",
    barColor: "bg-gradient-to-r from-emerald-400 to-green-500",
    bgColor: "from-slate-900 to-emerald-950",
    message: "Ship it! 🚢",
    subMessage: "Smooth sailing. Go for launch.",
    glowClass: "glow-green",
  }
  if (score < 40) return {
    label: "Low Risk",
    emoji: "🟢",
    color: "from-green-400 to-teal-500",
    textColor: "text-green-400",
    barColor: "bg-gradient-to-r from-green-400 to-teal-500",
    bgColor: "from-slate-900 to-teal-950",
    message: "Looks good. Deploy away.",
    subMessage: "Just double-check your tests ran.",
    glowClass: "glow-green",
  }
  if (score < 60) return {
    label: "Moderate Risk",
    emoji: "🟡",
    color: "from-yellow-400 to-orange-400",
    textColor: "text-yellow-400",
    barColor: "bg-gradient-to-r from-yellow-400 to-orange-400",
    bgColor: "from-slate-900 to-yellow-950",
    message: "Proceed with caution.",
    subMessage: "Have a rollback plan ready.",
    glowClass: "",
  }
  if (score < 80) return {
    label: "High Risk",
    emoji: "🟠",
    color: "from-orange-500 to-red-500",
    textColor: "text-orange-400",
    barColor: "bg-gradient-to-r from-orange-500 to-red-500",
    bgColor: "from-slate-900 to-orange-950",
    message: "Are you sure about this?",
    subMessage: "Maybe wait for tomorrow morning.",
    glowClass: "",
  }
  return {
    label: "DANGER ZONE",
    emoji: "🔴",
    color: "from-red-500 to-rose-600",
    textColor: "text-red-400",
    barColor: "bg-gradient-to-r from-red-500 to-rose-600",
    bgColor: "from-slate-900 to-red-950",
    message: "DO NOT DEPLOY.",
    subMessage: "Step away from the keyboard. Close the laptop. Walk away slowly.",
    glowClass: "glow-red",
  }
}

function NumberInput({ label, sublabel, value, onChange, min = 0, max, step = 1, icon }) {
  return (
    <div className="group flex flex-col gap-2">
      <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 uppercase tracking-wider">
        <span className="text-lg">{icon}</span>
        {label}
      </label>
      {sublabel && <p className="text-xs text-slate-500 -mt-1">{sublabel}</p>}
      <div className="relative">
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Math.max(min, Number(e.target.value)))}
          className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3 text-white text-lg font-mono
            focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30
            transition-all duration-200 hover:border-slate-500
            [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => onChange(value + step)}
            className="text-slate-400 hover:text-white transition-colors text-xs leading-none px-1"
          >▲</button>
          <button
            type="button"
            onClick={() => onChange(Math.max(min, value - step))}
            className="text-slate-400 hover:text-white transition-colors text-xs leading-none px-1"
          >▼</button>
        </div>
      </div>
    </div>
  )
}

function RiskBar({ score, barColor, isFridayAfternoon }) {
  const barRef = useRef(null)
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    setAnimated(false)
    const t = setTimeout(() => setAnimated(true), 50)
    return () => clearTimeout(t)
  }, [score])

  return (
    <div className="w-full">
      <div className="relative h-8 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
        {/* Background gradient track */}
        <div className="absolute inset-0 opacity-20 bg-gradient-to-r from-emerald-500 via-yellow-500 to-red-500" />
        {/* Fill bar */}
        <div
          ref={barRef}
          className={`absolute left-0 top-0 h-full rounded-full transition-all duration-1000 ease-out ${barColor} ${isFridayAfternoon ? 'animate-pulse' : ''}`}
          style={{ width: animated ? `${score}%` : '0%' }}
        />
        {/* Score label inside bar */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-bold text-sm drop-shadow-lg tracking-wider">
            {score}/100
          </span>
        </div>
      </div>
      {/* Tick marks */}
      <div className="flex justify-between mt-1 px-1">
        {[0, 20, 40, 60, 80, 100].map(tick => (
          <span key={tick} className="text-xs text-slate-600 font-mono">{tick}</span>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [filesChanged, setFilesChanged] = useState(3)
  const [linesAdded, setLinesAdded] = useState(50)
  const [hoursSinceLastDeploy, setHoursSinceLastDeploy] = useState(24)
  const [isFridayAfternoon, setIsFridayAfternoon] = useState(false)

  const score = calculateRisk({ filesChanged, linesAdded, hoursSinceLastDeploy, isFridayAfternoon })
  const risk = getRiskLevel(score, isFridayAfternoon)

  return (
    <div className={`min-h-screen bg-gradient-to-br ${risk.bgColor} transition-all duration-700 flex items-center justify-center p-4`}>
      {/* Background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br ${risk.color} opacity-10 blur-3xl transition-all duration-700`} />
        <div className={`absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-tr ${risk.color} opacity-10 blur-3xl transition-all duration-700`} />
      </div>

      <div className="relative w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="float inline-block mb-3">
            <span className="text-6xl">{isFridayAfternoon ? '💀' : '🚀'}</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">
            Should I Deploy?
          </h1>
          <p className="text-slate-400 mt-2 text-sm">The only deployment risk calculator you'll ever need</p>
        </div>

        {/* Main card */}
        <div className={`relative rounded-3xl border bg-slate-900/80 backdrop-blur-xl p-8 shadow-2xl transition-all duration-500
          ${isFridayAfternoon ? 'border-pink-500/50 glow-red' : 'border-slate-700/50'}`}>

          {/* Inputs */}
          <div className="grid grid-cols-1 gap-5 mb-6">
            <NumberInput
              label="Files Changed"
              sublabel="How many files are in this diff?"
              icon="📁"
              value={filesChanged}
              onChange={setFilesChanged}
              min={0}
              max={9999}
            />
            <NumberInput
              label="Lines Added"
              sublabel="Total lines added + modified"
              icon="📝"
              value={linesAdded}
              onChange={setLinesAdded}
              min={0}
              max={99999}
            />
            <NumberInput
              label="Hours Since Last Deploy"
              sublabel="How long has it been since production was last touched?"
              icon="⏱️"
              value={hoursSinceLastDeploy}
              onChange={setHoursSinceLastDeploy}
              min={0}
              max={8760}
              step={1}
            />
          </div>

          {/* Friday checkbox */}
          <label className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-300 mb-6
            ${isFridayAfternoon
              ? 'border-pink-500 bg-pink-950/50 shadow-lg shadow-pink-500/20'
              : 'border-slate-700 bg-slate-800/50 hover:border-slate-500'}`}>
            <div className="relative">
              <input
                type="checkbox"
                checked={isFridayAfternoon}
                onChange={e => setIsFridayAfternoon(e.target.checked)}
                className="sr-only"
              />
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200
                ${isFridayAfternoon ? 'bg-pink-500 border-pink-500' : 'border-slate-500 bg-slate-800'}`}>
                {isFridayAfternoon && (
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </div>
            <div className="flex-1">
              <span className={`font-bold text-base transition-colors duration-200 ${isFridayAfternoon ? 'text-pink-300' : 'text-slate-200'}`}>
                Is it Friday after 3pm?
              </span>
              <p className={`text-xs mt-0.5 transition-colors duration-200 ${isFridayAfternoon ? 'text-pink-400' : 'text-slate-500'}`}>
                You absolute daredevil.
              </p>
            </div>
            <span className={`text-2xl transition-all duration-300 ${isFridayAfternoon ? 'animate-bounce' : 'opacity-40'}`}>
              {isFridayAfternoon ? '💣' : '🕒'}
            </span>
          </label>

          {/* Risk score display */}
          <div className={`rounded-2xl border p-6 transition-all duration-500
            ${isFridayAfternoon ? 'border-pink-500/30 bg-pink-950/20' : 'border-slate-700/50 bg-slate-800/30'}`}>

            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Risk Score</p>
                <div className="flex items-center gap-3">
                  <span className={`text-5xl font-black transition-all duration-500 ${risk.textColor}`}>
                    {score}
                  </span>
                  <div>
                    <span className="text-2xl">{risk.emoji}</span>
                    <p className={`text-sm font-bold ${risk.textColor}`}>{risk.label}</p>
                  </div>
                </div>
              </div>
            </div>

            <RiskBar score={score} barColor={risk.barColor} isFridayAfternoon={isFridayAfternoon} />
          </div>

          {/* Verdict */}
          <div className={`mt-5 rounded-2xl p-5 text-center transition-all duration-500
            ${isFridayAfternoon
              ? 'rainbow-bg'
              : `bg-gradient-to-r ${risk.color} bg-opacity-20`}`}>
            <p className="text-white text-2xl font-black drop-shadow-lg">{risk.message}</p>
            <p className={`text-sm mt-1 ${isFridayAfternoon ? 'text-white/80' : 'text-white/70'}`}>
              {risk.subMessage}
            </p>
          </div>
        </div>

        {/* Score breakdown */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { label: 'Files', value: filesChanged, max: 30, emoji: '📁' },
            { label: 'Lines', value: linesAdded, max: 500, emoji: '📝' },
            { label: 'Staleness', value: `${hoursSinceLastDeploy}h`, max: null, emoji: '⏱️' },
          ].map(({ label, value, max, emoji }) => (
            <div key={label} className="rounded-2xl bg-slate-900/60 border border-slate-800 px-3 py-3 text-center backdrop-blur">
              <span className="text-lg">{emoji}</span>
              <p className="text-white font-bold text-sm mt-1">{value}{max ? `/${max}` : ''}</p>
              <p className="text-slate-500 text-xs">{label}</p>
            </div>
          ))}
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          Not responsible for production incidents. Deploy at your own risk. ☕
        </p>
      </div>
    </div>
  )
}
