import { createContext, useContext, useReducer, useEffect } from 'react'

const GameContext = createContext(null)

const initialState = {
  players: [],
  currentPlayer: null,
  currentGame: null,
  screen: 'register',
}

const STORAGE_KEY = 'feajunina_state'

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return initialState
    const parsed = JSON.parse(saved)
    // Sempre volta pra tela de cadastro ao reabrir
    return { ...initialState, ...parsed, screen: 'register', currentPlayer: null }
  } catch {
    return initialState
  }
}

function gameReducer(state, action) {
  switch (action.type) {
    case 'ADD_PLAYER': {
      const newPlayer = {
        id: Date.now(),
        name: action.payload.name.trim(),
        scores: [],
      }
      return { ...state, players: [...state.players, newPlayer] }
    }

    case 'REMOVE_PLAYER': {
      return {
        ...state,
        players: state.players.filter((p) => p.id !== action.payload.id),
      }
    }

    case 'SET_CURRENT_PLAYER': {
      const player = state.players.find((p) => p.id === action.payload.id) ?? null
      return { ...state, currentPlayer: player }
    }

    case 'SET_GAME': {
      return { ...state, currentGame: action.payload.game }
    }

    case 'ADD_SCORE': {
      const { playerId, game, score } = action.payload
      const updatedPlayers = state.players.map((p) => {
        if (p.id !== playerId) return p
        return { ...p, scores: [...p.scores, { game, score, at: Date.now() }] }
      })
      return { ...state, players: updatedPlayers }
    }

    case 'SET_SCREEN': {
      return { ...state, screen: action.payload.screen }
    }

    case 'RESET_SCORES': {
      return {
        ...state,
        players: state.players.map((p) => ({ ...p, scores: [] })),
      }
    }

    default:
      return state
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ players: state.players }))
  }, [state.players])

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used inside GameProvider')
  return ctx
}
