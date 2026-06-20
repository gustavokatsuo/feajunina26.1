import { useGame } from '../context/GameContext'
import Bandeirinhas from '../components/Bandeirinhas'

function totalScore(player) {
  return player.scores.reduce((sum, s) => sum + s.score, 0)
}

export default function RankingPage() {
  const { state, dispatch } = useGame()

  const ranked = [...state.players].sort((a, b) => totalScore(b) - totalScore(a))

  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="page ranking-page">
      <Bandeirinhas />
      <h2 className="subtitle">🏆 Ranking Geral</h2>

      <ol className="ranking-list">
        {ranked.map((p, i) => (
          <li key={p.id} className={`ranking-item rank-${i + 1}`}>
            <span className="rank-medal">{medals[i] ?? `${i + 1}.`}</span>
            <span className="rank-name">{p.name}</span>
            <span className="rank-score">{totalScore(p)} pts</span>
          </li>
        ))}
      </ol>

      <div className="ranking-actions">
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: { screen: 'roulette' } })}
        >
          Jogar de Novo
        </button>
        <button
          className="btn btn-danger"
          onClick={() => {
            dispatch({ type: 'RESET_SCORES' })
            dispatch({ type: 'SET_SCREEN', payload: { screen: 'register' } })
          }}
        >
          Reiniciar Tudo
        </button>
      </div>
      <Bandeirinhas />
    </div>
  )
}
