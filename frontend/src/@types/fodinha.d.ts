type ICreateGameRoom =
  | {
      gameID: number;
      success: true;
    }
  | {
      error: Error;
      success: false;
    };

type IJoinGameRoom =
  | {
      gameID: number;
      success: true;
    }
  | {
      error: Error;
      success: false;
    };
