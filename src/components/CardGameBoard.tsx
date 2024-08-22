'use client'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { Container } from 'react-bootstrap'
import useGame from '../hooks/useGame'
import socket from '../socket'
import { GameStateEnum } from '../types/gameTypes'
import DisconnectionHandler from './subcomponent/DisconnectionHandler'

const CardGameBoard = () => {
  const navigate = useNavigate()

  const { gameState, updateGameState } = useGame()

  const { gameID } = useParams()

  const [playerNames, setPlayerNames] = useState<string[]>([])

  console.log('gameState', gameState)

  useEffect(() => {
    if (!gameState) return setPlayerNames([])

    const names = [gameState.player, ...gameState.opponents].sort((p1, p2) => p1.order - p2.order).map((p) => p.nickname)
    setPlayerNames(names)
  }, [gameState])

  useEffect(() => {
    socket.on('updateGameState', ({ gameState }) => {
      updateGameState(gameState)
      if (gameState.currentState !== GameStateEnum.Creating) {
        navigate(`/game/${gameID}`)
      }
    })

    return () => {
      socket.off('updateGameState')
    }
  })

  if (!gameState || gameID !== gameState.gameID) {
    return <></>
  }

  return (
    <Container fluid className="game-container">
      <h1>Card Game Board! Room ID: {gameID}</h1>
      <h2> Players in room: {playerNames.join(', ')}</h2>
      <DisconnectionHandler />
    </Container>
  )
}

export default CardGameBoard
