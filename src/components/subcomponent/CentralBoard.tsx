import React from 'react'

import { PlayedCard } from '../../types/gameTypes'
import Card from './Card'

interface CentralBoardProps {
  remainingCards: number
  playedCards: PlayedCard<'client'>[]
}

interface PlayedCardProps {
  playedCards?: PlayedCard<'client'>[]
}

interface DeckProps {
  remainingCards: number
}

const Deck = ({ remainingCards }: DeckProps) => {
  return (
    <div id="deck" style={{ display: 'grid' }} className="p-2 p-md-4">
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
    </div>
  )
}

const PlayedCards = ({ playedCards }: PlayedCardProps) => {
  return (
    <div id="played-cards">
      {(playedCards || []).map((playedCard, index) => (
        <div className="player-card-container" key={index}>
          <span>{playedCard.player.name}</span>
          <Card cardID={playedCard.card.secretID} cardImage={playedCard.card.image}></Card>
        </div>
      ))}
    </div>
  )
}

const CentralBoard = ({ playedCards }: CentralBoardProps) => {
  return (
    <div id="central-board-container">
      <PlayedCards playedCards={playedCards} />
      <Deck remainingCards={20} />
    </div>
  )
}

export default CentralBoard
