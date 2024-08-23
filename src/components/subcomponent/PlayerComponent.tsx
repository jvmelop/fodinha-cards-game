import React from 'react'
import { Row, Col } from 'react-bootstrap'

import Card from './Card'
import socket from '../../socket'
import { GameStateEnum, PlayerClientSide } from '../../types/gameTypes'

interface Props {
  playerState: PlayerClientSide
  currentState: GameStateEnum
  isPlayer: boolean
  isTurn: boolean
  isDealer: boolean
}

const PlayerComponent = ({ playerState, currentState, isPlayer, isTurn, isDealer }: Props) => {
  const canClickCard = isPlayer && isTurn && currentState === GameStateEnum.PlayingCards

  const handleCardSelection = (cardSecretID: string) => {
    if (canClickCard) {
      console.log('Card clicked:', cardSecretID)
      socket.emit('cardSelected', { cardHiddenID: cardSecretID })
    }
  }

  console.log({ player: playerState.socketID, isPlayer, isTurn, currentState, canClickCard })

  return (
    <Col className="player-container">
      <Row className="player-info align-items-center w-100">
        <div>{playerState.name}</div>
        <span>{isDealer ? 'DEALER' : ''}</span>
      </Row>
      <Row className="player-cards">
        {playerState.cards.map((card, index) => (
          <Card
            key={index}
            cardID={card.secretID}
            cardImage={card.image}
            onClick={() => isPlayer && handleCardSelection(card.secretID)}
            enableHover={canClickCard}
          ></Card>
        ))}
      </Row>
    </Col>
  )
}

export default PlayerComponent
