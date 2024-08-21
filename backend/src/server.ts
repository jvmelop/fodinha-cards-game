import express from 'express'
import cors from 'cors'
import http /* { get } */ from 'http'
import crypto from 'crypto'
import bodyParser from 'body-parser'
import { Server } from 'socket.io'
import GameController from './GameController'
import { ClientToServerEvents, ServerToClientEvents } from '../../types/socketTypes'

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
// const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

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

const games: Record<string, GameController> = {}
const socketToGameMap: Record<string, string> = {}

function getPlayerGame(socketID: string) {
  const gameID = socketToGameMap[socketID]
  if (!gameID) throw new Error(`Player ${socketID} is not in a game.`)
  return games[gameID]!
}

// IO handler for new socket connection
io.on('connection', (socket) => {
  console.log(`Socket ${socket.id} connected.`)

  // Event handler for creating a game room
  socket.on('createGameRoom', ({ nickname }, callback) => {
    console.log('\ncreateGameRoom\n')
    try {
      const gameID = crypto.randomBytes(3).toString('hex')
      const gameController = new GameController(gameID, socket.id, nickname)

      socketToGameMap[socket.id] = gameID
      games[gameID] = gameController
      socket.join(gameID)

      callback({ gameID, success: true })
    } catch (error) {
      console.log('error', error)
      callback({ error: error as Error, success: false })
    }
  })

  // Event handler for joining a game room
  socket.on('joinGameRoom', ({ gameID, nickname }, callback) => {
    console.log('\njoinGameRoom\n')
    const gameController = games[gameID]

    if (!gameID || !gameController) {
      callback({
        success: false,
        error: new Error('Game does not exist.'),
      })
      return
    }

    gameController.addPlayer(socket.id, nickname)
    socketToGameMap[socket.id] = gameID

    if (!socket.rooms.has(gameID)) {
      socket.join(gameID)
    }

    callback({ gameID, success: true })

    socket.to(gameID).emit('playerJoined', { playerNames: gameController.playerNames })

    io.to(gameController.ownerID).emit('canStartGame', { canStartGame: gameController.canStartGame() })
  })

  // Event handler for leaving a game room
  socket.on('leaveGameRoom', (callback) => {
    console.log('\nleaveGameRoom\n')
    const gameController = getPlayerGame(socket.id)

    if (!gameController) {
      callback({
        success: false,
        error: new Error('Game does not exist.'),
      })
      return
    }

    gameController.removePlayer(socket.id)
    delete socketToGameMap[socket.id]

    if (socket.rooms.has(gameController.gameID)) {
      socket.leave(gameController.gameID)
    }

    callback({ success: true })

    socket.to(gameController.gameID).emit('playerJoined', { playerNames: gameController.playerNames })
    io.to(gameController.ownerID).emit('canStartGame', { canStartGame: gameController.canStartGame() })
  })

  // socket.on('startGame', async () => {
  //   const gameController = getPlayerGame(socket.id)
  //   if (!gameController.canStartGame()) throw new Error('Cannot start game')
  //   await gameController.startGame()
  // })

  // // Event handler for when a player has joined a room and is ready
  // socket.on('playerReady', async () => {
  //   const gameController = getPlayerGame(socket.id)
  //   gameController.setPlayerReady(socket.id)
  // })

  // Event handler for when a socket disconnects
  socket.on('disconnect', () => {
    // const gameController = getPlayerGame(socket.id)
    // socket.to(gameController.gameID).emit('playerDisconnected')
    // delete socketToGameMap[socket.id]
    // delete games[gameController.gameID]
    console.log(`Socket ${socket.id} disconnected.`)
  })
})

const port = process.env.PORT || 8000

server.listen(port, () => {
  console.log(`Server is listening on port ${port}`)
})
