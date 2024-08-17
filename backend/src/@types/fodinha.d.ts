type CreateGameRoomResponse =
  | {
      gameID: number;
      success: true;
    }
  | {
      error: Error;
      success: false;
    };

type JoinGameRoomResponse =
  | {
      gameID: number;
      success: true;
    }
  | {
      error: Error;
      success: false;
    };

// interface InitialGameState {
//   gameID: string;
//   hasStarted: boolean;
//   board: {
//     deckID: null;
//     // trumpCard: null;
//     remainingCards: number;
//     // currentTrick: null[];
//   };
//   currentTurnIndex: number;
//   turnOrder: string[];
//   players: Record<string, PlayerState>;
// }

interface GameState {
  gameID: string;
  hasStarted: boolean;
  board: {
    deckID: null | string;
    // trumpCard: Card | null;
    remainingCards: number;
    // currentTrick: null[];
  };
  currentTurnIndex: number;
  turnOrder: string[];
  players: Record<string, PlayerState>;
}

interface PlayerState {
  socketID: string;
  name: null;
  hand: Card[] | null;
  score: number;
  cardsWon: never[];
  isReady: boolean;
}
