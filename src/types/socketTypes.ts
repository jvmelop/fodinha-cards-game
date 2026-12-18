import { GameStateForPlayer } from "./gameTypes"

type CreateGameRoomResponse = { gameState: GameStateForPlayer; success: true } | { error: Error; success: false }
type JoinGameRoomResponse = { gameState: GameStateForPlayer; success: true } | { error: Error; success: false }
type LeaveGameRoomResponse = { success: true } | { error: Error; success: false }

export interface ServerToClientEvents {
  updateGameState: (data: { gameState: GameStateForPlayer }) => void
  canStartGame: (data: { canStartGame: boolean }) => void
  gameClosed: (data: { message: string }) => void
  actionError: (data: { message: string }) => void
  gameStarted: () => void
}

export interface ClientToServerEvents {
  createGameRoom: (data: { name: string }, callback: (response: CreateGameRoomResponse) => void) => void
  joinGameRoom: (data: { gameID: string; name: string }, callback: (response: JoinGameRoomResponse) => void) => void
  leaveGameRoom: (callback: (response: LeaveGameRoomResponse) => void) => void
  startGame: () => void
  playerReady: () => void
  cardSelected: (data: { cardSecretID: string }) => void
  playerGuess: (data: { guessValue: number }) => void
}
