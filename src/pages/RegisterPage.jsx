import { useState } from 'react'
import { useGame } from '../context/GameContext'
import Bandeirinhas from '../components/Bandeirinhas'

export default function RegisterPage() {
  const { state, dispatch } = useGame()
  const [name, setName] = useState('')

  function handleAdd(e) {
    e.preventDefault()
    if (!name.trim()) return
    dispatch({ type: 'ADD_PLAYER', payload: { name } })
    setName('')
  }

  function handleRemove(id) {
    dispatch({ type: 'REMOVE_PLAYER', payload: { id } })
  }

  function handleStart() {
    if (state.players.length === 0) return
    dispatch({ type: 'SET_SCREEN', payload: { screen: 'roulette' } })
  }

  return (
    <div className="page register-page">
      <Bandeirinhas />
      <h1 className="title">🎪 Festa Junina</h1>
      <h2 className="subtitle">Cadastro de Jogadores</h2>

      <form onSubmit={handleAdd} className="register-form">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nome do jogador..."
          maxLength={30}
          className="input"
        />
        <button type="submit" className="btn btn-primary">+ Adicionar</button>
      </form>

      <ul className="player-list">
        {state.players.map((p) => (
          <li key={p.id} className="player-item">
            <span>🤠 {p.name}</span>
            <button onClick={() => handleRemove(p.id)} className="btn btn-danger btn-sm">
              Remover
            </button>
          </li>
        ))}
      </ul>

      {state.players.length > 0 && (
        <button onClick={handleStart} className="btn btn-success btn-lg">
          Começar a Festa! 🎉
        </button>
      )}
      <Bandeirinhas />
    </div>
  )
}
