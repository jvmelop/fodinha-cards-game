'use client'
import { createContext, useEffect, useState } from 'react'
import { GameStateEnum, GameStateForPlayer } from '../types/gameTypes'
import socket from '../socket'

interface Settings {
  'auto-ready': boolean
  'auto-play-alone': boolean
}

interface GameContext {
  gameState: GameStateForPlayer | null
  isOwner: boolean
  getPlayerNameAndColor: (socketID: string) => { color: string; name: string }
  toggleSetting: (k: keyof Settings) => void
  playerSettings: Settings
}

const GameContext = createContext<GameContext>({} as GameContext)

const colors = ['#ff0000', '#0dcaf0', 'orange', 'magenta']

export function GameProvider({ children }: React.PropsWithChildren) {
  const [gameState, setGameState] = useState<GameStateForPlayer | null>(null)

  const isOwner = !!gameState && gameState.ownerID === gameState.player.socketID

  const [settings, setSettings] = useState<Settings>({
    'auto-ready': JSON.parse(localStorage.getItem('auto-ready') || 'false'),
    'auto-play-alone': JSON.parse(localStorage.getItem('auto-play-alone') || 'false'),
  })

  useEffect(() => {
    socket.on('updateGameState', ({ gameState }) => {
      console.log('updateGameState', gameState) // FOR DEV
      setGameState(gameState)
    })

    return () => {
      socket.off('updateGameState')
    }
  })

  function toggleSetting(key: keyof Settings) {
    const newValue = !settings[key]

    localStorage.setItem(key, String(newValue))

    setSettings((prevSettings) => ({ ...prevSettings, [key]: newValue }))
  }

  function getPlayerNameAndColor(socketID: string) {
    if (!gameState) return { color: '', name: '' }

    const players = [...gameState.opponents, gameState.player].sort((p1, p2) => p1.order - p2.order)

    const index = players.findIndex((player) => player.socketID === socketID)

    if (index === -1) return { color: '', name: '' }

    return { color: colors[index]!, name: players[index]!.name }
  }

  return (
    <GameContext.Provider
      value={{
        gameState,
        isOwner,
        getPlayerNameAndColor,
        toggleSetting,
        playerSettings: { ...settings },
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
    initialGuess: 2,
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
      initialGuess: 0,
      order: 4,
      readyForNewTurn: true,
    },
  ],
  gameWinnerID: null,
  dealerID: 'xdhADjd6LuJYwpW_AAAX',
  waitedPlayerID: 'xdhADjd6LuJYwpW_AAAX',
  currentRound: 0,
  currentTurn: 1,
  currentState: GameStateEnum.Guesses,
  currentTurnInfo: {
    powerCard: 'JD',
    rounds: {
      '1': {
        playedCards: [
          {
            card: { secretID: 'card-1', cardCode: 'AS' },
            player: { socketID: 'xdhADjd6LuJYwpW_AAAX', name: 'John' },
          },
          {
            card: { secretID: 'card-2', cardCode: 'KD' },
            player: { socketID: 'geFAEZww6Tw48QsWAAAZ-1', name: 'mark' },
          },
          {
            card: { secretID: 'card-3', cardCode: 'QS' },
            player: { socketID: 'geFAEZww6Tw48QsWAAAZ-2', name: 'elias' },
          },
          {
            card: { secretID: 'card-3', cardCode: '2C' },
            player: { socketID: 'geFAEZww6Tw48QsWAAAZ-3', name: 'terry' },
          },
        ],
        winnerID: 'xdhADjd6LuJYwpW_AAAX',
        starterID: 'xdhADjd6LuJYwpW_AAAX',
      },
      '2': {
        playedCards: [
          {
            card: { secretID: 'card-1', cardCode: '2C' },
            player: { socketID: 'xdhADjd6LuJYwpW_AAAX', name: 'John' },
          },
          {
            card: { secretID: 'card-2', cardCode: '3H' },
            player: { socketID: 'geFAEZww6Tw48QsWAAAZ-1', name: 'mark' },
          },
        ],
        winnerID: 'geFAEZww6Tw48QsWAAAZ-3',
        starterID: 'xdhADjd6LuJYwpW_AAAX',
      },
    },
  },
}

export default GameContext
