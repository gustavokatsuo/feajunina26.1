import { useState, useEffect, useRef } from 'react'
import { useGame } from '../context/GameContext'
import { QUIZ_QUESTIONS } from '../data/quizQuestions'

const TOTAL = 6
const TIME_PER_Q = 10
const PTS_CORRECT = 100
const PTS_TIME_BONUS = 50

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5)
}

export default function QuizGame() {
  const { state, dispatch } = useGame()

  const [questions] = useState(() => shuffle(QUIZ_QUESTIONS).slice(0, TOTAL))
  const [qIndex, setQIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [timeLeft, setTimeLeft] = useState(TIME_PER_Q)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const timerRef = useRef(null)
  const timeLeftRef = useRef(TIME_PER_Q)
  const lockedRef = useRef(false)

  const question = questions[qIndex]

  useEffect(() => {
    if (done) return
    lockedRef.current = false
    timeLeftRef.current = TIME_PER_Q
    setTimeLeft(TIME_PER_Q)
    setSelected(null)

    timerRef.current = setInterval(() => {
      timeLeftRef.current -= 1
      setTimeLeft(timeLeftRef.current)
      if (timeLeftRef.current <= 0) {
        clearInterval(timerRef.current)
        if (!lockedRef.current) {
          lockedRef.current = true
          setSelected('timeout')
          setTimeout(advance, 1500)
        }
      }
    }, 1000)

    return () => clearInterval(timerRef.current)
  }, [qIndex, done])

  function handleSelect(opt) {
    if (lockedRef.current) return
    lockedRef.current = true
    clearInterval(timerRef.current)

    setSelected(opt)

    if (opt === question.answer) {
      const bonus = Math.round((timeLeftRef.current / TIME_PER_Q) * PTS_TIME_BONUS)
      setScore((s) => s + PTS_CORRECT + bonus)
    }

    setTimeout(advance, 1500)
  }

  function advance() {
    if (qIndex + 1 >= TOTAL) {
      setDone(true)
    } else {
      setQIndex((i) => i + 1)
    }
  }

  function finish() {
    dispatch({
      type: 'ADD_SCORE',
      payload: { playerId: state.currentPlayer.id, game: 'quiz', score },
    })
    dispatch({ type: 'SET_SCREEN', payload: { screen: 'roulette' } })
  }

  if (done) {
    const max = TOTAL * (PTS_CORRECT + PTS_TIME_BONUS)
    const pct = Math.round((score / max) * 100)
    const msg =
      pct >= 80 ? '🌟 Você é craque no assunto!' :
      pct >= 50 ? '👍 Bom resultado!' :
                  '💪 Continue estudando a cultura junina!'

    return (
      <div className="game-end">
        <div className="game-end-icon">🤔</div>
        <h2 className="subtitle">Quiz Concluído!</h2>
        <div className="final-score">{score} pts</div>
        <p className="final-msg">{msg}</p>
        <button className="btn btn-success btn-lg" onClick={finish}>
          Finalizar ✓
        </button>
      </div>
    )
  }

  const timerPct = (timeLeft / TIME_PER_Q) * 100
  const urgent = timeLeft <= 3

  return (
    <div className="quiz-game">
      <div className="quiz-header">
        <span className="quiz-counter">Pergunta {qIndex + 1}/{TOTAL}</span>
        <span className={`quiz-timer ${urgent ? 'timer-urgent' : ''}`}>⏱ {timeLeft}s</span>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${((qIndex) / TOTAL) * 100}%` }}
        />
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

      <p className="quiz-question">{question.question}</p>

      <div className="quiz-options">
        {question.options.map((opt) => {
          let cls = 'quiz-option'
          if (selected !== null) {
            if (opt === question.answer) cls += ' option-correct'
            else if (opt === selected) cls += ' option-wrong'
          }
          return (
            <button
              key={opt}
              className={cls}
              onClick={() => handleSelect(opt)}
              disabled={selected !== null}
            >
              {opt}
            </button>
          )
        })}
      </div>

      <div className="quiz-score-inline">Pontuação: <strong>{score}</strong></div>
    </div>
  )
}
