'use client'
import React from 'react'
import { Button, Row } from 'react-bootstrap'

import Card from './Card'
import socket from '../../socket'
import { GameStateEnum, PlayerClientSide } from '../../types/gameTypes'
import GuessInput from './GuessInput'

interface Props {
  playerState: PlayerClientSide
  currentState: GameStateEnum
  isPlayer: boolean
  isTurn: boolean
  isDealer: boolean
}

const PlayerComponent = ({ playerState, currentState, isPlayer, isTurn, isDealer }: Props) => {
  const canClickCard = isPlayer && isTurn && currentState === GameStateEnum.PlayingCards
  const askGuess = isPlayer && isTurn && currentState === GameStateEnum.Guesses
  const showReadyButton = isPlayer && currentState === GameStateEnum.TurnEnded && !playerState.readyForNewTurn

  const handleGuessSelection = (guessValue: number) => {
    if (askGuess) {
      console.log('Guess selected:', guessValue)
      socket.emit('playerGuess', { guessValue })
    }
  }

  const handleCardSelection = (cardSecretID: string) => {
    if (canClickCard) {
      console.log('Card clicked:', cardSecretID)
      socket.emit('cardSelected', { cardSecretID })
    }
  }

  const handleSetReady = () => {
    socket.emit('playerReady')
  }

  // console.log({ player: playerState.socketID, isPlayer, isTurn, currentState, canClickCard, askGuess })

  return (
    <div className={`player-container ${isPlayer ? 'flex-column-reverse' : ''}`}>
      <div className="player-info">
        <div>
          {playerState.name} {isDealer ? '(DEALER)' : ''}
        </div>
        {askGuess && <GuessInput handleSubmit={handleGuessSelection} />}
        {showReadyButton && <Button onClick={handleSetReady}>Pronto</Button>}
      </div>
      <Row className={`player-cards ${isPlayer ? 'player' : 'opponent'}`}>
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
    </div>
  )
}

export default PlayerComponent
