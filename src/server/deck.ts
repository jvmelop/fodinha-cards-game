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
    image: `./public/images/cards/${code}.svg`,
    images: {
      png: `https://deckofcardsapi.com/static/img/${code}.png`,
      svg: `https://deckofcardsapi.com/static/img/${code}.svg`,
    },
    value: code.charAt(0),
    suit: code.charAt(1),
  }
}

const decks: Record<string, string[]> = {}

export default {
  newShuffledDeck(): NewShuffleResponse {
    const shuffledCards = shuffleDeck([...cardCodes])

    const deckId = String(Date.now())
    decks[deckId] = shuffledCards

    return {
      success: true,
      deck_id: deckId,
      shuffled: true,
      remaining: 34,
    }
  },

  drawCards(deckID: string, count: number): DrawCardsResponse {
    const shuffledCards = decks[deckID]

    if (!shuffledCards)
      return {
        success: false,
        deck_id: deckID,
        cards: [],
        remaining: NaN,
      }

    const drawnCards = shuffledCards.splice(0, count)

    decks[deckID] = shuffleDeck(shuffledCards)

    return {
      success: true,
      deck_id: deckID,
      cards: drawnCards.map(cardMapFunction),
      remaining: shuffledCards.length,
    }
  },

  returnCardsToDeck(deckID: string, cards: string[]): void {
    const shuffledCards = decks[deckID]

    if (!shuffledCards) throw new Error('Deck Id does not exists')

    shuffledCards.push(...cards)

    decks[deckID] = shuffleDeck(shuffledCards)
  },
}

function shuffleDeck(deckToShuffle: string[]): string[] {
  const shuffledCards: string[] = []

  while (true) {
    const shuffledCodes = shuffledCards.map((code) => code)
    const remainingCards = deckToShuffle.filter((code) => !shuffledCodes.includes(code))
    const randomIndex = Math.floor(Math.random() * remainingCards.length)
    shuffledCards.push(remainingCards[randomIndex]!)

    if (shuffledCards.length === deckToShuffle.length) break
  }
  return shuffledCards
}
