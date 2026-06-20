import { useState, useRef } from 'react'
import { useGame } from '../context/GameContext'
import { GAMES } from '../data/games'
import Bandeirinhas from '../components/Bandeirinhas'

const R = 110
const CX = 130
const CY = 130
const SEG = 360 / GAMES.length // 90°

function toCartesian(angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) }
}

function slicePath(i) {
  const start = toCartesian(i * SEG)
  const end = toCartesian((i + 1) * SEG)
  return `M ${CX} ${CY} L ${start.x} ${start.y} A ${R} ${R} 0 0 1 ${end.x} ${end.y} Z`
}

function labelPos(i) {
  const rad = (((i + 0.5) * SEG - 90) * Math.PI) / 180
  const r = R * 0.62
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) }
}

export default function RoulettePage() {
  const { state, dispatch } = useGame()

  const [playerId, setPlayerId] = useState(
    state.players.length === 1 ? state.players[0].id : null
  )
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState(null)

  const pendingGame = useRef(null)
  const isSpinning = useRef(false)

  function spin() {
    if (isSpinning.current || !playerId) return

    const targetIdx = Math.floor(Math.random() * GAMES.length)
    pendingGame.current = GAMES[targetIdx]

    // Calcula rotação final para o centro do segmento alvo parar sob o ponteiro (topo)
    const targetAngle = targetIdx * SEG + SEG / 2
    const targetRemainder = (360 - targetAngle + 360) % 360
    const currentRemainder = rotation % 360
    const extra = (targetRemainder - currentRemainder + 360) % 360
    const newRotation = rotation + 5 * 360 + extra

    setResult(null)
    isSpinning.current = true
    setSpinning(true)
    setRotation(newRotation)
  }

  function onTransitionEnd() {
    if (!isSpinning.current) return
    isSpinning.current = false
    setSpinning(false)
    setResult(pendingGame.current)
    dispatch({ type: 'SET_GAME', payload: { game: pendingGame.current.id } })
    dispatch({ type: 'SET_CURRENT_PLAYER', payload: { id: playerId } })
  }

  function goPlay() {
    dispatch({ type: 'SET_SCREEN', payload: { screen: 'game' } })
  }

  return (
    <div className="page roulette-page">
      <Bandeirinhas />
      <h2 className="subtitle">🎡 Roleta dos Jogos</h2>

      {state.players.length > 1 && (
        <div className="player-selector">
          <p className="selector-label">Quem vai jogar?</p>
          <div className="player-chips">
            {state.players.map((p) => (
              <button
                key={p.id}
                className={`chip ${playerId === p.id ? 'chip-active' : ''}`}
                onClick={() => !spinning && setPlayerId(p.id)}
                disabled={spinning}
              >
                🤠 {p.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="wheel-wrapper">
        <div className="wheel-pointer">▼</div>
        <div
          className="wheel-spin"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning
              ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)'
              : 'none',
          }}
          onTransitionEnd={onTransitionEnd}
        >
          <svg width="260" height="260" viewBox="0 0 260 260">
            {GAMES.map((game, i) => {
              const lp = labelPos(i)
              return (
                <g key={game.id}>
                  <path
                    d={slicePath(i)}
                    fill={game.color}
                    stroke="white"
                    strokeWidth="3"
                  />
                  <text
                    x={lp.x}
                    y={lp.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="30"
                  >
                    {game.emoji}
                  </text>
                </g>
              )
            })}
            {/* Hub central */}
            <circle cx={CX} cy={CY} r="18" fill="#5d3a1a" />
            <circle cx={CX} cy={CY} r="8" fill="#f1c40f" />
          </svg>
        </div>
      </div>

      {!result && (
        <button
          className="btn btn-primary btn-lg"
          onClick={spin}
          disabled={spinning || !playerId}
        >
          {spinning ? 'Girando...' : 'Girar! 🎲'}
        </button>
      )}

      {result && (
        <div className="result-card" style={{ borderColor: result.color }}>
          <span className="result-emoji">{result.emoji}</span>
          <strong className="result-label">{result.label}</strong>
          <p className="result-desc">{result.description}</p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <button className="btn btn-success btn-lg" onClick={goPlay}>
              Jogar! 🎉
            </button>
            <button className="btn btn-primary" onClick={spin}>
              Girar de Novo
            </button>
          </div>
        </div>
      )}

      <div className="roulette-nav">
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: { screen: 'register' } })}
        >
          ← Jogadores
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: { screen: 'ranking' } })}
        >
          🏆 Ranking
        </button>
      </div>

      <Bandeirinhas />
    </div>
  )
}
