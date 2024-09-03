'use client'
import { createContext, useEffect, useState } from 'react'
import { GameStateEnum, GameStateForPlayer } from '../types/gameTypes'
import socket from '../socket'

interface GameContext {
  gameState: GameStateForPlayer | null
  isOwner: boolean
}

const GameContext = createContext<GameContext>({} as GameContext)

export function GameProvider({ children }: React.PropsWithChildren) {
  const [gameState, setGameState] = useState<GameStateForPlayer | null>(null)

  const isOwner = !!gameState && gameState.ownerID === gameState.player.socketID

  useEffect(() => {
    socket.on('updateGameState', ({ gameState }) => {
      console.log('updateGameState', gameState)
      setGameState(gameState)
    })

    return () => {
      socket.off('updateGameState')
    }
  })

  return (
    <GameContext.Provider
      value={{
        gameState,
        isOwner,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const testGameState: GameStateForPlayer = {
  gameID: '41d936',
  ownerID: 'xdhADjd6LuJYwpW_AAAX',
  player: {
    socketID: 'xdhADjd6LuJYwpW_AAAX',
    name: 'John',
    countInitialCards: 5,
    cards: [
      {
        cardCode: 'QH',
        secretID: 'card-1',
      },
      {
        cardCode: 'AD',
        secretID: 'card-2',
      },
      {
        cardCode: 'AH',
        secretID: 'card-3',
      },
      {
        cardCode: 'KS',
        secretID: 'card-4',
      },
      {
        cardCode: 'JD',
        secretID: 'card-5',
      },
    ],
    roundsWon: 0,
    initialGuess: -1,
    order: 1,
    readyForNewTurn: true,
  },
  opponents: [
    {
      socketID: 'geFAEZww6Tw48QsWAAAZ-1',
      name: 'mark',
      countInitialCards: 5,
      cards: [{ secretID: 'card-1' }, { secretID: 'card-2' }, { secretID: 'card-3' }, { secretID: 'card-4' }],
      roundsWon: 3,
      initialGuess: 3,
      order: 2,
      readyForNewTurn: true,
    },
    {
      socketID: 'geFAEZww6Tw48QsWAAAZ-2',
      name: 'elias',
      countInitialCards: 3,
      cards: [{ secretID: 'card-1' }, { secretID: 'card-2' }],
      roundsWon: 0,
      initialGuess: 1,
      order: 3,
      readyForNewTurn: true,
    },
    {
      socketID: 'geFAEZww6Tw48QsWAAAZ-3',
      name: 'terry',
      countInitialCards: 0,
      cards: [],
      roundsWon: 0,
      initialGuess: -1,
      order: 4,
      readyForNewTurn: true,
    },
  ],
  dealerID: 'xdhADjd6LuJYwpW_AAAX',
  waitedPlayerID: 'xdhADjd6LuJYwpW_AAAX',
  currentRound: 0,
  currentTurn: 1,
  currentState: GameStateEnum.PlayingCards,
  currentTurnInfo: {
    '1': {
      playedCards: [
        {
          card: { secretID: 'card-1', cardCode: 'AS' },
          player: { socketID: 'xdhADjd6LuJYwpW_AAAX', name: 'John' },
        },
        {
          card: { secretID: 'card-2', cardCode: '3C' },
          player: { socketID: 'geFAEZww6Tw48QsWAAAZ-1', name: 'mark' },
        },
      ],
      winnerID: null,
      starterID: 'xdhADjd6LuJYwpW_AAAX',
    },
  },
}

export default GameContext
