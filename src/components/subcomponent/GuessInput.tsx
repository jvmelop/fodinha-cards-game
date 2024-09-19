'use client'
import React, { useEffect, useState } from 'react'
import { Button } from 'react-bootstrap'

interface Props {
  handleSubmit: (guess: number) => void
}

const GuessInput = ({ handleSubmit }: Props) => {
  const [guess, setGuess] = useState(0)

  useEffect(() => {
    if (guess < 0) setGuess(0)
    if (guess > 10) setGuess(10)
  }, [guess])

  return (
    <div className="guess-input-container">
      <span>Set your target</span>
      <input
        className="w-100 h-100"
        type="number"
        min={0}
        max={10}
        value={guess}
        onChange={(e) => setGuess(parseInt(e.target.value))}
      />
      <Button size="sm" type="submit" onClick={() => handleSubmit(guess)}>
        Enviar
      </Button>
    </div>
  )
}

export default GuessInput
