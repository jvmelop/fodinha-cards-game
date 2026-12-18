"use client"
import React, { useEffect, useRef } from "react"
import { Button } from "react-bootstrap"

import useGame from "../../hooks/useGame"
import socket from "../../socket"
import { GameStateEnum, PlayerClientSide } from "../../types/gameTypes"
import Card from "./Card"
import GuessInput from "./GuessInput"
import PlayerName from "./PlayerName"
import SettingsPopup from "./SettingsPopup"

interface Props {
  playerState: PlayerClientSide
  currentState: GameStateEnum
  isPlayer: boolean
  isPlayerTurn: boolean
  isDealer: boolean
  isDead: boolean
}

const PlayerComponent = ({ playerState, currentState, isPlayer, isPlayerTurn, isDealer, isDead }: Props) => {
  const { getPlayerNameAndColor, playerSettings, gameState } = useGame()

  const turnEnded = currentState === GameStateEnum.TurnEnded || currentState === GameStateEnum.GameEnded

  const canClickCard = isPlayer && isPlayerTurn && currentState === GameStateEnum.PlayingCards
  const askGuess = isPlayer && isPlayerTurn && currentState === GameStateEnum.Guesses

  const activeClass = isPlayerTurn && (currentState === GameStateEnum.Guesses || currentState === GameStateEnum.PlayingCards)
  const showReadyButton = isPlayer && turnEnded

  const lostCards = turnEnded ? Math.min(5, Math.abs(playerState.roundsWon - playerState.initialGuess)) : 0
  const cardsHadBefore = turnEnded ? playerState.countInitialCards + lostCards : 0

  const playerString = isPlayer ? "player" : "opponent"

  const outlineColor = getPlayerNameAndColor(playerState.socketID).color

  const guessUnset = playerState.initialGuess === -1

  const handleGuessSelection = (guessValue: number) => askGuess && socket.emit("playerGuess", { guessValue })

  const playCardPrevCondition = useRef(false)
  const readyPrevCondition = useRef(false)

  // Auto play last round setting
  useEffect(() => {
    const canAutoSetReady =
      playerSettings["auto-play-alone"] &&
      canClickCard &&
      !!(
        playerState.cards.length === 1 ||
        (playerState.cards.length > 0 && gameState?.opponents.every((p) => p.cards.length === 0))
      )

    if (!playCardPrevCondition.current && canAutoSetReady) {
      socket.emit("cardSelected", { cardSecretID: playerState.cards[0]!.secretID })
    }

    playCardPrevCondition.current = canAutoSetReady
  }, [playerSettings, canClickCard, gameState?.opponents, playerState.cards])

  // Auto ready setting
  useEffect(() => {
    const canAutoPlayCard =
      playerSettings["auto-ready"] && isPlayer && currentState === GameStateEnum.TurnEnded && !playerState.readyForNewTurn

    if (!readyPrevCondition.current && canAutoPlayCard) {
      socket.emit("playerReady")
    }

    readyPrevCondition.current = canAutoPlayCard
  }, [isPlayer, currentState, playerSettings, playerState.readyForNewTurn])

  return (
    <div className={`player-container ${isPlayer ? "player" : ""} ${activeClass ? "turn" : ""}`} style={{ outlineColor }}>
      <div className="player-info">
        <span>
          Name: <PlayerName socketID={playerState.socketID} />
        </span>
        {isDealer ? <div className="dealer">D</div> : ""}
        <span>
          Life remaining: {turnEnded && lostCards > 0 ? `${cardsHadBefore} →` : ""} {playerState.countInitialCards}
        </span>
        {isDead && guessUnset ? null : <span>Rounds to win: {guessUnset ? "..." : playerState.initialGuess}</span>}
        {!isDead && <span>Rounds won: {playerState.roundsWon}</span>}
        <span></span>
        {turnEnded && <span className={"lost-cards"}>Lost cards: {Math.min(lostCards, 5)}</span>}
        <div className="d-flex mt-auto">
          {askGuess && <GuessInput max={playerState.cards.length} handleSubmit={handleGuessSelection} />}
          {showReadyButton && (
            <Button onClick={() => socket.emit("playerReady")} disabled={playerState.readyForNewTurn}>
              Ready
            </Button>
          )}
        </div>
      </div>
      <div className={`player-cards ${playerString}`}>
        {isDead ? (
          <>
            <span className="player-dead">❌ LOSER ❌ </span>
          </>
        ) : (
          playerState.cards.map((card, index) => (
            <Card
              key={index}
              cardID={`${playerString}|${playerState.socketID}|${card.secretID}`}
              cardCode={card.cardCode}
              onClick={() => canClickCard && socket.emit("cardSelected", { cardSecretID: card.secretID })}
              enableHover={canClickCard}
            ></Card>
          ))
        )}
      </div>
      {isPlayer && <SettingsPopup />}
    </div>
  )
}

export default PlayerComponent
