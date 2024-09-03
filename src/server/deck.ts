import { CardAPI, DrawCardsResponse, NewShuffleResponse } from '../types/deckTypes'

/* eslint-disable prettier/prettier */
const cardCodes = [ 
  /* as */ '2S', '3S', 'JS', 'QS', 'KS', 
  'AD', '2D', '3D', 'JD', 'QD', 'KD', 
  'AC', '2C', '3C', 'JC', 'QC', 'KC', 
  'AH', '2H', '3H', 'JH', 'QH', 'KH',
  '7D', 'AS', '7H', '4C'
] as const
/* eslint-enable prettier/prettier */

const cardMapFunction = (code: string): CardAPI => {
  return {
    code,
    value: code.charAt(0),
    suit: code.charAt(1),
  }
}

class CardDeck {
  private decks: Map<string, string[]> = new Map()

  private shuffleDeck(deck: string[]): string[] {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const aux = deck[i]!
      deck[i] = deck[j]!
      deck[j] = aux
    }
    return deck
  }

  public newShuffledDeck(): NewShuffleResponse {
    const deckID = this.generateDeckID()
    const shuffledDeck = this.shuffleDeck([...cardCodes])
    this.decks.set(deckID, shuffledDeck)

    return {
      success: true,
      deck_id: deckID,
      shuffled: true,
      remaining: shuffledDeck.length,
    }
  }

  public drawCards(deckID: string, count: number): DrawCardsResponse {
    const deck = this.decks.get(deckID)
    if (!deck || deck.length < count) {
      throw new Error('Not enough cards in the deck or invalid deck ID')
    }
    const drawnCards = deck.splice(0, count)

    return {
      success: true,
      deck_id: deckID,
      cards: drawnCards.map(cardMapFunction),
      remaining: deck.length,
    }
  }

  public returnCardsToDeck(deckID: string, cards: string[]): void {
    const deck = this.decks.get(deckID)
    if (!deck) {
      throw new Error('Invalid deck ID')
    }
    deck.push(...cards)
    this.decks.set(deckID, this.shuffleDeck(deck))
  }

  private generateDeckID(): string {
    return Math.random().toString(36).substr(2, 9)
  }
}

export default new CardDeck()
