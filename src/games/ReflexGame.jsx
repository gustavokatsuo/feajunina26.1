import { useState, useEffect, useRef } from 'react'
import { useGame } from '../context/GameContext'

const ROUNDS = 5
const MIN_DELAY = 1200  // ms mínimo antes de aparecer o alvo
const MAX_DELAY = 3800
const MAX_REACT  = 1500 // acima disso = 0 pts nessa rodada

function calcPts(ms) {
  if (ms >= MAX_REACT) return 0
  return Math.max(0, Math.round(200 * (1 - ms / MAX_REACT)))
}

export default function ReflexGame() {
  const { state, dispatch } = useGame()

  const [phase, setPhase]     = useState('idle')      // idle | waiting | ready | result | done
  const [round, setRound]     = useState(0)
  const [roundLog, setRoundLog] = useState([])         // { ms: number|null, early: boolean }
  const [lastMs, setLastMs]   = useState(null)
  const [tooEarly, setTooEarly] = useState(false)
  const [score, setScore]     = useState(0)

  const startedAt = useRef(null)
  const timer     = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  function startRound() {
    setTooEarly(false)
    setLastMs(null)
    setPhase('waiting')
    const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY)
    timer.current = setTimeout(() => {
      startedAt.current = Date.now()
      setPhase('ready')
    }, delay)
  }

  function scheduleNext(currentRound) {
    timer.current = setTimeout(() => {
      if (currentRound + 1 >= ROUNDS) {
        setPhase('done')
      } else {
        setRound(currentRound + 1)
        startRound()
      }
    }, 1400)
  }

  function handleClick() {
    if (phase === 'idle' || phase === 'result' || phase === 'done') return

    if (phase === 'waiting') {
      clearTimeout(timer.current)
      setTooEarly(true)
      setRoundLog((r) => [...r, { ms: null, early: true }])
      setPhase('result')
      scheduleNext(round)
      return
    }

    if (phase === 'ready') {
      const ms = Date.now() - startedAt.current
      const pts = calcPts(ms)
      setLastMs(ms)
      setScore((s) => s + pts)
      setRoundLog((r) => [...r, { ms, early: false }])
      setPhase('result')
      scheduleNext(round)
    }
  }

  function finish() {
    dispatch({
      type: 'ADD_SCORE',
      payload: { playerId: state.currentPlayer.id, game: 'reflex', score },
    })
    dispatch({ type: 'SET_SCREEN', payload: { screen: 'roulette' } })
  }

  if (phase === 'done') {
    const validMs = roundLog.filter((r) => !r.early).map((r) => r.ms)
    const avg = validMs.length
      ? Math.round(validMs.reduce((a, b) => a + b, 0) / validMs.length)
      : null
    const msg =
      !avg        ? '😅 Treina mais o reflexo!'
      : avg < 350 ? '⚡ Reflexos de ninja!'
      : avg < 650 ? '👍 Muito bom!'
      :              '💪 Continue treinando!'

    return (
      <div className="game-end">
        <div className="game-end-icon">⚡</div>
        <h2 className="subtitle">Reflexo Concluído!</h2>
        {avg && (
          <p style={{ color: 'var(--brown)', margin: 0 }}>
            Tempo médio: {avg}ms
          </p>
        )}
        <div className="final-score">{score} pts</div>
        <p className="final-msg">{msg}</p>
        <button className="btn btn-success btn-lg" onClick={finish}>
          Finalizar ✓
        </button>
      </div>
    )
  }

  return (
    <div className="reflex-game">
      <div className="reflex-header">
        <span>Rodada {round + 1}/{ROUNDS}</span>
        <span>Pontos: {score}</span>
      </div>

      <div className={`reflex-arena reflex-${phase}`} onClick={handleClick}>
        {phase === 'idle' && (
          <div className="reflex-content">
            <p className="reflex-emoji">⚡</p>
            <p className="reflex-msg reflex-dark">Teste seus reflexos!</p>
            <button
              className="btn btn-primary btn-lg"
              onClick={(e) => { e.stopPropagation(); startRound() }}
            >
              Começar
            </button>
          </div>
        )}

        {phase === 'waiting' && (
          <div className="reflex-content">
            <p className="reflex-emoji">👀</p>
            <p className="reflex-msg">Aguarde...</p>
            <p className="reflex-hint">Não clique ainda!</p>
          </div>
        )}

        {phase === 'ready' && (
          <div className="reflex-content">
            <p className="reflex-emoji reflex-bounce">🌽</p>
            <p className="reflex-msg">CLIQUE AGORA!</p>
          </div>
        )}

        {phase === 'result' && (
          <div className="reflex-content">
            {tooEarly ? (
              <>
                <p className="reflex-emoji">😅</p>
                <p className="reflex-msg reflex-dark">Cedo demais!</p>
                <p className="reflex-pts reflex-miss">+0 pts</p>
              </>
            ) : (
              <>
                <p className="reflex-emoji">⚡</p>
                <p className="reflex-time">{lastMs}ms</p>
                <p className="reflex-pts">+{calcPts(lastMs)} pts</p>
              </>
            )}
          </div>
        )}
      </div>

      <div className="reflex-dots">
        {Array.from({ length: ROUNDS }, (_, i) => {
          const log = roundLog[i]
          const cls =
            log === undefined
              ? i === round ? 'dot-current' : ''
              : log.early ? 'dot-early' : 'dot-done'
          return <div key={i} className={`reflex-dot ${cls}`} />
        })}
      </div>
    </div>
  )
}
