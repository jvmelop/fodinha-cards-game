import axios from 'axios'
import { NewShuffleResponse, DrawCardsResponse } from '../types/deckAPITypes'

const api = axios.create({
  baseURL: 'https://deckofcardsapi.com/api/deck/',
})

/* eslint-disable prettier/prettier */
const cards = [ 
  /* as */ '2S', '3S', 'JS', 'QS', 'KS', 
  'AD', '2D', '3D', 'JD', 'QD', 'KD', 
  'AC', '2C', '3C', 'JC', 'QC', 'KC', 
  'AH', '2H', '3H', 'JH', 'QH', 'KH',
  '7D', 'AS', '7H', '4C'
] as const
/* eslint-enable prettier/prettier */

export default {
  async newShuffledDeck() {
    const { data } = await api.get<NewShuffleResponse>('new/shuffle/', {
      params: {
        cards: cards.join(','),
        deck_count: 1,
      },
    })
    return data
  },

  async drawCards(deckID: string, count: number) {
    const { data } = await api.get<DrawCardsResponse>(`${deckID}/draw/`, {
      params: {
        count,
      },
    })
    return data
  },

  async returnCardsToDeck(deckID: string, cards: string[]) {
    await api.get(`${deckID}/return/`, {
      params: {
        cards: cards.join(', '),
      },
    })
  },
}
