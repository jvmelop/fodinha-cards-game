import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import { Container } from 'react-bootstrap'
import '../assets/CardGameBoard.css'
import useGame from '../hooks/useGame'

const CardGameBoard = () => {
  const { gameState } = useGame()

  const { gameID } = useParams()

  const [playerNames, setPlayerNames] = useState<string[]>([])

  useEffect(() => {
    if (!gameState) return setPlayerNames([])

    const names = [gameState.player, ...gameState.opponents].sort((p1, p2) => p1.order - p2.order).map((p) => p.nickname)
    setPlayerNames(names)
  }, [gameState])

  if (!gameState || gameID !== gameState.gameID) {
    return <></>
  }

  return (
    <Container fluid className="game-container">
      <h1>Card Game Board! Room ID: {gameID}</h1>
      <h2> Players in room: {playerNames.join(', ')}</h2>
    </Container>
  )
}

export default CardGameBoard
