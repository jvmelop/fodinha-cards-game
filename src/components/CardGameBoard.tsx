'use client'
import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import useGame from '../hooks/useGame'
import PlayerComponent from './subcomponent/PlayerComponent'
import { Col, Container, Row } from 'react-bootstrap'
import CentralBoard from './subcomponent/CentralBoard'
import { GameStateEnum } from '../types/gameTypes'

import dealingCardsSound from '../assets/audio/dealing-cards.wav'
import gameOverSound from '../assets/audio/game-over.mp3'
import srcMediaHandler from '../utils/mediaSRCHandler'

const CardGameBoard = () => {
  const { gameState } = useGame()
  const { gameID } = useParams()
  const navigate = useNavigate()

  const [lastGameState, setLastGameState] = useState<GameStateEnum | null>(null)
  const [countPlayersAlive, setCountPlayersAlive] = useState(999)

  const dealingCardsAudioRef = useRef<HTMLAudioElement | null>(null)
  const gameOverAudioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (gameState?.currentState === GameStateEnum.Creating) {
      navigate(`/game/${gameID}`)
    }
  }, [gameState, navigate, gameID])

  useEffect(() => {
    if (lastGameState !== GameStateEnum.Guesses && gameState?.currentState === GameStateEnum.Guesses) {
      dealingCardsAudioRef.current?.play()
    }

    setLastGameState(gameState?.currentState ?? null)
  }, [lastGameState, gameState?.currentState])

  useEffect(() => {
    if (!gameState || gameState.currentState !== GameStateEnum.TurnEnded) return

    const players = [...gameState.opponents, gameState.player]
    const alive = players.filter((p) => p.countInitialCards > 0).length

    if (players.length > alive && alive !== countPlayersAlive) gameOverAudioRef.current?.play()

    if (alive !== countPlayersAlive) setCountPlayersAlive(alive)
  }, [gameState, countPlayersAlive])

  if (!gameState || gameID !== gameState.gameID) {
    return <>invalid</>
  }

  // Ex: 4 players - Player order: 3 - Opponents order: [1, 2, 4]
  const orderedOpponents = gameState.opponents.sort((p1, p2) => p2.order - p1.order) // [4, 2, 1]
  const circleInit = orderedOpponents.filter((p) => p.order < gameState.player.order) // [2, 1]
  const circleEnd = orderedOpponents.filter((p) => p.order > gameState.player.order) // [4]
  const circleOrderedOpponents = [...circleInit, ...circleEnd] // [2, 1, 4]

  return (
    <Container fluid className="game-container">
      <Col className="game-content">
        <Row className="game-opponents-row">
          {circleOrderedOpponents.map((opponent) => (
            <Col key={opponent.socketID} className="h-100">
              <PlayerComponent
                playerState={opponent}
                isPlayer={false}
                currentState={gameState.currentState}
                isPlayerTurn={gameState.waitedPlayerID === opponent.socketID}
                isDealer={gameState.dealerID === opponent.socketID}
                isDead={opponent.countInitialCards === 0}
              ></PlayerComponent>
            </Col>
          ))}
        </Row>
        <Row className="game-board-row">
          <CentralBoard />
        </Row>
        <Row className="game-player-row flex-nowrap">
          <Col className="game-info">
            <span>Card Game Board! </span>
            <span>Room ID: {gameID}</span>
            <span>Players in room: {gameState.opponents.length + 1}</span>
            <span>Turn #{gameState.currentTurn}</span>
            <span>State: {gameState.currentState}</span>
          </Col>
          <Col className="h-100">
            <PlayerComponent
              playerState={gameState.player}
              isPlayer={true}
              currentState={gameState.currentState}
              isPlayerTurn={gameState.waitedPlayerID === gameState.player.socketID}
              isDealer={gameState.dealerID === gameState.player.socketID}
              isDead={gameState.player.countInitialCards === 0}
            ></PlayerComponent>
          </Col>
        </Row>
      </Col>
      <audio ref={dealingCardsAudioRef} src={srcMediaHandler(dealingCardsSound)} preload="auto" />
      <audio ref={gameOverAudioRef} src={srcMediaHandler(gameOverSound)} preload="auto" />
    </Container>
  )
}

export default CardGameBoard
