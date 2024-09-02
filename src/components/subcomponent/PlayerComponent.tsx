'use client'
import React from 'react'
import { Button } from 'react-bootstrap'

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

  return (
    <div className={`player-container ${isPlayer ? 'player' : ''}`}>
      <div className="player-info">
        <span>Name: {playerState.name}</span>
        {isDealer ? <div className="dealer">D</div> : ''}
        <span>Life remaining: {playerState.countInitialCards}</span>
        {playerState.initialGuess !== -1 && <span>Rounds to win: {playerState.initialGuess}</span>}
        <span>Rounds won: {playerState.roundsWon}</span>
        {askGuess && <GuessInput handleSubmit={handleGuessSelection} />}
        {showReadyButton && <Button onClick={handleSetReady}>Pronto</Button>}
      </div>
      <div className={`player-cards ${isPlayer ? 'player' : 'opponent'}`}>
        {playerState.cards.map((card, index) => (
          <Card
            key={index}
            cardID={card.secretID}
            cardImage={card.image}
            onClick={() => isPlayer && handleCardSelection(card.secretID)}
            enableHover={canClickCard}
          ></Card>
        ))}
      </div>
    </div>
  )
}

export default PlayerComponent
