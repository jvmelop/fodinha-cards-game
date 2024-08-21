import deckAPI from './deckAPI'
import { Player, GameStateEnum, CurrentTurnInfo, CurrentTurnRoundInfo, GameStateForPlayer, Opponent } from '../../types/gameTypes'

export default class GameManager {
  private deckID: string = ''
  private readonly players: Record<string, Player> = {}
  private dealerID: string = '' // Will be set on startGame()
  private waitedPlayerID: string | null = null
  private currentRound: number = 0
  private currentTurn: number = 0
  private currentState: GameStateEnum = GameStateEnum.Creating

  private currentTurnInfo: CurrentTurnInfo = {} as const

  constructor(
    public gameID: string,
    public ownerID: string,
    nickname: string,
  ) {
    this.addPlayer(ownerID, nickname)
  }

  public get arrPlayers() {
    return Object.values(this.players)
  }

  public get playerNames() {
    return this.arrPlayers.map((p) => p.nickname)
  }

  get hasStarted() {
    return this.currentState !== GameStateEnum.Creating
  }

  public addPlayer(socketID: string, nickname: string) {
    this.players[socketID] = {
      socketID,
      nickname,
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

    this.deckID = (await deckAPI.newShuffledDeck()).deck_id
    await this.startNewTurn()
  }

  private canStartNewTurn() {
    return (
      this.currentState === GameStateEnum.Creating ||
      (this.currentState === GameStateEnum.ClosingTurn && this.arrPlayers.every((p) => p.readyForNewTurn))
    )
  }

  private canStartPlayingRounds() {
    return this.currentState === GameStateEnum.Guesses && this.arrPlayers.every((p) => p.initialGuess !== -1)
  }

  private canCloseTurn() {
    return this.currentState === GameStateEnum.ClosingTurn && this.arrPlayers.every((p) => p.cards.length === 0)
  }

  private async startNewTurn() {
    if (!this.canStartNewTurn()) throw new Error('startNewTurn - Invalid game state')
    this.currentState = GameStateEnum.Guesses

    this.currentTurn++
    this.currentRound = 0
    this.currentTurnInfo = {}

    for (const player of this.arrPlayers) {
      player.cards = (await deckAPI.drawCards(this.deckID, player.countInitialCards)).cards
      player.initialGuess = -1
      player.roundsWon = 0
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

  private setWaitingForPlayerGuess() {
    if (this.currentState !== GameStateEnum.Guesses) throw new Error('setWaitingForPlayerGuess - Invalid game state')

    this.waitedPlayerID = this.getNextPlayer(this.waitedPlayerID || this.dealerID).socketID
  }

  public setPlayerGuess(socketID: string, guess: number) {
    if (this.currentState !== GameStateEnum.Guesses) throw new Error('setPlayerGuess - Invalid game state')

    const player = this.players[socketID]
    if (!player) throw new Error(`setPlayerGuess - Player ${this.waitedPlayerID} not found`)

    if (player.socketID !== this.waitedPlayerID)
      throw new Error(`setPlayerGuess - Player ${player.socketID} is not the active player, it's ${this.waitedPlayerID}`)

    if (guess < 0 || guess > player.cards.length) throw new Error('setPlayerGuess - Invalid guess')

    player.initialGuess = guess

    if (!this.canStartPlayingRounds()) {
      this.setWaitingForPlayerGuess()
      return
    }

    if (player.socketID !== this.dealerID) throw new Error('setPlayerGuess - Dealer should be the last to guess')

    this.currentState = GameStateEnum.PlayingRounds
    this.startNewRound()
  }

  private startNewRound() {
    if (this.currentState !== GameStateEnum.PlayingRounds) throw new Error('startNewRound - Invalid game state')

    this.currentRound++

    this.setWaitingForPlayerMove()
  }

  private setWaitingForPlayerMove() {
    if (this.currentState !== GameStateEnum.PlayingRounds) throw new Error('setWaitingForPlayerMove - Invalid game state')

    if (!this.waitedPlayerID) throw new Error('setWaitingForPlayerMove - No active player')

    this.waitedPlayerID = this.getNextPlayer(this.waitedPlayerID).socketID
  }

  public async setPlayerMove(socketID: string, cardCode: string) {
    if (this.currentState !== GameStateEnum.PlayingRounds) throw new Error('setPlayerMove - Invalid game state')

    const player = this.players[socketID]
    if (!player) throw new Error(`setPlayerMove - Player ${this.waitedPlayerID} not found`)

    if (player.socketID !== this.waitedPlayerID)
      throw new Error(`setPlayerMove - Player ${player.socketID} is not the active player, it's ${this.waitedPlayerID}`)

    this.playCard(player, cardCode)

    const roundHasEnded = this.arrPlayers.every((p) => {
      if (p.cards.length === 0) return true
      return p.countInitialCards - this.currentRound === p.cards.length
    })

    if (roundHasEnded && this.canCloseTurn()) {
      this.defineRoundWinner()
      this.currentState = GameStateEnum.ClosingTurn
      await this.closeTurn()
      return
    }

    if (roundHasEnded) {
      this.defineRoundWinner()
      this.startNewRound()
      return
    }

    this.setWaitingForPlayerMove()
  }

  private playCard(player: Player, cardCode: string) {
    const card = player.cards.find((c) => c.code === cardCode)
    if (!card) throw new Error(`setPlayerMove - Player ${this.waitedPlayerID} does not have card ${cardCode}`)

    player.cards = player.cards.filter((c) => c.code !== cardCode)

    const roundKey = `round-${this.currentRound}` as keyof CurrentTurnInfo

    if (!this.currentTurnInfo[roundKey]) this.currentTurnInfo[roundKey] = { playedCards: {}, winnerID: '' }

    this.currentTurnInfo[roundKey].playedCards[cardCode] = player.socketID
  }

  private defineRoundWinner() {
    const roundKey = `round-${this.currentRound}` as keyof CurrentTurnInfo

    const playedCards = this.currentTurnInfo[roundKey]!.playedCards

    const setWinner = (winnerID: string) => {
      this.currentTurnInfo[roundKey]!.winnerID = winnerID
      this.players[winnerID]!.roundsWon++
    }

    /* eslint-disable dot-notation */
    if (playedCards['4C']) return setWinner(playedCards['4C'])
    if (playedCards['7H']) return setWinner(playedCards['7H'])
    if (playedCards['AS']) return setWinner(playedCards['AS'])
    if (playedCards['7D']) return setWinner(playedCards['7D'])
    /* eslint-enable dot-notation */

    const values = ['3', '2', '1', 'A', 'K', 'J', 'Q']

    for (const value of values) {
      const cardCodes = Object.keys(playedCards).filter((c) => c[0] === value)

      if (cardCodes.length === 1) {
        const cardCode = cardCodes[0]!
        return setWinner(playedCards[cardCode]!)
      }

      if (cardCodes.length > 1) {
        return setWinner('DRAW')
      }
    }
  }

  private async closeTurn() {
    if (!this.canCloseTurn()) throw new Error('closeTurn - Invalid game state')

    for (const player of this.arrPlayers) {
      const lostCards = Math.abs(player.initialGuess - player.roundsWon)
      player.initialGuess = player.initialGuess - lostCards
      player.readyForNewTurn = false
    }

    const arrTurnsInfo: CurrentTurnRoundInfo[] = Object.values(this.currentTurnInfo)
    const allCards = arrTurnsInfo.flatMap((r) => (r ? Object.keys(r?.playedCards) : []))

    await deckAPI.returnCardsToDeck(this.deckID, allCards)
    this.startNewTurn()
  }

  public setPlayerReady(socketID: string) {
    if (!this.canCloseTurn()) throw new Error('setPlayerReady - Invalid game state')

    if (!this.players[socketID]) throw new Error(`setPlayerReady - Player ${socketID} not found`)

    this.players[socketID]!.readyForNewTurn = true
  }

  public getGameStateForPlayer(socketID: string): GameStateForPlayer {
    if (!this.players[socketID]) throw new Error(`getGameStateForPlayer - Player ${socketID} not found`)

    const opponents: Opponent[] = this.arrPlayers
      .filter((p) => p.socketID !== socketID)
      .map((p) => ({
        socketID: p.socketID,
        nickname: p.nickname,
        countInitialCards: p.countInitialCards,
        countCardsInHand: p.cards.length,
        roundsWon: p.roundsWon,
        initialGuess: p.initialGuess,
        order: p.order,
      }))

    return {
      gameID: this.gameID,
      ownerID: this.ownerID,
      player: this.players[socketID]!,
      opponents,
      dealerID: this.dealerID,
      waitedPlayerID: this.waitedPlayerID,
      currentRound: this.currentRound,
      currentTurn: this.currentTurn,
      currentState: this.currentState,
      currentTurnInfo: this.currentTurnInfo,
    }
  }
}
