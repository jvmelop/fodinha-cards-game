import bodyParser from "body-parser"
import cors from "cors"
import crypto from "crypto"
import dotenv from "dotenv"
import express from "express"
import http from "http"
import { Server } from "socket.io"

import { ClientToServerEvents, ServerToClientEvents } from "../src/types/socketTypes"
import GameActionError from "./GameActionError"
import GameManager from "./GameManager"
import serveStaticFiles from "./serveStaticFiles"

dotenv.config()

const app = express()

app.use(cors())
app.use(bodyParser.urlencoded({ extended: true }))
app.use(bodyParser.json())
app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok" })
})

const server = http.createServer(app)

const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: { origin: "*" },
})

// Serve the static files from the React app
if (process.env.NODE_ENV === "production") {
  serveStaticFiles(app)
}

// Delays code by a specified amount (in milliseconds)
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const games: Record<string, GameManager> = {}
const socketToGameMap: Record<string, string> = {}

function getPayloadField(payload: unknown, field: string): unknown {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) return undefined
  return (payload as Record<string, unknown>)[field]
}

function readStringField(payload: unknown, field: string, errorMessage: string) {
  const value = getPayloadField(payload, field)
  if (typeof value !== "string") throw new GameActionError(errorMessage)
  return value
}

function getPlayerGame(socketID: string) {
  const gameID = socketToGameMap[socketID]
  if (!gameID) return null
  return games[gameID] ?? null
}

function broadcastGameUpdate(gameManager: GameManager, socketToIgnore?: string) {
  gameManager.arrPlayers.forEach((player) => {
    if (socketToIgnore && player.socketID === socketToIgnore) return

    io.to(player.socketID).emit("updateGameState", {
      gameState: gameManager.getGameStateForPlayer(player.socketID),
    })
  })
}

function broadcastEvent<K extends keyof ServerToClientEvents>(
  gameManager: GameManager,
  event: K,
  ...args: Parameters<ServerToClientEvents[K]>
) {
  gameManager.arrPlayers.forEach((player) => {
    io.to(player.socketID).emit(event, ...args)
  })
}

// IO handler for new socket connection
io.on("connection", (socket) => {
  console.log(`Socket ${socket.id} connected.`)

  // Event handler for creating a game room
  socket.on("createGameRoom", (payload, callback) => {
    if (typeof callback !== "function") return

    try {
      if (socketToGameMap[socket.id]) {
        throw new GameActionError("Leave your current room before creating another one.")
      }

      const name = readStringField(payload, "name", "Enter a valid player name.")
      let gameID = crypto.randomBytes(3).toString("hex")
      while (games[gameID]) {
        gameID = crypto.randomBytes(3).toString("hex")
      }

      const gameManager = new GameManager(gameID, socket.id, name)

      socketToGameMap[socket.id] = gameID
      games[gameID] = gameManager
      socket.join(gameID)

      broadcastGameUpdate(gameManager)

      callback({ gameState: gameManager.getGameStateForPlayer(socket.id), success: true })
    } catch (error) {
      callback({ error: error instanceof Error ? error : new Error("Could not create the game room."), success: false })
    }
  })

  // Event handler for joining a game room
  socket.on("joinGameRoom", (payload, callback) => {
    if (typeof callback !== "function") return

    try {
      if (socketToGameMap[socket.id]) {
        throw new GameActionError("Leave your current room before joining another one.")
      }

      const requestedGameID = readStringField(payload, "gameID", "Enter a valid 6-character game code.")
      if (!/^[0-9a-f]{6}$/i.test(requestedGameID)) {
        throw new GameActionError("Enter a valid 6-character game code.")
      }

      const gameID = requestedGameID.toLowerCase()
      const name = readStringField(payload, "name", "Enter a valid player name.")
      const gameManager = games[gameID]

      if (!gameID || !gameManager) {
        callback({
          success: false,
          error: new Error("Game does not exist."),
        })
        return
      }

      if (gameManager.hasStarted) {
        throw new GameActionError("This game has already started and no longer accepts players.")
      }

      gameManager.addPlayer(socket.id, name)
      socketToGameMap[socket.id] = gameID

      if (!socket.rooms.has(gameID)) {
        socket.join(gameID)
      }

      broadcastGameUpdate(gameManager)

      callback({ gameState: gameManager.getGameStateForPlayer(socket.id), success: true })

      io.to(gameManager.ownerID).emit("canStartGame", { canStartGame: gameManager.canStartGame() })
    } catch (error) {
      callback({ error: error as Error, success: false })
    }
  })

  // Event handler for leaving a game room
  socket.on("leaveGameRoom", (callback) => {
    if (typeof callback !== "function") return

    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        callback({
          success: false,
          error: new Error("Game does not exist."),
        })
        return
      }

      if (gameManager.hasStarted) {
        throw new GameActionError("A player cannot leave through the waiting-room action after the game starts.")
      }

      if (gameManager.ownerID === socket.id) {
        killGame(new Error("The owner left the room."), false)
        callback({ success: true })
        return
      }

      removePlayerFromWaiting(gameManager)

      callback({ success: true })
    } catch (error) {
      callback({ error: error instanceof Error ? error : new Error("Could not leave the game room."), success: false })
    }
  })

  socket.on("startGame", async () => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        throw new GameActionError("You are not in a game.")
      }

      if (gameManager.ownerID !== socket.id) {
        throw new GameActionError("Only the room owner can start the game.")
      }

      if (!gameManager.canStartGame()) {
        throw new GameActionError("The game needs at least two players and must still be waiting.")
      }

      await gameManager.startGame()

      broadcastGameUpdate(gameManager)
    } catch (err) {
      handleGameError(err)
    }
  })

  socket.on("cardSelected", async (payload) => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        throw new GameActionError("You are not in a game.")
      }

      const cardSecretID = readStringField(payload, "cardSecretID", "Select a valid card.")
      const roundEnded = await gameManager.setPlayerMove(socket.id, cardSecretID)

      broadcastGameUpdate(gameManager)

      if (!roundEnded) return

      await delay(3000)

      await gameManager.afterRoundEnded()

      broadcastGameUpdate(gameManager)
    } catch (err) {
      handleGameError(err)
    }
  })

  socket.on("playerGuess", (payload) => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        throw new GameActionError("You are not in a game.")
      }

      const guessValue = getPayloadField(payload, "guessValue")
      if (typeof guessValue !== "number" || !Number.isSafeInteger(guessValue)) {
        throw new GameActionError("Choose a whole-number guess.")
      }

      gameManager.setPlayerGuess(socket.id, guessValue)

      broadcastGameUpdate(gameManager)
    } catch (err) {
      handleGameError(err)
    }
  })

  socket.on("playerReady", async () => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        throw new GameActionError("You are not in a game.")
      }

      await gameManager.setPlayerReady(socket.id)

      broadcastGameUpdate(gameManager)
    } catch (err) {
      handleGameError(err)
    }
  })

  // Event handler for when a socket disconnects
  socket.on("disconnect", () => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        console.log(`Socket ${socket.id} disconnected.`)
        return
      }

      if (gameManager.hasStarted || gameManager.ownerID === socket.id) {
        killGame(new Error(gameManager.hasStarted ? "A player has left the game" : "The owner left the room."), false)
      } else {
        removePlayerFromWaiting(gameManager)
        broadcastGameUpdate(gameManager, socket.id)
      }

      console.log(`Socket ${socket.id} disconnected.`)
    } catch (error) {
      killGame(error as Error)
    }
  })

  function killGame(err: Error, log = true) {
    const gameManager = getPlayerGame(socket.id)
    if (!gameManager) {
      if (log) console.error(err)
      return
    }

    gameManager.arrPlayers.forEach((player) => {
      delete socketToGameMap[player.socketID]
    })
    delete games[gameManager.gameID]
    broadcastEvent(gameManager, "gameClosed", { message: err.message })

    if (log) {
      console.log("\nERROR! Game", gameManager.gameID)
      console.error(err)
    }
  }

  function handleGameError(error: unknown) {
    if (error instanceof GameActionError) {
      socket.emit("actionError", { message: error.message })
      return
    }

    killGame(error instanceof Error ? error : new Error("Unexpected game error."))
  }

  async function removePlayerFromWaiting(gameManager: GameManager) {
    gameManager.removePlayer(socket.id)

    delete socketToGameMap[socket.id]

    if (socket.rooms.has(gameManager.gameID)) {
      socket.leave(gameManager.gameID)
    }

    broadcastGameUpdate(gameManager, socket.id)

    io.to(gameManager.ownerID).emit("canStartGame", { canStartGame: gameManager.canStartGame() })
  }
})

const port = Number(process.env.PORT || process.env.REACT_APP_SERVER_PORT || 8000)

server.listen(port, "0.0.0.0", () => {
  console.log(`Server is listening on port ${port}`)
})
