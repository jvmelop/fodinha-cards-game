'use client'
import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useParams } from 'react-router-dom'

import { Container } from 'react-bootstrap'
import useGame from '../hooks/useGame'
import socket from '../socket'
import { GameStateEnum } from '../types/gameTypes'
import DisconnectionHandler from './subcomponent/DisconnectionHandler'
import { Layout } from './Layout'
import PlayerComponent from './subcomponent/PlayerComponent'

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
      <div className="game-container-header">
        <h1>Card Game Board! Room ID: {gameID}</h1>
        <h2> Players in room: {playerNames.join(', ')}</h2>
      </div>
      <Layout className="game-content">
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* <PlayerComponent
            playerName={opponentName}
            playerPoints={opponentPoints}
            playerCards={opponentCards}
            isPlayer={false}
          ></PlayerComponent>
          <Row>
            <Col xs={12} sm={12}>
              <Row className="g-3 h-100">
                <Col className="h-100" id={`deck-column`} xs={6} sm={6}>
                  <Deck remainingCards={remainingCards} trumpCard={trumpCard}></Deck>
                </Col>
                <Col className="h-100" id={`trick-column`} xs={6} sm={6}>
                  <CardGroup className="px-3 p-md-4 h-100" ref={componentRef} style={{ display: 'flex' }}>
                    <Row className="g-2 g-md-3">
                      {currentTrick.map((data, index) => (
                        <Col key={`card-column-${index}`}>
                          <Card
                            cardID={`current-trick-card-${index + 1}`}
                            cardData={data}
                            exitAnimation={{ scale: 1, opacity: 1, y: turnStatus ? '150vh' : '-150vh' }}
                            animateFrom={
                              data?.cardOwnership === socket?.id
                                ? `player-card-${data?.index + 1}`
                                : `opponent-card-${data?.index + 1}`
                            }
                          ></Card>
                        </Col>
                      ))}
                    </Row>
                  </CardGroup>
                </Col>
              </Row>
            </Col>
          </Row>
          <Row className="align-items-center pt-4 mt-4">
            <Col>
              <TurnStatus turnStatus={turnStatus}></TurnStatus>
            </Col>
          </Row> */}
          <PlayerComponent
            playerState={gameState.player}
            currentState={gameState.currentState}
            isTurn={gameState.waitedPlayerID === gameState.player.socketID}
            isDealer={gameState.dealerID === gameState.player.socketID}
          ></PlayerComponent>
        </motion.div>
      </Layout>
      <DisconnectionHandler />
    </Container>
  )
}

export default CardGameBoard
