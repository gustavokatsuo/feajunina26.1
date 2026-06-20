import { useState, useEffect, useRef } from 'react'
import { useGame } from '../context/GameContext'

const HOLES        = 9
const DURATION     = 30   // segundos
const CORN_UP_MS   = 1100 // quanto tempo o milho fica visível
const SPAWN_SLOW   = 850  // ms entre spawns nos primeiros 20s
const SPAWN_FAST   = 500  // ms nos últimos 10s
const PTS_HIT      = 15

export default function WhackGame() {
  const { state, dispatch } = useGame()

  const [display, setDisplay] = useState(Array(HOLES).fill('idle'))
  const [score, setScore]     = useState(0)
  const [hits, setHits]       = useState(0)
  const [timeLeft, setTimeLeft] = useState(DURATION)
  const [phase, setPhase]     = useState('idle')  // idle | running | done

  // Refs para não capturar state stale nos timers
  const holeState   = useRef(Array(HOLES).fill('idle'))
  const holeTimers  = useRef(Array(HOLES).fill(null))
  const spawnRef    = useRef(null)
  const countRef    = useRef(null)
  const speedPhase  = useRef('slow')

  // Limpa tudo ao desmontar
  useEffect(() => () => stopAll(), [])

  function stopAll() {
    clearInterval(spawnRef.current)
    clearInterval(countRef.current)
    holeTimers.current.forEach((t) => t && clearTimeout(t))
  }

  function bringDown(i) {
    if (holeState.current[i] !== 'up') return
    holeState.current[i] = 'idle'
    setDisplay((prev) => {
      const next = [...prev]
      next[i] = 'idle'
      return next
    })
  }

  function spawn() {
    const idleHoles = holeState.current
      .map((s, i) => (s === 'idle' ? i : -1))
      .filter((i) => i >= 0)
    if (idleHoles.length === 0) return
    const pick = idleHoles[Math.floor(Math.random() * idleHoles.length)]
    holeState.current[pick] = 'up'
    setDisplay((prev) => {
      const next = [...prev]
      next[pick] = 'up'
      return next
    })
    holeTimers.current[pick] = setTimeout(() => bringDown(pick), CORN_UP_MS)
  }

  function startSpawn(ms) {
    clearInterval(spawnRef.current)
    spawnRef.current = setInterval(spawn, ms)
  }

  function start() {
    holeState.current  = Array(HOLES).fill('idle')
    holeTimers.current = Array(HOLES).fill(null)
    speedPhase.current = 'slow'
    setDisplay(Array(HOLES).fill('idle'))
    setScore(0)
    setHits(0)
    setTimeLeft(DURATION)
    setPhase('running')

    startSpawn(SPAWN_SLOW)

    countRef.current = setInterval(() => {
      setTimeLeft((t) => {
        const next = t - 1

        // Acelera nos últimos 10 segundos
        if (next === 10 && speedPhase.current === 'slow') {
          speedPhase.current = 'fast'
          startSpawn(SPAWN_FAST)
        }

        if (next <= 0) {
          stopAll()
          setPhase('done')
          return 0
        }
        return next
      })
    }, 1000)
  }

  function handleHit(i) {
    if (phase !== 'running') return
    if (holeState.current[i] !== 'up') return

    clearTimeout(holeTimers.current[i])
    holeTimers.current[i] = null
    holeState.current[i] = 'hit'

    setHits((h) => h + 1)
    setScore((s) => s + PTS_HIT)
    setDisplay((prev) => {
      const next = [...prev]
      next[i] = 'hit'
      return next
    })

    setTimeout(() => {
      holeState.current[i] = 'idle'
      setDisplay((prev) => {
        const next = [...prev]
        next[i] = 'idle'
        return next
      })
    }, 280)
  }

  function finish() {
    dispatch({
      type: 'ADD_SCORE',
      payload: { playerId: state.currentPlayer.id, game: 'whack-a-mole', score },
    })
    dispatch({ type: 'SET_SCREEN', payload: { screen: 'roulette' } })
  }

  if (phase === 'done') {
    const msg =
      hits >= 25 ? '🌽 Mãos de ninja!'
      : hits >= 15 ? '👍 Boa velocidade!'
      : '💪 Os milhos escaparam!'
    return (
      <div className="game-end">
        <div className="game-end-icon">🌽</div>
        <h2 className="subtitle">Bate no Milho!</h2>
        <p style={{ color: 'var(--brown)', margin: 0 }}>{hits} milhos batidos</p>
        <div className="final-score">{score} pts</div>
        <p className="final-msg">{msg}</p>
        <button className="btn btn-success btn-lg" onClick={finish}>
          Finalizar ✓
        </button>
      </div>
    )
  }

  const timerPct = (timeLeft / DURATION) * 100
  const urgent   = timeLeft <= 10

  return (
    <div className="whack-game">
      <div className="whack-header">
        <span>🌽 {hits} acertos</span>
        <span className={urgent ? 'timer-urgent' : ''}>⏱ {timeLeft}s</span>
        <span>⭐ {score} pts</span>
      </div>

      <div className="timer-track">
        <div
          className="timer-fill"
          style={{
            width: `${timerPct}%`,
            background: urgent ? 'var(--red)' : 'var(--green)',
            transition: 'width 1s linear, background 0.3s',
          }}
        />
      </div>

      {phase === 'idle' ? (
        <div className="whack-start">
          <p className="whack-desc">
            🌽 Bata nos milhos antes que fujam!<br />
            <small>Nos últimos 10s eles ficam mais rápidos!</small>
          </p>
          <button className="btn btn-primary btn-lg" onClick={start}>
            Começar!
          </button>
        </div>
      ) : (
        <div className="whack-grid">
          {display.map((hState, i) => (
            <div key={i} className="hole" onClick={() => handleHit(i)}>
              <div className={`corn corn-${hState}`}>🌽</div>
              <div className="hole-ground" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
