type CreateGameRoomResponse =
  | {
      gameID: number
      success: true
    }
  | {
      error: Error
      success: false
    }

type JoinGameRoomResponse =
  | {
      gameID: number
      success: true
    }
  | {
      error: Error
      success: false
    }

interface Player {
  socketID: string
  nickname: string
  countInitialCards: number
  cards: Card[]
  roundsWon: number
  initialGuess: number
  order: number
  readyForNewTurn: boolean
}

interface Opponent {
  nickname: string
  countInitialCards: number
  countCardsInHand: number
  roundsWon: number
  initialGuess: number
  order: number
}

enum GameStateEnum {
  Guesses,
  PlayingRounds,
  ClosingTurn,
}

type CurrentTurnRoundInfo = { playedCards: Record<string, string>; winnerID: string } | null

type CurrentTurnInfo = Record<string, CurrentTurnRoundInfo>

interface GameStateForPlayer {
  player: Player
  opponents: Opponent[]
  dealerID: string
  waitedPlayerID: string | null
  currentRound: number
  currentTurn: number
  currentState: GameStateEnum
  currentTurnInfo: CurrentTurnInfo
}
