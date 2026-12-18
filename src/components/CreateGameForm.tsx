"use client"
import { motion } from "framer-motion"
import React, { useState } from "react"
import { Button, Col, Container, Form, Row } from "react-bootstrap"
import { useNavigate } from "react-router-dom"

import useToast from "../hooks/useToast"
import socket from "../socket"
import { MAX_PLAYER_NAME_LENGTH } from "../types/gameTypes"
import HowToPlay from "./subcomponent/HowToPlay"

const CreateGameForm = () => {
  const navigate = useNavigate()

  const { toast } = useToast()

  const [name, setName] = useState(localStorage.getItem("player-name") || "")
  const [gameID, setGameID] = useState("")

  // Handle the response for creating a room
  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault()

    if (name === "") {
      showError("Please enter a valid name.")
      return
    }

    // @ts-expect-error correct
    const isCreate = event.nativeEvent.submitter.name === "create"

    if (isCreate) {
      socket.emit("createGameRoom", { name }, (response) => {
        if (response.success) {
          const gameID = response.gameState.gameID
          navigate(`/waiting/${gameID}`, { state: name })
        } else {
          showError(response.error.message)
          console.error(response.error)
        }
      })
      return
    }

    if (gameID === "") {
      showError("Please enter a valid game code.")
      return
    }

    socket.emit("joinGameRoom", { gameID, name }, (response) => {
      if (response.success) {
        navigate(`/waiting/${gameID}`, { state: name })
      } else {
        showError(response.error.message)
        console.error(response.error)
      }
    })
  }

  function showError(message: string) {
    toast(message, "error", 3000)
  }

  function onNameInput(value: string) {
    setName(value)
    localStorage.setItem("player-name", value)
  }

  return (
    <Container className="create-game-form-container vh-100 d-flex align-items-center justify-content-center">
      <motion.div
        className="create-game-form-title"
        initial={{ scale: 0 }}
        animate={{ rotate: 360, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 17 }}
      >
        FODINHA!
      </motion.div>
      <motion.div initial={{ opacity: 0, scale: 1 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
        <Form onSubmit={handleSubmit} style={{ maxWidth: "500px" }}>
          <Form.Group className="mb-4 text-left">
            <Form.Label className="create-game-form-label float-start">Player Name:</Form.Label>
            <Form.Control
              type="text"
              maxLength={MAX_PLAYER_NAME_LENGTH}
              value={name}
              onChange={(event) => onNameInput(event.target.value.trim())}
              className="create-game-form-input"
              id="name"
              placeholder="e.g., John"
            />
          </Form.Group>
          <Form.Group className="mb-2 mb-sm-5 text-left">
            <Row>
              <Col className="d-flex">
                <Button className="mb-sm-6 create-game-form-button green" type="submit" name="create">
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
                <Button className="btn create-game-form-button blue" type="submit" name="join">
                  JOIN VIA CODE
                </Button>
              </Col>
            </Row>
          </Form.Group>
        </Form>
        <HowToPlay></HowToPlay>
      </motion.div>
    </Container>
  )
}

export default CreateGameForm

//
