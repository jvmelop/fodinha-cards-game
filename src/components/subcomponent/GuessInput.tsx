'use client'
import React, { useState } from 'react'
import { Button } from 'react-bootstrap'

interface Props {
  handleSubmit: (guess: number) => void
}

const GuessInput = ({ handleSubmit }: Props) => {
  const [guess, setGuess] = useState(0)

  return (
    <div className="guess-input-container">
      <span>How many hands you gonna do this round?</span>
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
