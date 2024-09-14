import { CardAPI } from './deckTypes'

export interface Card extends CardAPI {
  secretID: string
}

export interface CardClientSide {
  secretID: string
  cardCode?: string
}

export interface Player {
  socketID: string
  name: string
  countInitialCards: number
  cards: Card[]
  roundsWon: number
  initialGuess: number
  order: number
  readyForNewTurn: boolean
}

export interface PlayerClientSide extends Omit<Player, 'cards'> {
  cards: CardClientSide[]
}

export enum GameStateEnum {
  Creating = 'Creating',
  Guesses = 'Guesses',
  PlayingCards = 'PlayingCards',
  RoundEnded = 'RoundEnded',
  TurnEnded = 'TurnEnded',
  GameEnded = 'GameEnded',
}

export type PlayedCard<S extends 'client' | 'server'> = {
  card: S extends 'server' ? Card : CardClientSide
  player: { socketID: string; name: string }
}

export type CurrentTurnRoundInfo<S extends 'server' | 'client'> = {
  playedCards: PlayedCard<S>[]
  winnerID: string | null
  starterID: string
} | null

export type CurrentTurnInfo<S extends 'server' | 'client'> = Record<string, CurrentTurnRoundInfo<S>>

export interface GameStateForPlayer {
  gameID: string
  ownerID: string
  player: PlayerClientSide
  opponents: PlayerClientSide[]
  dealerID: string
  waitedPlayerID: string | null
  currentRound: number
  currentTurn: number
  currentState: GameStateEnum
  currentTurnInfo: CurrentTurnInfo<'client'>
  gameWinnerID: string | null
}
