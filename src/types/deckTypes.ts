export interface CardAPI {
  code: string
  value: string
  suit: string
}

export interface ReturnCards {
  success: boolean
  shuffled: boolean
  remaining: number
  piles: {
    discard: {
      remaining: number
    }
  }
}
