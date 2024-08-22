import React from 'react'
import { Row, Col } from 'react-bootstrap'
import { Score, CardGroup } from '../Layout'

import Card from './Card'
import socket from '../../socket'
import { GameStateEnum, Player } from '../../types/gameTypes'

interface Props {
  playerState: Player
  currentState: GameStateEnum
  isTurn: boolean
  isDealer: boolean
}

const PlayerComponent = ({ playerState, currentState, isTurn, isDealer }: Props) => {
  const isPlayer = true

  const canClickCard = isTurn && currentState === GameStateEnum.PlayingCards

  const handleCardSelection = (cardCode: string) => {
    if (canClickCard) {
      console.log('Card clicked:', cardCode)
      socket.emit('cardSelected', { cardCode })
    }
  }

  return (
    <Row className="align-items-center p-4 mt-4">
      <Col>
        <Score>
          <div>{playerState.nickname}</div>
          <span>{isDealer ? 'DEALER' : ''}</span>
        </Score>
      </Col>
      <Col xs={12} sm={9}>
        <CardGroup className="p-4">
          <Row>
            {playerState.cards.map((card, index) => (
              <Col key={`card-column-${index}`}>
                <Card
                  cardID={`player-card-${index + 1}`}
                  cardImage={card ? card.image : 'https://deckofcardsapi.com/static/img/back.png'}
                  isPlayer={isPlayer}
                  onClick={() => handleCardSelection(card.code)}
                  enableHover={!!(isPlayer && isTurn)}
                ></Card>
                {/* <Card
                  cardID={isPlayer ? `player-card-${index + 1}` : `opponent-card-${index + 1}`}
                  cardData={isPlayer ? card : card && { image: 'https://deckofcardsapi.com/static/img/back.png' }}
                  isVisible={!!card}
                  onClick={isPlayer ? () => handleCardSelection(card.code) : () => {}}
                  enableHover={!!(isPlayer && isTurn)}
                ></Card> */}
              </Col>
            ))}
          </Row>
        </CardGroup>
      </Col>
    </Row>
  )
}

export default PlayerComponent
