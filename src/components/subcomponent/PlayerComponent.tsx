'use client'
import React from 'react'
import { Button } from 'react-bootstrap'

import Card from './Card'
import socket from '../../socket'
import { GameStateEnum, PlayerClientSide } from '../../types/gameTypes'
import GuessInput from './GuessInput'
import useGame from '../../hooks/useGame'

interface Props {
  playerState: PlayerClientSide
  currentState: GameStateEnum
  isPlayer: boolean
  isTurn: boolean
  isDealer: boolean
}

const PlayerComponent = ({ playerState, currentState, isPlayer, isTurn, isDealer }: Props) => {
  const { getPlayerNameAndColor } = useGame()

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

  const lostCards = Math.abs(playerState.roundsWon - playerState.initialGuess)

  const playerString = isPlayer ? 'player' : 'opponent'

  const outlineColor = getPlayerNameAndColor(playerState.socketID).color

  return (
    <div className={`player-container ${isPlayer ? 'player' : ''} ${isTurn ? 'turn' : ''}`} style={{ outlineColor }}>
      <div className="player-info">
        <span>Name: {playerState.name}</span>
        {isDealer ? <div className="dealer">D</div> : ''}
        <span>Life remaining: {playerState.countInitialCards}</span>
        {playerState.initialGuess !== -1 && <span>Rounds to win: {playerState.initialGuess}</span>}
        <span>Rounds won: {playerState.roundsWon}</span>
        <span></span>
        {showReadyButton && <span style={lostCards ? { fontWeight: 'bold', color: 'red' } : {}}>Lost cards: {lostCards}</span>}
        <div className="d-flex mt-auto">
          {askGuess && <GuessInput handleSubmit={handleGuessSelection} />}
          {showReadyButton && <Button onClick={handleSetReady}>Pronto</Button>}
        </div>
      </div>
      <div className={`player-cards ${playerString}`}>
        {playerState.cards.map((card, index) => (
          <Card
            key={index}
            cardID={`${playerString}|${playerState.socketID}|${card.secretID}`}
            cardCode={card.cardCode}
            onClick={() => isPlayer && handleCardSelection(card.secretID)}
            enableHover={canClickCard}
          ></Card>
        ))}
      </div>
    </div>
  )
}

export default PlayerComponent
