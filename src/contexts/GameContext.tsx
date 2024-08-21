'use client'
import { createContext, useState } from 'react'
import { GameStateForPlayer } from '../types/gameTypes'

export interface GameContext {
  gameState: GameStateForPlayer | null
  updateGameState: (gameState: GameStateForPlayer | null) => void
  isOwner: boolean
}

const GameContext = createContext<GameContext>({} as GameContext)

export function GameProvider({ children }: React.PropsWithChildren) {
  const [gameState, setGameState] = useState<GameStateForPlayer | null>(null)

  const isOwner = !!gameState && gameState.ownerID === gameState.player.socketID

  function updateGameState(gameState: GameStateForPlayer | null) {
    setGameState(gameState)
  }

  return (
    <GameContext.Provider
      value={{
        gameState,
        updateGameState,
        isOwner,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

// const test = {
//   gameID: '',
//   ownerID: '',
//   player: {
//     socketID: '',
//     nickname: '',
//     countInitialCards: 5,
//     cards: [],
//     roundsWon: 0,
//     initialGuess: -1,
//     order: 1,
//     readyForNewTurn: true,
//   },
//   opponents: [],
//   dealerID: '',
//   waitedPlayerID: '',
//   currentRound: 0,
//   currentTurn: 0,
//   currentState: GameStateEnum.PlayingRounds,
//   currentTurnInfo: {},
// }

export default GameContext
