'use client'
import { createContext, useState } from 'react'
import { GameStateEnum, GameStateForPlayer } from '../types/gameTypes'

interface GameContext {
  gameState: GameStateForPlayer | null
  updateGameState: (gameState: GameStateForPlayer | null) => void
  isOwner: boolean
}

const GameContext = createContext<GameContext>({} as GameContext)

export function GameProvider({ children }: React.PropsWithChildren) {
  const [gameState, setGameState] = useState<GameStateForPlayer | null>(testGameState)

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

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const testGameState = {
  gameID: '41d936',
  ownerID: 'xdhADjd6LuJYwpW_AAAX',
  player: {
    socketID: 'xdhADjd6LuJYwpW_AAAX',
    nickname: 'John',
    countInitialCards: 5,
    cards: [
      {
        code: 'QH',
        image: 'https://deckofcardsapi.com/static/img/QH.png',
        images: {
          svg: 'https://deckofcardsapi.com/static/img/QH.svg',
          png: 'https://deckofcardsapi.com/static/img/QH.png',
        },
        value: 'QUEEN',
        suit: 'HEARTS',
      },
      {
        code: 'AD',
        image: 'https://deckofcardsapi.com/static/img/aceDiamonds.png',
        images: {
          svg: 'https://deckofcardsapi.com/static/img/aceDiamonds.svg',
          png: 'https://deckofcardsapi.com/static/img/aceDiamonds.png',
        },
        value: 'ACE',
        suit: 'DIAMONDS',
      },
      {
        code: 'AH',
        image: 'https://deckofcardsapi.com/static/img/AH.png',
        images: {
          svg: 'https://deckofcardsapi.com/static/img/AH.svg',
          png: 'https://deckofcardsapi.com/static/img/AH.png',
        },
        value: 'ACE',
        suit: 'HEARTS',
      },
      {
        code: 'KS',
        image: 'https://deckofcardsapi.com/static/img/KS.png',
        images: {
          svg: 'https://deckofcardsapi.com/static/img/KS.svg',
          png: 'https://deckofcardsapi.com/static/img/KS.png',
        },
        value: 'KING',
        suit: 'SPADES',
      },
      {
        code: 'JD',
        image: 'https://deckofcardsapi.com/static/img/JD.png',
        images: {
          svg: 'https://deckofcardsapi.com/static/img/JD.svg',
          png: 'https://deckofcardsapi.com/static/img/JD.png',
        },
        value: 'JACK',
        suit: 'DIAMONDS',
      },
    ],
    roundsWon: 0,
    initialGuess: -1,
    order: 1,
    readyForNewTurn: true,
  },
  opponents: [
    {
      socketID: 'geFAEZww6Tw48QsWAAAZ',
      nickname: '41d936',
      countInitialCards: 5,
      countCardsInHand: 5,
      roundsWon: 0,
      initialGuess: -1,
      order: 2,
    },
  ],
  dealerID: 'xdhADjd6LuJYwpW_AAAX',
  waitedPlayerID: 'geFAEZww6Tw48QsWAAAZ',
  currentRound: 0,
  currentTurn: 1,
  currentState: GameStateEnum.Creating,
  currentTurnInfo: {},
}

export default GameContext
