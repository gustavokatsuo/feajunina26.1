import { GameProvider, useGame } from './context/GameContext'
import RegisterPage from './pages/RegisterPage'
import RoulettePage from './pages/RoulettePage'
import GamePage from './pages/GamePage'
import RankingPage from './pages/RankingPage'

const SCREEN_MAP = {
  register: RegisterPage,
  roulette: RoulettePage,
  game: GamePage,
  ranking: RankingPage,
}

function Router() {
  const { state } = useGame()
  const Screen = SCREEN_MAP[state.screen] ?? RegisterPage
  return <Screen />
}

export default function App() {
  return (
    <GameProvider>
      <div className="app">
        <Router />
      </div>
    </GameProvider>
  )
}
