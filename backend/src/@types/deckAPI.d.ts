interface NewShuffleResponse {
  success: boolean;
  deck_id: string;
  shuffled: boolean;
  remaining: number;
}

interface Card {
  code: string;
  image: string;
  images: {
    svg: string;
    png: string;
  };
  value: string;
  suit: string;
}

interface DrawCardsResponse {
  success: boolean;
  deck_id: string;
  cards: Card[];
  remaining: number;
}

interface ReturnCards {
  success: boolean;
  deck_id: string;
  shuffled: boolean;
  remaining: number;
  piles: {
    discard: {
      remaining: number;
    };
  };
}
