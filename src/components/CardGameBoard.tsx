'use client'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import useGame from '../hooks/useGame'
import socket from '../socket'
import { GameStateEnum } from '../types/gameTypes'
import PlayerComponent from './subcomponent/PlayerComponent'
import { Col, Container, Row } from 'react-bootstrap'
import CentralBoard from './subcomponent/CentralBoard'

const CardGameBoard = () => {
  const navigate = useNavigate()

  const { gameState, updateGameState } = useGame()

  const { gameID } = useParams()

  const [playerNames, setPlayerNames] = useState<string[]>([])

  console.log('gameState', gameState)

  useEffect(() => {
    if (!gameState) return setPlayerNames([])

    const names = [gameState.player, ...gameState.opponents].sort((p1, p2) => p1.order - p2.order).map((p) => p.name)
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

  const roundInfo = gameState.currentTurnInfo[gameState.currentTurn]

  const orderedPlayers = gameState.opponents.sort((p1, p2) => p1.order - p2.order)

  return (
    <Container fluid className="game-container">
      <Row className="game-header">
        <h1>Card Game Board! Room ID: {gameID}</h1>
        <h2>Players in room: {playerNames.join(', ')}</h2>
      </Row>
      <Col className="game-content">
        <Row className="game-opponents-row">
          {orderedPlayers.map((opponent) => (
            <Col key={opponent.socketID} className="h-100">
              <PlayerComponent
                playerState={opponent}
                isPlayer={false}
                currentState={gameState.currentState}
                isTurn={gameState.waitedPlayerID === opponent.socketID}
                isDealer={gameState.dealerID === opponent.socketID}
              ></PlayerComponent>
            </Col>
          ))}
        </Row>
        <Row className="game-board-row">
          <CentralBoard playedCards={roundInfo?.playedCards ?? []} remainingCards={20} />
        </Row>
        <Row className="game-player-row">
          <PlayerComponent
            playerState={gameState.player}
            isPlayer={true}
            currentState={gameState.currentState}
            isTurn={gameState.waitedPlayerID === gameState.player.socketID}
            isDealer={gameState.dealerID === gameState.player.socketID}
          ></PlayerComponent>
        </Row>
      </Col>
    </Container>
  )
}

export default CardGameBoard
