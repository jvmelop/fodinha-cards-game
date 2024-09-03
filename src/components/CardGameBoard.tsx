'use client'
import React, { useEffect } from 'react'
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

  useEffect(() => {
    if (gameState?.currentState === GameStateEnum.Creating) {
      navigate(`/game/${gameID}`)
    }
  }, [gameState, navigate, gameID])

  if (!gameState || gameID !== gameState.gameID) {
    return <>invalid</>
  }

  const roundInfo = gameState.currentTurnInfo[`round-${gameState.currentRound}`]

  const orderedPlayers = gameState.opponents.sort((p1, p2) => p2.order - p1.order)

  let roundWinner = ''
  if (gameState.currentState === GameStateEnum.RoundEnded) {
    const winnerID = gameState.currentTurnInfo[`round-${gameState.currentRound}`]?.winnerID
    if (winnerID) roundWinner = winnerID
  }

  return (
    <Container fluid className="game-container">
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
        <Row className="game-player-row flex-nowrap">
          <Col className="game-info">
            <span>Card Game Board! </span>
            <span>Room ID: {gameID}</span>
            <span>Players in room: {gameState.opponents.length + 1}</span>
            <span>State: {gameState.currentState}</span>
            <span>Round Winner: {roundWinner}</span>
          </Col>
          <Col className="h-100">
            <PlayerComponent
              playerState={gameState.player}
              isPlayer={true}
              currentState={gameState.currentState}
              isTurn={gameState.waitedPlayerID === gameState.player.socketID}
              isDealer={gameState.dealerID === gameState.player.socketID}
            ></PlayerComponent>
          </Col>
        </Row>
      </Col>
    </Container>
  )
}

export default CardGameBoard
