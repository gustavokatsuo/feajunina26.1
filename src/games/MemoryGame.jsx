import { useState } from 'react'
import { useGame } from '../context/GameContext'

const SYMBOLS = ['🌽', '🤠', '🎪', '🎆', '⭐', '🎵', '🍬', '🌙']

function createDeck() {
  return [...SYMBOLS, ...SYMBOLS]
    .sort(() => Math.random() - 0.5)
    .map((sym, i) => ({ id: i, sym, flipped: false, matched: false }))
}

export default function MemoryGame() {
  const { state, dispatch } = useGame()

  const [cards, setCards] = useState(createDeck)
  const [open, setOpen] = useState([])    // IDs das cartas viradas (máx 2)
  const [moves, setMoves] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [done, setDone] = useState(false)
  const [locked, setLocked] = useState(false)

  const matchedPairs = cards.filter((c) => c.matched).length / 2

  function flip(id) {
    if (locked) return
    if (open.includes(id)) return
    const card = cards.find((c) => c.id === id)
    if (!card || card.matched) return

    const next = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c))

    if (open.length === 0) {
      setCards(next)
      setOpen([id])
      return
    }

    // Segunda carta virada
    const [firstId] = open
    const firstSym = cards.find((c) => c.id === firstId).sym
    setCards(next)
    setOpen([])
    setMoves((m) => m + 1)

    if (firstSym === card.sym) {
      // Par encontrado!
      const withMatch = next.map((c) =>
        c.id === firstId || c.id === id ? { ...c, matched: true, flipped: false } : c
      )
      setCards(withMatch)
      if (withMatch.every((c) => c.matched)) {
        setTimeout(() => setDone(true), 500)
      }
    } else {
      // Errou — vira de volta
      setMistakes((m) => m + 1)
      setLocked(true)
      setTimeout(() => {
        setCards((prev) =>
          prev.map((c) =>
            c.id === firstId || c.id === id ? { ...c, flipped: false } : c
          )
        )
        setLocked(false)
      }, 900)
    }
  }

  function finish() {
    const score = Math.max(50, 600 - mistakes * 40)
    dispatch({
      type: 'ADD_SCORE',
      payload: { playerId: state.currentPlayer.id, game: 'memory', score },
    })
    dispatch({ type: 'SET_SCREEN', payload: { screen: 'roulette' } })
  }

  if (done) {
    const score = Math.max(50, 600 - mistakes * 40)
    const msg =
      mistakes === 0 ? '🌟 Memória perfeita!'
      : mistakes <= 3 ? '👍 Muito bom!'
      : mistakes <= 7 ? '😊 Bom jogo!'
      : '💪 Continue treinando!'

    return (
      <div className="game-end">
        <div className="game-end-icon">🃏</div>
        <h2 className="subtitle">Memória Concluída!</h2>
        <p style={{ color: 'var(--brown)', margin: 0 }}>
          {moves} tentativas &middot; {mistakes} erros
        </p>
        <div className="final-score">{score} pts</div>
        <p className="final-msg">{msg}</p>
        <button className="btn btn-success btn-lg" onClick={finish}>
          Finalizar ✓
        </button>
      </div>
    )
  }

  return (
    <div className="memory-game">
      <div className="memory-stats">
        <span>🃏 Pares: {matchedPairs}/{SYMBOLS.length}</span>
        <span>❌ Erros: {mistakes}</span>
      </div>

      <div className="memory-grid">
        {cards.map((card) => (
          <div
            key={card.id}
            className={`memory-card ${card.flipped ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
            onClick={() => flip(card.id)}
          >
            <div className="card-inner">
              <div className="card-front">🎉</div>
              <div className="card-back">{card.sym}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
