'use client'
import React, { useEffect, useRef, useState } from 'react'
import { Col, Row } from 'react-bootstrap'

import Card from './Card'
import MiniPlayedCard from './MiniPlayedCard'
import useGame from '../../hooks/useGame'
import PlayerName from './PlayerName'
import { GameStateEnum } from '../../types/gameTypes'

import playCardSound from '../../assets/audio/play-card.wav'
import winnerSound from '../../assets/audio/winner.wav'

const InfoPanel = () => {
  const { gameState } = useGame()
  const roundsInfo = gameState?.currentTurnInfo.rounds

  return (
    <div id="info-panel">
      <div className="info-panel-row">
        <div className="info-panel-col-1">Round</div>
        <div className="info-panel-col-2">Played Cards</div>
        <div className="info-panel-col-3">Winner</div>
      </div>
      {roundsInfo &&
        Object.entries(roundsInfo).map(([roundKey, roundInfo]) => {
          if (!roundInfo) return <></>

          const roundNumber = Number(roundKey.split('-')[1])

          return (
            <div key={roundKey} className="info-panel-row">
              <div>{roundNumber}</div>
              <div className="round-played-cards">
                {roundInfo.playedCards.map((playedCard, i) => {
                  if (!playedCard.card.cardCode) return <></>

                  return <MiniPlayedCard key={i} cardCode={playedCard.card.cardCode} socketID={playedCard.player.socketID} />
                })}
              </div>
              {roundInfo.winnerID && <PlayerName socketID={roundInfo.winnerID} draw={true} />}
            </div>
          )
        })}
    </div>
  )
}

const Deck = () => {
  const remainingCards = 20

  const { gameState } = useGame()
  const powerCard = gameState?.currentTurnInfo.powerCard

  return (
    <div id="deck-container">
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
      <div id="power-card">{powerCard && <Card cardID={`power-card`} cardCode={powerCard} />}</div>
    </div>
  )
}

const PlayedCards = () => {
  const gameState = useGame().gameState
  const roundInfo = gameState?.currentTurnInfo.rounds[`round-${gameState.currentRound}`]
  const playedCards = roundInfo?.playedCards ?? []

  const [lastTotalCards, setLastTotalCards] = useState(0)

  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (roundInfo?.playedCards.length && roundInfo?.playedCards.length > lastTotalCards) {
      audioRef.current?.play()
    }

    setLastTotalCards(roundInfo?.playedCards.length ?? 0)
  }, [lastTotalCards, roundInfo?.playedCards, gameState?.currentState])

  return (
    <Col id="played-cards">
      {(playedCards || []).map((playedCard, index) => (
        <div className="player-card-container" key={index}>
          <PlayerName socketID={playedCard.player.socketID} />
          <Card
            cardID={`board|${playedCard.card.secretID}|${playedCard.card.secretID}`}
            cardCode={playedCard.card.cardCode}
            isPlayedCard={true}
          ></Card>
        </div>
      ))}
      <audio ref={audioRef} src={playCardSound.startsWith('./') ? playCardSound.slice(1) : playCardSound} preload="auto" />
    </Col>
  )
}

const Winner = () => {
  const { gameState } = useGame()
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    audioRef.current?.play()
  }, [])

  if (gameState?.gameWinnerID) {
    return (
      <>
        <div id="winner-text">
          WINNER 👑 <PlayerName socketID={gameState.gameWinnerID} />
        </div>
        <audio ref={audioRef} src={winnerSound.startsWith('./') ? winnerSound.slice(1) : winnerSound} preload="auto" />
      </>
    )
  }

  return <></>
}

const CentralBoard = () => {
  const { gameState } = useGame()

  const hasWinner = gameState?.gameWinnerID && gameState?.currentState === GameStateEnum.GameEnded

  return (
    <Row id="central-board-container">
      <InfoPanel />
      {hasWinner ? <Winner /> : <PlayedCards />}
      <Deck />
    </Row>
  )
}

export default CentralBoard
