"use client"
import React, { useEffect, useState } from "react"
import { Button } from "react-bootstrap"

interface Props {
  max: number
  handleSubmit: (guess: number) => void
}

const GuessInput = ({ max, handleSubmit }: Props) => {
  const [guess, setGuess] = useState(0)

  useEffect(() => {
    if (guess < 0) setGuess(0)
    if (guess > max) setGuess(max)
  }, [guess, max])

  return (
    <div className="guess-input-container">
      <span>Set your target</span>
      <input
        className="w-100 h-100"
        type="number"
        min={0}
        max={max}
        value={guess}
        onChange={(e) => {
          const nextGuess = Number.parseInt(e.target.value, 10)
          setGuess(Number.isSafeInteger(nextGuess) ? nextGuess : 0)
        }}
      />
      <Button size="sm" type="submit" onClick={() => handleSubmit(guess)}>
        Enviar
      </Button>
    </div>
  )
}

export default GuessInput
