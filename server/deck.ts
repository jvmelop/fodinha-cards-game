import { CardAPI } from "../src/types/deckTypes"

export const cardValues = ["4", "5", "6", "7", "Q", "J", "K", "A", "2", "3"]
const cardSuits = ["S", "D", "C", "H"]
const cardCodes = cardValues.flatMap((value) => cardSuits.map((suit) => `${value}${suit}`))

const cardMapFunction = (code: string): CardAPI => {
  return {
    code,
    value: code.charAt(0),
    suit: code.charAt(1),
  }
}

export default class CardDeck {
  private deck: string[] = []

  constructor() {
    this.deck = this.newShuffledDeck()
  }

  private newShuffledDeck(): string[] {
    const cards = [...cardCodes]
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const aux = cards[i]!
      cards[i] = cards[j]!
      cards[j] = aux
    }
    return cards
  }

  public drawCards(count: number): CardAPI[] {
    if (!this.deck || this.deck.length < count) {
      throw new Error("Not enough cards in the deck or invalid deck ID")
    }
    const drawnCards = this.deck.splice(0, count)

    return drawnCards.map(cardMapFunction)
  }
}
