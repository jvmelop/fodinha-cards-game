'use client'
import React, { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useParams } from 'react-router-dom'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import { Button, Container } from 'react-bootstrap'

import socket from '../socket'
import useGame from '../hooks/useGame'
import { GameStateEnum } from '../types/gameTypes'

import '../assets/WaitingPage.scss'
import DisconnectionHandler from './subcomponent/DisconnectionHandler'

const WaitingPage = () => {
  const navigate = useNavigate()

  const { gameState, updateGameState, isOwner } = useGame()

  const { gameID } = useParams()
  const [playerNames, setPlayerNames] = useState<string[]>([])
  const [startEnabled, setStartEnabled] = useState(false)
  const [showCopyMessage, setShowCopyMessage] = useState(false)

  const timeoutRef = useRef(null)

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
  }

  const handleCopy = () => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
    }
    setShowCopyMessage(true)
    setTimeout(() => {
      setShowCopyMessage(false)
    }, 2500)
  }

  if (!gameState || gameID !== gameState.gameID) {
    return <></>
  }

  console.log({ startEnabled })

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
      <Container className="waiting-page-container vh-100 vw-100 d-flex align-items-center justify-content-center">
        <h2> Players in room: {playerNames.join(', ')}</h2>
        <h2 className="mt-md-3 ms-2 me-2 mb-2">WAITING FOR OTHER PLAYER...</h2>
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
        {showCopyMessage && <div className="notification-alert notification-alert--success"> Game Code copied!</div>}
        {isOwner && (
          <Button className="btn join-game-form-button" disabled={!startEnabled} onClick={handleStartGame} name="join">
            {startEnabled ? 'START GAME' : 'WAITING FOR PLAYERS...'}
          </Button>
        )}
      </Container>
      <DisconnectionHandler />
    </motion.div>
  )
}

export default WaitingPage
