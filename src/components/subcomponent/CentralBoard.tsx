'use client'
import React from 'react'

import { PlayedCard } from '../../types/gameTypes'
import Card from './Card'
import { Col, Row } from 'react-bootstrap'

interface PlayedCardProps {
  playedCards?: PlayedCard<'client'>[]
}

interface DeckProps {
  remainingCards?: number
}

interface CentralBoardProps extends DeckProps, PlayedCardProps {}

const Deck = ({ remainingCards = 5 }: DeckProps) => {
  return (
    <Col id="deck" style={{ display: 'grid' }} className="p-2 p-md-4">
      {Array.from({ length: Math.min(remainingCards, 5) }, (_, index) => {
        const offset = 0.3 * index
        return (
          <div
            key={`deck-card-column-${index + 1}`}
            style={{
              scrollbarWidth: 'none',
              width: `50%`,
              marginTop: `${-offset}vh`,
              marginLeft: `${offset}vw`,
              gridColumn: '1',
              gridRow: '1',
            }}
          >
            <Card cardID={`deck-card-${index + 1}`} />
          </div>
        )
      })}
    </Col>
  )
}

const PlayedCards = ({ playedCards }: PlayedCardProps) => {
  return (
    <Col id="played-cards">
      {(playedCards || []).map((playedCard, index) => (
        <div className="player-card-container" key={index}>
          <span>{playedCard.player.name}</span>
          <Card
            cardID={`board|${playedCard.card.secretID}|${playedCard.card.secretID}`}
            cardCode={playedCard.card.cardCode}
          ></Card>
        </div>
      ))}
    </Col>
  )
}

const CentralBoard = ({ playedCards }: CentralBoardProps) => {
  return (
    <Row id="central-board-container">
      <PlayedCards playedCards={playedCards} />
      <Deck remainingCards={20} />
    </Row>
  )
}

export default CentralBoard
