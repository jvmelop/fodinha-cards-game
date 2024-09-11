import express from 'express'
import cors from 'cors'
import http /* { get } */ from 'http'
import crypto from 'crypto'
import bodyParser from 'body-parser'
import { Server, Socket } from 'socket.io'
import GameManager from './GameManager'
import { ClientToServerEvents, ServerToClientEvents } from '../types/socketTypes'

const app = express()

app.use(cors())
app.use(bodyParser.urlencoded({ extended: true }))
app.use(bodyParser.json())

const server = http.createServer(app)

const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: { origin: '*' },
})

// Serve the static files from the React app
// app.use(express.static(path.join(__dirname, '../build')));

// app.use(express.static('build', {
//   setHeaders: (res, path) => {
//     if (path.endsWith('.js')) {
//       res.setHeader('Content-Type', 'application/javascript');
//     }
//   }
// }));

// Define a route that serves static JS files
// app.use('/static/js', express.static(path.join(__dirname, '../build/static/js'), {
//   setHeaders: function (res, path) {
//     if (path.endsWith('.js')) {
//       res.setHeader('Content-Type', 'application/javascript');
//     }
//   }
// }));

// Define a route that serves the index.html file
// __dirname : It will resolve to your project folder
// app.get('/*', function (req, res) {
//   res.sendFile(path.join(__dirname, '../../frontend/build', 'index.html'));
// });

// Catch-all route that serves the index.html file for any other routes
// app.get('*', function (req, res) {
//   res.sendFile(path.join(__dirname, '../../build', 'index.html'));
// });

// Delays code by a specified amount (in milliseconds)
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Sends two updates of game state to each client; an ongoing game state (for animation) and then the final complete game state
// const sendUpdate = async (
//   gameID: string,
//   deckID: string,
//   gameState: GameState,
//   ongoingGameState: GameState,
//   ongoingBoardState: GameState,
// ) => {
//   const { completeGameState, winnerID } = await updateGameState(gameID, deckID, ongoingGameState, ongoingBoardState)

//   games[gameID] = {
//     ...completeGameState,
//     currentTurnIndex: gameState.turnOrder.indexOf(winnerID),
//   }

//   io.to(gameID).emit('getGameStateResponse', {
//     gameState: {
//       ...ongoingGameState,
//       currentTurnIndex: gameState.turnOrder.indexOf(winnerID),
//     },
//     success: true,
//   })

//   io.to(gameID).emit('getGameStateResponse', {
//     gameState: {
//       ...completeGameState,
//       currentTurnIndex: gameState.turnOrder.indexOf(winnerID),
//     },
//     success: true,
//   })

//   // Check if all players have empty hands and emit event for winning state if applicable
//   if (Object.values(completeGameState.players).every((player) => player.hand?.every((card) => card == null))) {
//     io.to(gameID).emit('getWinningStateResponse', {
//       gameState: {
//         ...completeGameState,
//         currentTurnIndex: gameState.turnOrder.indexOf(winnerID),
//       },
//       success: true,
//     })
//   }
// }

const games: Record<string, GameManager> = {}
const socketToGameMap: Record<string, string> = {}

function getPlayerGame(socketID: string) {
  const gameID = socketToGameMap[socketID]
  if (!gameID) return null
  return games[gameID]!
}

function broadcastGameUpdate(gameManager: GameManager, socketToIgnore?: string) {
  gameManager.arrPlayers.forEach((player) => {
    if (socketToIgnore && player.socketID === socketToIgnore) return

    io.to(player.socketID).emit('updateGameState', {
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
io.on('connection', (socket) => {
  console.log(`Socket ${socket.id} connected.`)

  // Event handler for creating a game room
  socket.on('createGameRoom', async ({ name }, callback) => {
    try {
      const gameID = crypto.randomBytes(3).toString('hex')
      const gameManager = new GameManager(gameID, socket.id, name)

      socketToGameMap[socket.id] = gameID
      games[gameID] = gameManager
      socket.join(gameID)

      broadcastGameUpdate(gameManager)

      callback({ gameState: gameManager.getGameStateForPlayer(socket.id), success: true })
    } catch (error) {
      callback({ error: error as Error, success: false })
    }
  })

  // Event handler for joining a game room
  socket.on('joinGameRoom', ({ gameID, name }, callback) => {
    try {
      const gameManager = games[gameID]

      if (!gameID || !gameManager) {
        callback({
          success: false,
          error: new Error('Game does not exist.'),
        })
        return
      }

      gameManager.addPlayer(socket.id, name)
      socketToGameMap[socket.id] = gameID

      if (!socket.rooms.has(gameID)) {
        socket.join(gameID)
      }

      broadcastGameUpdate(gameManager)

      callback({ gameState: gameManager.getGameStateForPlayer(socket.id), success: true })

      io.to(gameManager.ownerID).emit('canStartGame', { canStartGame: gameManager.canStartGame() })
    } catch (error) {
      callback({ error: error as Error, success: false })
    }
  })

  // Event handler for leaving a game room
  socket.on('leaveGameRoom', (callback) => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        callback({
          success: false,
          error: new Error('Game does not exist.'),
        })
        return
      }

      removePlayerFromWaiting(gameManager)

      callback({ success: true })
    } catch (error) {
      callback({ error: error as Error, success: false })
    }
  })

  socket.on('startGame', async () => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        throw new Error(`Player ${socket.id} is not in a game.`)
      }

      if (!gameManager.canStartGame()) {
        throw new Error(`Cannot start the game.`)
      }

      await gameManager.startGame()

      broadcastGameUpdate(gameManager)
    } catch (err) {
      killGame(err as Error)
    }
  })

  socket.on('cardSelected', async ({ cardSecretID }) => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        throw new Error(`Player ${socket.id} is not in a game.`)
      }

      const roundEnded = await gameManager.setPlayerMove(socket.id, cardSecretID)

      broadcastGameUpdate(gameManager)

      if (!roundEnded) return

      await delay(3000)

      await gameManager.afterRoundEnded()

      broadcastGameUpdate(gameManager)
    } catch (err) {
      killGame(err as Error)
    }
  })

  socket.on('playerGuess', async ({ guessValue }) => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        throw new Error(`Player ${socket.id} is not in a game.`)
      }

      gameManager.setPlayerGuess(socket.id, guessValue)

      broadcastGameUpdate(gameManager)
    } catch (err) {
      killGame(err as Error)
    }
  })

  socket.on('playerReady', async () => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        throw new Error(`Player ${socket.id} is not in a game.`)
      }

      await gameManager.setPlayerReady(socket.id)

      broadcastGameUpdate(gameManager)
    } catch (err) {
      killGame(err as Error)
    }
  })

  // Event handler for when a socket disconnects
  socket.on('disconnect', () => {
    try {
      const gameManager = getPlayerGame(socket.id)

      if (!gameManager) {
        console.log(`Socket ${socket.id} disconnected.`)
        return
      }

      if (gameManager.hasStarted || gameManager.ownerID === socket.id) {
        killGame(new Error(gameManager.hasStarted ? 'A player has left the game' : 'The owner left the room.'))
      } else {
        removePlayerFromWaiting(gameManager)
        broadcastGameUpdate(gameManager, socket.id)
      }

      console.log(`Socket ${socket.id} disconnected.`)
    } catch (error) {
      killGame(error as Error)
    } finally {
      console.log('games:', Object.keys(games).join(', '))
    }
  })

  function killGame(err: Error) {
    const gameManager = getPlayerGame(socket.id)!

    delete socketToGameMap[socket.id]
    delete games[gameManager.gameID]
    broadcastEvent(gameManager, 'gameClosed', {
      message: err.message,
      gameState: gameManager.getGameStateForPlayer(socket.id),
    })
  }

  async function removePlayerFromWaiting(gameManager: GameManager) {
    gameManager.removePlayer(socket.id)

    delete socketToGameMap[socket.id]

    if (socket.rooms.has(gameManager.gameID)) {
      socket.leave(gameManager.gameID)
    }

    broadcastGameUpdate(gameManager, socket.id)

    io.to(gameManager.ownerID).emit('canStartGame', { canStartGame: gameManager.canStartGame() })
  }
})

const port = process.env.PORT || 8000

server.listen(port, () => {
  console.log(`Server is listening on port ${port}`)
})
