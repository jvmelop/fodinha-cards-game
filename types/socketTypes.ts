type CreateGameRoomResponse = { gameID: string; success: true} | { error: Error; success: false }
type JoinGameRoomResponse = { gameID: string; success: true} | { error: Error; success: false }
type LeaveGameRoomResponse = { success: true} | { error: Error; success: false }

export interface ServerToClientEvents {
  playerJoined: (data: { playerNames: string[] }) => void
  canStartGame: (data: { canStartGame: boolean }) => void
  playerDisconnected: () => void
}

export interface ClientToServerEvents {
  createGameRoom: (data: { nickname: string }, callback: (response: CreateGameRoomResponse) => void) => void
  joinGameRoom: (data: { gameID: string; nickname: string }, callback: (response: JoinGameRoomResponse) => void) => void
  leaveGameRoom: (callback: (response: LeaveGameRoomResponse) => void) => void
  onPlayerReady: () => void
}

// interface SocketData {
//   name: string
//   age: number
// }
