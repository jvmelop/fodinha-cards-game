'use client'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Container, Form, Button, Row, Col } from 'react-bootstrap'

import HowToPlay from './subcomponent/HowToPlay'
import socket from '../socket'
import useGame from '../hooks/useGame'

import '../assets/CreateGameForm.css'

const CreateGameForm = () => {
  const navigate = useNavigate()

  const { updateGameState } = useGame()

  const [name, setName] = useState('')
  const [gameID, setGameID] = useState('')
  const [showErrorMessage, setShowErrorMessage] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Handle the response for creating a room
  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault()

    if (name === '') {
      showError('Please enter a valid name.')
      return
    }

    // @ts-expect-error correct
    const isCreate = event.nativeEvent.submitter.name === 'create'

    if (isCreate) {
      socket.emit('createGameRoom', { nickname: name }, (response) => {
        if (response.success) {
          updateGameState(response.gameState)

          const gameID = response.gameState.gameID
          navigate(`/waiting/${gameID}`, { state: name })
        } else {
          showError(response.error.message)
          console.error(response.error)
        }
      })
      return
    }

    if (gameID === '') {
      showError('Please enter a valid game code.')
      return
    }

    socket.emit('joinGameRoom', { gameID, nickname: name }, (response) => {
      console.log(response)
      if (response.success) {
        updateGameState(response.gameState)

        navigate(`/waiting/${gameID}`, { state: name })
      } else {
        showError(response.error.message)
        console.error(response.error)
      }
    })
  }

  function showError(message: string) {
    setErrorMessage(message)
    setShowErrorMessage(true)
    setTimeout(() => {
      setShowErrorMessage(false)
    }, 2500)
  }

  // Handle the response for joining a room
  // const handleGameCode: React.FormEventHandler<HTMLFormElement> = async (event) => {
  //   event.preventDefault()
  //   if (!name || !gameID) {
  //     setErrorMessage('Please enter a valid name/game code.')
  //     setShowErrorMessage(true)
  //     setTimeout(() => {
  //       setShowErrorMessage(false)
  //     }, 2500)
  //     return
  //   }

  //   socket.emit('joinGameRoom', { gameID, nickname: name }, (response) => {
  //     console.log(response)
  //     if (response.success) {
  //       updateGameState(response.gameState)

  //       navigate(`/waiting/${gameID}`, { state: name })
  //     } else {
  //       setErrorMessage(response.error.message)
  //       setShowErrorMessage(true)
  //       setTimeout(() => {
  //         setShowErrorMessage(false)
  //       }, 2500)
  //       console.error(response.error)
  //     }
  //   })
  // }

  return (
    <Container className="create-game-form-container vh-100 d-flex align-items-center justify-content-center">
      <motion.div
        className="create-game-form-title"
        initial={{ scale: 0 }}
        animate={{ rotate: 360, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 17 }}
      >
        FODINHA!
      </motion.div>
      <motion.div initial={{ opacity: 0, scale: 1 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
        <Form onSubmit={handleSubmit} style={{ maxWidth: '500px' }}>
          <Form.Group className="mb-4 text-left">
            <Form.Label className="create-game-form-label float-start">Player Name:</Form.Label>
            <Form.Control
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value.trim())}
              className="create-game-form-input"
              id="name"
              placeholder="e.g., John"
            />
          </Form.Group>
          <Form.Group className="mb-2 mb-sm-5 text-left">
            <Row>
              <Col className="d-flex">
                <Button className="mb-sm-6 create-game-form-button" type="submit" name="create">
                  CREATE GAME
                </Button>
              </Col>
              <Col className="create-game-form-or">
                <span>OR</span>
              </Col>
              <Col>
                <Form.Group className="mb-2 text-left">
                  <Form.Control
                    type="text"
                    value={gameID}
                    onChange={(event) => setGameID(event.target.value.trim())}
                    className="create-game-form-input"
                    id="gameID"
                    placeholder="Game Code"
                  />
                </Form.Group>
                <Button className="btn join-game-form-button" type="submit" name="join">
                  JOIN VIA CODE
                </Button>
              </Col>
            </Row>
          </Form.Group>
        </Form>
        <HowToPlay></HowToPlay>
        {showErrorMessage && <div className="notification-alert notification-alert--error">{errorMessage}</div>}
      </motion.div>
    </Container>
  )
}

export default CreateGameForm

//
