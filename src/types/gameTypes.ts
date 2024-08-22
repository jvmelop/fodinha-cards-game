import { Card } from './deckAPITypes'

export interface Player {
  socketID: string
  nickname: string
  countInitialCards: number
  cards: Card[]
  roundsWon: number
  initialGuess: number
  order: number
  readyForNewTurn: boolean
}

export interface Opponent {
  socketID: string
  nickname: string
  countInitialCards: number
  countCardsInHand: number
  roundsWon: number
  initialGuess: number
  order: number
}

export enum GameStateEnum {
  Creating = 'Creating',
  Guesses = 'Guesses',
  PlayingCards = 'PlayingCards',
  ClosingTurn = 'ClosingTurn',
}

export type CurrentTurnRoundInfo = { playedCards: Record<string, string>; winnerID: string } | null

export type CurrentTurnInfo = Record<string, CurrentTurnRoundInfo>

export interface GameStateForPlayer {
  gameID: string
  ownerID: string
  player: Player
  opponents: Opponent[]
  dealerID: string
  waitedPlayerID: string | null
  currentRound: number
  currentTurn: number
  currentState: GameStateEnum
  currentTurnInfo: CurrentTurnInfo
}
