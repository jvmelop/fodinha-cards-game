export interface NewShuffleResponse {
  success: boolean
  deck_id: string
  shuffled: boolean
  remaining: number
}

export interface CardAPI {
  code: string
  image: string
  images: {
    svg: string
    png: string
  }
  value: string
  suit: string
}

export interface DrawCardsResponse {
  success: boolean
  deck_id: string
  cards: CardAPI[]
  remaining: number
}

export interface ReturnCards {
  success: boolean
  deck_id: string
  shuffled: boolean
  remaining: number
  piles: {
    discard: {
      remaining: number
    }
  }
}
