import deckAPI from './deckAPI'

export const initializeGame = async (gameState: GameState) => {
  const deck = await deckAPI.newShuffledDeck()

  const deckID = deck.deck_id
  const playerSockets = Object.keys(gameState.players)

  for (const socket of playerSockets) {
    const response = await Draw(deckID, 3, socket)
    gameState.board.remainingCards = response.remaining
    gameState.players[socket]!.hand = response.cards
  }

  const trumpCard = await Draw(deckID, 1)
  gameState.board.deckID = deckID
  // gameState.board.trumpCard = trumpCard.cards[0]!;
  gameState.turnOrder = playerSockets
}

export const createGameState = (gameID: string): GameState => {
  const MAX_CARDS = 40
  return {
    gameID,
    hasStarted: false,
    board: {
      deckID: null,
      // trumpCard: null,
      remainingCards: MAX_CARDS,
      // currentTrick: [null, null],
    },
    currentTurnIndex: 0,
    turnOrder: [],
    players: {},
  }
}

export const createPlayerState = (socketID: string): PlayerState => {
  return {
    socketID,
    name: null,
    hand: null,
    score: 0,
    cardsWon: [],
    isReady: false,
  }
}

export const Draw = async (deckID: string, count: number, socketID: string | null = null) => {
  const response = await deckAPI.drawCards(deckID, count)

  response.cards = response.cards.map((card) => ({
    ...card,
    cardOwnership: socketID,
    isVisible: true,
  }))
  return response
}

export const calculatePoints = (cards: string[], trumpSuit: unknown) => {
  // let winningCard = cards[0];
  // let total = getPoints(cards[0]);
  // for (let i = 1; i < cards.length; i++) {
  //   let currentCard = cards[i];
  //   if (currentCard.suit === winningCard.suit) {
  //     if (getFaceNumber(currentCard) > getFaceNumber(winningCard)) {
  //       winningCard = currentCard;
  //     }
  //   } else if (currentCard.suit === trumpSuit) {
  //     winningCard = currentCard;
  //   }
  //   total += getPoints(currentCard);
  // }
  // return { winnerID: winningCard.cardOwnership, points: total };
  return { winnerID: '', points: -1 }
}

export const updateGameState = async (
  gameID: string,
  deckID: string,
  ongoingGameState: GameState,
  ongoingBoardState: GameState,
) => {
  // let { players: newPlayers } = ongoingGameState;
  // let {
  //   // trumpCard,
  //   // currentTrick: newTrick,
  //   remainingCards: newRemainingCards,
  // } = ongoingBoardState;
  // const { winnerID, points } = calculatePoints(newTrick, trumpCard.suit);

  // newPlayers[winnerID] = {
  //   ...newPlayers[winnerID],
  //   score: newPlayers[winnerID].score + points,
  //   cardsWon: newPlayers[winnerID].cardsWon.concat(newTrick),
  // };

  // const winnerIndex = Object.entries(newPlayers).findIndex(
  //   ([playerID]) => playerID === winnerID
  // );
  // const playersArray = Object.entries(newPlayers);
  // const reorderedPlayers = playersArray
  //   .slice(winnerIndex)
  //   .concat(playersArray.slice(0, winnerIndex));
  // let nullIndex;

  // for (const [playerID, newPlayer] of reorderedPlayers) {
  //   nullIndex = newPlayer.hand.findIndex((card) => card === null);
  //   if (newRemainingCards === 0 && trumpCard?.isVisible === true) {
  //     await deckAPI.returnCardsToDeck(deckID, cards)
  //     trumpCard.isVisible = false;
  //   }
  //   if (nullIndex !== -1) {
  //     const response = await Draw(deckID, 1, playerID);
  //     newRemainingCards = response.remaining;
  //     newPlayer.hand[nullIndex] = response.cards[0];
  //   }
  // }

  // const completeBoardState = {
  //   deckID,
  //   trumpCard,
  //   remainingCards: newRemainingCards,
  //   currentTrick: [null, null],
  // };

  // const completeGameState = {
  //   ...ongoingGameState,
  //   board: completeBoardState,
  //   players: newPlayers,
  //   currentTurnIndex: null,
  // };

  return { completeGameState: {} as GameState, winnerID: '' }
}

const getPoints = (card: Card) => {
  switch (card.value) {
    case 'ACE':
      return 11
    case '7':
      return 10
    case 'KING':
      return 4
    case 'JACK':
      return 3
    case 'QUEEN':
      return 2
    default:
      return 0
  }
}

const getFaceNumber = (card: Card) => {
  switch (card.value) {
    case 'ACE':
      return 15
    case '7':
      return 14
    case 'KING':
      return 13
    case 'JACK':
      return 12
    case 'QUEEN':
      return 11
    default: // Palha
      return parseInt(card.value)
  }
}
