import deck from './deck'
import {
  Player,
  GameStateEnum,
  CurrentTurnInfo,
  CurrentTurnRoundInfo,
  GameStateForPlayer,
  PlayerClientSide,
  PlayedCard,
} from '../types/gameTypes'

export default class GameManager {
  private deckID = ''
  private readonly players: Record<string, Player> = {}
  private dealerID = '' // Will be set on startGame()
  private waitedPlayerID: string | null = null
  private currentRound = 0
  private currentTurn = 0
  private currentState: GameStateEnum = GameStateEnum.Creating
  private gameWinnerID: string | null = null

  private currentTurnInfo: CurrentTurnInfo<'server'> = {} as const

  constructor(
    public gameID: string,
    public ownerID: string,
    name: string,
  ) {
    this.addPlayer(ownerID, name)
  }

  public get arrPlayers() {
    return Object.values(this.players)
  }

  public get playerNames() {
    return this.arrPlayers.map((p) => p.name)
  }

  get hasStarted() {
    return this.currentState !== GameStateEnum.Creating
  }

  public addPlayer(socketID: string, name: string) {
    this.players[socketID] = {
      socketID,
      name,
      countInitialCards: 5,
      cards: [],
      roundsWon: 0,
      initialGuess: -1,
      order: this.arrPlayers.length + 1,
      readyForNewTurn: true,
    }
  }

  public removePlayer(socketID: string) {
    delete this.players[socketID]
  }

  public canStartGame() {
    return this.arrPlayers.length >= 2
  }

  public async startGame() {
    if (this.arrPlayers.length < 2) throw new Error('GameManager - At least two players are required')

    this.deckID = deck.newShuffledDeck().deck_id
    this.gameWinnerID = null
    this.currentRound = 0
    this.currentTurn = 0

    await this.startNewTurn()
  }

  private canStartNewTurn() {
    const allReady = this.arrPlayers.every((p) => p.readyForNewTurn)
    return (
      this.currentState === GameStateEnum.Creating ||
      (this.currentState === GameStateEnum.TurnEnded && allReady) ||
      (this.currentState === GameStateEnum.GameEnded && allReady)
    )
  }

  private canStartPlayingRounds() {
    return this.currentState === GameStateEnum.Guesses && this.arrPlayers.every((p) => p.initialGuess !== -1)
  }

  private canCloseRound() {
    return (
      this.currentState === GameStateEnum.PlayingCards &&
      this.arrPlayers.every((p) => {
        if (p.cards.length === 0) return true
        return p.countInitialCards - this.currentRound === p.cards.length
      })
    )
  }

  private canCloseTurn() {
    return this.currentState === GameStateEnum.RoundEnded && this.arrPlayers.every((p) => p.cards.length === 0)
  }

  private hasGameEnded() {
    const playersAlive = this.arrPlayers.filter((p) => p.countInitialCards > 0)
    if (this.currentState === GameStateEnum.RoundEnded && playersAlive.length === 1) {
      return { ended: true, winnerID: playersAlive[0]!.socketID } as const
    }
    return { ended: false, winnerID: null } as const
  }

  private async startNewTurn() {
    if (!this.canStartNewTurn()) throw new Error(`startNewTurn - Invalid game state (${this.currentState})`)

    this.currentState = GameStateEnum.Guesses

    this.currentTurn++
    this.currentRound = 0
    this.currentTurnInfo = {}

    for (const player of this.arrPlayers) {
      player.countInitialCards = 5
      player.cards = deck
        .drawCards(this.deckID, player.countInitialCards)
        .cards.map((card, index) => ({ ...card, secretID: `card-${index + 1}` }))
      player.initialGuess = -1
      player.roundsWon = 0
      player.readyForNewTurn = false
    }

    this.setNewDealer()

    this.waitedPlayerID = null

    this.setWaitingForPlayerGuess()
  }

  private setNewDealer() {
    this.dealerID = this.dealerID ? this.getNextPlayer(this.dealerID).socketID : this.arrPlayers[0]!.socketID
  }

  private getNextPlayer(socketID: string): Player {
    const playerIndex = this.arrPlayers.findIndex((p) => p.socketID === socketID)

    if (playerIndex === -1) {
      throw new Error(`getNextPlayer - Player ${socketID} not found`)
    }

    let nextPlayerIndex = (playerIndex + 1) % this.arrPlayers.length

    while (!this.arrPlayers[nextPlayerIndex]!.cards.length) {
      nextPlayerIndex = (nextPlayerIndex + 1) % this.arrPlayers.length

      if (nextPlayerIndex === playerIndex) {
        throw new Error('getNextPlayer - No next player found')
      }
    }

    return this.arrPlayers[nextPlayerIndex]!
  }

  private getPlayerIfAvailableOrNext(socketID: string): Player {
    const player = this.players[socketID]

    if (!player) throw new Error(`getPlayerIfAvailableOrNext - Player ${socketID} not found`)

    if (!player.cards.length) return this.getNextPlayer(socketID)

    return player
  }

  private setWaitingForPlayerGuess() {
    if (this.currentState !== GameStateEnum.Guesses)
      throw new Error(`setWaitingForPlayerGuess - Invalid game state (${this.currentState})`)

    this.waitedPlayerID = this.getNextPlayer(this.waitedPlayerID || this.dealerID).socketID
  }

  public setPlayerGuess(socketID: string, guessValue: number) {
    if (this.currentState !== GameStateEnum.Guesses) throw new Error(`setPlayerGuess - Invalid game state (${this.currentState})`)

    const player = this.players[socketID]
    if (!player) throw new Error(`setPlayerGuess - Player ${this.waitedPlayerID} not found`)

    if (player.socketID !== this.waitedPlayerID)
      throw new Error(`setPlayerGuess - Player ${player.socketID} is not the active player, it's ${this.waitedPlayerID}`)

    player.initialGuess = guessValue

    if (this.canStartPlayingRounds()) {
      if (player.socketID !== this.dealerID) throw new Error('setPlayerGuess - Dealer should be the last to guess')

      this.currentState = GameStateEnum.PlayingCards
      this.startNewRound()
      return
    }

    this.setWaitingForPlayerGuess()
  }

  private startNewRound() {
    if (this.currentState !== GameStateEnum.PlayingCards)
      throw new Error(`startNewRound - Invalid game state (${this.currentState})`)

    this.currentRound++

    this.setWaitingForPlayerMove(true)
  }

  private setWaitingForPlayerMove(isRoundFirstMove: boolean) {
    if (this.currentState !== GameStateEnum.PlayingCards)
      throw new Error(`setWaitingForPlayerMove - Invalid game state (${this.currentState})`)

    if (!this.waitedPlayerID) throw new Error('setWaitingForPlayerMove - No active player')

    // Se for o primeiro movimento do primeiro round, quem começa é depois do dealer
    if (isRoundFirstMove && this.currentRound === 1) {
      this.waitedPlayerID = this.getNextPlayer(this.dealerID).socketID
      return
    }

    // Se for o primeiro movimento de outro round, então quem começa é o vencedor da última
    // OU, se teve empate, quem começou na última
    if (isRoundFirstMove && this.currentRound > 1) {
      const lastRoundKey = `round-${this.currentRound - 1}`
      const lastRoundInfo = this.currentTurnInfo[lastRoundKey]!

      const playerID = lastRoundInfo.winnerID === 'DRAW' ? lastRoundInfo.starterID : lastRoundInfo.winnerID!
      this.waitedPlayerID = this.getPlayerIfAvailableOrNext(playerID).socketID
      return
    }

    // Se não for o primeiro movimento, quem joga é quem vem depois do último que jogou

    const playerID = this.getNextPlayer(this.waitedPlayerID).socketID
    this.waitedPlayerID = this.getPlayerIfAvailableOrNext(playerID).socketID
  }

  public async setPlayerMove(socketID: string, secretID: string) {
    if (this.currentState !== GameStateEnum.PlayingCards)
      throw new Error(`setPlayerMove - Invalid game state (${this.currentState})`)

    const player = this.players[socketID]
    if (!player) throw new Error(`setPlayerMove - Player ${this.waitedPlayerID} not found`)

    if (player.socketID !== this.waitedPlayerID)
      throw new Error(`setPlayerMove - Player ${player.socketID} is not the active player, it's ${this.waitedPlayerID}`)

    this.playCard(player, secretID)

    if (this.canCloseRound()) {
      this.currentState = GameStateEnum.RoundEnded
      this.determineRoundWinner()
      return true
    }

    this.setWaitingForPlayerMove(false)
    return false
  }

  public async afterRoundEnded() {
    if (!this.canCloseTurn()) {
      this.currentState = GameStateEnum.PlayingCards
      this.startNewRound()
      return
    }

    await this.removePlayerCardsToDeck()

    const { ended, winnerID } = this.hasGameEnded()

    if (ended) {
      this.currentState = GameStateEnum.GameEnded
      this.gameWinnerID = winnerID
      return
    }

    this.currentState = GameStateEnum.TurnEnded
  }

  private playCard(player: Player, secretID: string) {
    const card = player.cards.find((c) => c.secretID === secretID)
    if (!card) throw new Error(`setPlayerMove - Player ${this.waitedPlayerID} does not have card with secretID ${secretID}`)

    player.cards = player.cards.filter((c) => c.secretID !== secretID)

    const roundKey = `round-${this.currentRound}` as keyof CurrentTurnInfo<'server'>

    if (!this.currentTurnInfo[roundKey]) {
      this.currentTurnInfo[roundKey] = { playedCards: [], winnerID: null, starterID: player.socketID }
    }

    this.currentTurnInfo[roundKey]!.playedCards.push({ card, player: { socketID: player.socketID, name: player.name } })
  }

  private determineRoundWinner() {
    const roundKey = `round-${this.currentRound}` as keyof CurrentTurnInfo<'server'>

    const playedCards = this.currentTurnInfo[roundKey]!.playedCards

    /* eslint-disable dot-notation */

    let card = playedCards.find(({ card }) => card.code === '4C')
    if (card) return this.setWinner(roundKey, card.player.socketID)

    card = playedCards.find(({ card }) => card.code === '7H')
    if (card) return this.setWinner(roundKey, card.player.socketID)

    card = playedCards.find(({ card }) => card.code === 'AS')
    if (card) return this.setWinner(roundKey, card.player.socketID)

    card = playedCards.find(({ card }) => card.code === '7D')
    if (card) return this.setWinner(roundKey, card.player.socketID)

    /* eslint-enable dot-notation */

    const values = ['3', '2', '1', 'A', 'K', 'J', 'Q']

    for (const value of values) {
      const winners = playedCards.filter(({ card }) => card.code[0] === value)

      if (winners.length === 1) {
        return this.setWinner(roundKey, winners[0]!.player.socketID)
      }

      if (winners.length > 1) {
        return this.setWinner(roundKey, 'DRAW')
      }
    }
  }

  private setWinner(roundKey: string, winnerID: string) {
    this.currentTurnInfo[roundKey]!.winnerID = winnerID

    if (winnerID !== 'DRAW') {
      this.players[winnerID]!.roundsWon++
    }
  }

  public async setPlayerReady(socketID: string) {
    if (this.currentState !== GameStateEnum.TurnEnded && this.currentState !== GameStateEnum.GameEnded)
      throw new Error(`setPlayerReady - Invalid game state ${GameStateEnum.TurnEnded}`)

    if (!this.players[socketID]) throw new Error(`setPlayerReady - Player ${socketID} not found`)

    this.players[socketID]!.readyForNewTurn = true

    const allPlayersReady = this.arrPlayers.every((p) => p.readyForNewTurn)

    if (!allPlayersReady) return

    this.currentState === GameStateEnum.GameEnded ? await this.startGame() : await this.startNewTurn()
  }

  private async removePlayerCardsToDeck() {
    for (const player of this.arrPlayers) {
      const lostCards = Math.abs(player.initialGuess - player.roundsWon)
      player.countInitialCards -= lostCards
    }

    const arrTurnsInfo: CurrentTurnRoundInfo<'server'>[] = Object.values(this.currentTurnInfo)
    const allCards = arrTurnsInfo.flatMap((r) => (r ? Object.keys(r?.playedCards) : []))

    await deck.returnCardsToDeck(this.deckID, allCards)
  }

  public getGameStateForPlayer(socketID: string): Omit<GameStateForPlayer, 'idle'> {
    if (!this.players[socketID]) throw new Error(`getGameStateForPlayer - Player ${socketID} not found`)

    const opponents = this.arrPlayers.filter((p) => p.socketID !== socketID).map((p) => this.playerToClientSide(p, false))

    const currentTurnInfo: CurrentTurnInfo<'client'> = {}

    for (const turnKey in this.currentTurnInfo) {
      const roundInfo = this.currentTurnInfo[turnKey]!

      const playedCards: PlayedCard<'client'>[] = roundInfo.playedCards.map(({ card, player }) => ({
        player,
        card: { secretID: card.secretID, cardCode: card.code },
      }))

      currentTurnInfo[turnKey] = {
        ...roundInfo,
        playedCards,
      }
    }

    return {
      gameID: this.gameID,
      ownerID: this.ownerID,
      player: this.playerToClientSide(this.players[socketID]!, true),
      opponents,
      dealerID: this.dealerID,
      waitedPlayerID: this.waitedPlayerID,
      currentRound: this.currentRound,
      currentTurn: this.currentTurn,
      currentState: this.currentState,
      currentTurnInfo,
      gameWinnerID: this.gameWinnerID,
    }
  }

  playerToClientSide(p: Player, self: boolean): PlayerClientSide {
    return {
      ...p,
      cards: p.cards.map((c) => (self ? { secretID: c.secretID, cardCode: c.code } : { secretID: c.secretID })),
    }
  }
}
