'use client'
import React, { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useParams } from 'react-router-dom'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import { Button, Container } from 'react-bootstrap'

import socket from '../socket'
import useGame from '../hooks/useGame'
import useToast from '../hooks/useToast'
import { GameStateEnum } from '../types/gameTypes'

const WaitingPage = () => {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { gameState, isOwner } = useGame()
  const { gameID } = useParams()

  const [playerNames, setPlayerNames] = useState<string[]>([])
  const [startEnabled, setStartEnabled] = useState(false)
  const [startLoading, setStartLoading] = useState(false)

  const leave = useCallback(() => {
    socket.emit('leaveGameRoom', () => {})
    navigate(`/`)
  }, [navigate])

  useEffect(() => {
    if (gameState) {
      if (gameState.currentState === GameStateEnum.Creating) {
        const names = [gameState.player, ...gameState.opponents].sort((p1, p2) => p1.order - p2.order).map((p) => p.name)
        setPlayerNames(names)
      } else {
        navigate(`/game/${gameID}`)
      }
    } else {
      leave()
    }

    // return () => {
    //   if (!gameState) leave()
    // }
  }, [gameState, gameID, leave, navigate])

  useEffect(() => {
    socket.on('canStartGame', ({ canStartGame }) => setStartEnabled(canStartGame))

    return () => {
      socket.off('canStartGame')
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
    return <>invalid</>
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
    </motion.div>
  )
}

export default WaitingPage
