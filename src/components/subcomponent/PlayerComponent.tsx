'use client'
import React from 'react'
import { Button } from 'react-bootstrap'

import Card from './Card'
import socket from '../../socket'
import { GameStateEnum, PlayerClientSide } from '../../types/gameTypes'
import GuessInput from './GuessInput'
import useGame from '../../hooks/useGame'
import PlayerName from './PlayerName'

interface Props {
  playerState: PlayerClientSide
  currentState: GameStateEnum
  isPlayer: boolean
  isPlayerTurn: boolean
  isDealer: boolean
}

const PlayerComponent = ({ playerState, currentState, isPlayer, isPlayerTurn, isDealer }: Props) => {
  const { getPlayerNameAndColor } = useGame()

  const turnEnded = currentState === GameStateEnum.TurnEnded || currentState === GameStateEnum.GameEnded

  const canClickCard = isPlayer && isPlayerTurn && currentState === GameStateEnum.PlayingCards
  const askGuess = isPlayer && isPlayerTurn && currentState === GameStateEnum.Guesses

  const activeClass = isPlayerTurn && (currentState === GameStateEnum.Guesses || currentState === GameStateEnum.PlayingCards)
  const showReadyButton = isPlayer && turnEnded && !playerState.readyForNewTurn

  const handleGuessSelection = (guessValue: number) => askGuess && socket.emit('playerGuess', { guessValue })

  const handleCardSelection = (cardSecretID: string) => canClickCard && socket.emit('cardSelected', { cardSecretID })

  const handleSetReady = () => socket.emit('playerReady')

  const lostCards = Math.abs(playerState.roundsWon - playerState.initialGuess)

  const cardsHadBefore = playerState.countInitialCards + lostCards
  const showCardsHadBefore = turnEnded && cardsHadBefore !== playerState.countInitialCards

  const playerString = isPlayer ? 'player' : 'opponent'

  const outlineColor = getPlayerNameAndColor(playerState.socketID).color

  return (
    <div className={`player-container ${isPlayer ? 'player' : ''} ${activeClass ? 'turn' : ''}`} style={{ outlineColor }}>
      <div className="player-info">
        <span>
          Name: <PlayerName socketID={playerState.socketID} />
        </span>
        {isDealer ? <div className="dealer">D</div> : ''}
        <span>
          Life remaining: {showCardsHadBefore ? `${cardsHadBefore} →` : ''} {Math.max(playerState.countInitialCards, 0)}
        </span>
        {<span>Rounds to win: {playerState.initialGuess === -1 ? '...' : playerState.initialGuess}</span>}
        <span>Rounds won: {playerState.roundsWon}</span>
        <span></span>
        {turnEnded && <span className={'lost-cards'}>Lost cards: {Math.min(lostCards, 5)}</span>}
        <div className="d-flex mt-auto">
          {askGuess && <GuessInput handleSubmit={handleGuessSelection} />}
          {showReadyButton && <Button onClick={handleSetReady}>Ready</Button>}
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
