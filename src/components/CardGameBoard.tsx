'use client'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import useGame from '../hooks/useGame'
import PlayerComponent from './subcomponent/PlayerComponent'
import { Col, Container, Row } from 'react-bootstrap'
import CentralBoard from './subcomponent/CentralBoard'
import { GameStateEnum } from '../types/gameTypes'

const CardGameBoard = () => {
  const { gameState } = useGame()
  const { gameID } = useParams()
  const navigate = useNavigate()

  const [playerNames, setPlayerNames] = useState<string[]>([])

  useEffect(() => {
    if (gameState?.currentState === GameStateEnum.Creating) {
      navigate(`/game/${gameID}`)
    }
  }, [gameState, navigate, gameID])

  useEffect(() => {
    if (!gameState) return setPlayerNames([])

    const names = [gameState.player, ...gameState.opponents].sort((p1, p2) => p1.order - p2.order).map((p) => p.name)
    setPlayerNames(names)
  }, [gameState])

  if (!gameState || gameID !== gameState.gameID) {
    return <>invalid</>
  }

  const roundInfo = gameState.currentTurnInfo[`round-${gameState.currentRound}`]

  const orderedPlayers = gameState.opponents.sort((p1, p2) => p2.order - p1.order)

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
          <CentralBoard playedCards={roundInfo?.playedCards ?? []} />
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
