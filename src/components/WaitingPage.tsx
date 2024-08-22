'use client'
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useParams } from 'react-router-dom'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import { Button, Container } from 'react-bootstrap'

import socket from '../socket'
import useGame from '../hooks/useGame'
import { GameStateEnum } from '../types/gameTypes'

import DisconnectionHandler from './subcomponent/DisconnectionHandler'
import useToast from '../hooks/useToast'

const WaitingPage = () => {
  const navigate = useNavigate()

  const { gameState, updateGameState, isOwner } = useGame()

  const { gameID } = useParams()
  const [playerNames, setPlayerNames] = useState<string[]>([])
  const [startEnabled, setStartEnabled] = useState(false)
  const [startLoading, setStartLoading] = useState(false)

  const { toast } = useToast()

  useEffect(() => {
    return () => {
      if (!gameState) {
        socket.emit('leaveGameRoom', () => {})
        navigate(`/`)
      }
    }
  })

  useEffect(() => {
    if (!gameState) return setPlayerNames([])

    const names = [gameState.player, ...gameState.opponents].sort((p1, p2) => p1.order - p2.order).map((p) => p.nickname)
    setPlayerNames(names)
  }, [gameState])

  useEffect(() => {
    socket.on('canStartGame', ({ canStartGame }) => setStartEnabled(canStartGame))
    socket.on('updateGameState', ({ gameState }) => {
      updateGameState(gameState)
      if (gameState.currentState !== GameStateEnum.Creating) {
        navigate(`/game/${gameID}`)
      }
    })

    return () => {
      socket.off('canStartGame')
      socket.off('updateGameState')
      socket.off('gameClosed')
    }
  })

  const handleStartGame = () => {
    socket.emit('startGame')
    setStartLoading(true)
  }

  const handleCopy = () => {
    toast('Game Code copied!', 'success', 5000)
  }

  if (!gameState || gameID !== gameState.gameID) {
    return <></>
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
      <Container className="waiting-page-container vh-100 vw-100 d-flex align-items-center justify-content-center">
        <h2 className="mt-md-3 ms-2 me-2 mb-2">PLAYERS IN ROOM</h2>
        <div className="player-names-container">
          {playerNames.map((name, index) => (
            <div key={index} className="player-name">
              <span>{index + 1}.</span>
              <strong>{name}</strong>
              {index === 0 ? '👑' : ''}
            </div>
          ))}
        </div>
        <div className="flickity-container mt-2 mt-md-4 mb-2 mb-md-4">
          <div className="hand">
            <div className="card card-1">
              <span></span>
            </div>
            <div className="card card-2">
              <span></span>
            </div>
            <div className="card card-3">
              <span></span>
            </div>
          </div>
        </div>
        <div className="copy-text">
          <div className="text">Game Code: {gameID}</div>
          <CopyToClipboard text={`${gameID}`} onCopy={handleCopy}>
            <button>
              <i className="fa fa-clone"></i>
            </button>
          </CopyToClipboard>
        </div>
        <p className="mt-4 mt-md-3 ms-2 me-2">Share the above code with your friends so they can join your game!</p>
        {isOwner && (
          <Button
            className="btn create-game-form-button blue w-50"
            disabled={!startEnabled}
            onClick={handleStartGame}
            name="join"
          >
            {startEnabled ? (startLoading ? 'STARTING...' : 'START GAME') : 'WAITING FOR PLAYERS...'}
          </Button>
        )}
      </Container>
      <DisconnectionHandler />
    </motion.div>
  )
}

export default WaitingPage
