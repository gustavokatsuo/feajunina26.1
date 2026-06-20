import { useGame } from '../context/GameContext'
import { GAMES } from '../data/games'
import Bandeirinhas from '../components/Bandeirinhas'
import QuizGame from '../games/QuizGame'
import MemoryGame from '../games/MemoryGame'
import ReflexGame from '../games/ReflexGame'
import WhackGame from '../games/WhackGame'

const GAME_COMPONENTS = {
  quiz: QuizGame,
  memory: MemoryGame,
  reflex: ReflexGame,
  'whack-a-mole': WhackGame,
}

export default function GamePage() {
  const { state, dispatch } = useGame()

  const meta = GAMES.find((g) => g.id === state.currentGame)
  const GameComponent = GAME_COMPONENTS[state.currentGame]

  return (
    <div className="page game-page">
      <Bandeirinhas />

      {meta && (
        <h2 className="subtitle" style={{ color: meta.color }}>
          {meta.emoji} {meta.label}
        </h2>
      )}

      {GameComponent ? (
        <GameComponent />
      ) : (
        <div className="placeholder-text">
          🚧 Jogo ainda não implementado
          <br />
          <button
            className="btn btn-secondary"
            style={{ marginTop: '1rem' }}
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: { screen: 'roulette' } })}
          >
            ← Voltar à Roleta
          </button>
        </div>
      )}
    </div>
  )
}
