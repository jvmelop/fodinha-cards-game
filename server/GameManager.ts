import { CardAPI } from "../src/types/deckTypes"
import {
  GameStateEnum,
  GameStateForPlayer,
  MAX_GAME_PLAYERS,
  MAX_PLAYER_NAME_LENGTH,
  MIN_GAME_PLAYERS,
  PlayedCard,
  Player,
  PlayerClientSide,
  TurnInfo,
} from "../src/types/gameTypes"
import CardDeck, { cardValues } from "./deck"
import GameActionError from "./GameActionError"

export default class GameManager {
  private deck = new CardDeck()
  private readonly players: Record<string, Player> = {}
  private dealerID = "" // Will be set on startGame()
  private waitedPlayerID: string | null = null
  private currentRound = 0
  private currentTurn = 0
  private currentState: GameStateEnum = GameStateEnum.Creating
  private gameWinnerID: string | null = null

  private currentTurnInfo: TurnInfo<"server"> = { rounds: {}, powerCard: { code: "", suit: "", value: "" } } as const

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
    if (this.hasStarted) throw new GameActionError("This game has already started and no longer accepts players.")

    const normalizedName = typeof name === "string" ? name.trim() : ""

    if (
      !normalizedName ||
      normalizedName.length > MAX_PLAYER_NAME_LENGTH ||
      /[\u0000-\u001f\u007f]/.test(normalizedName)
    ) {
      throw new GameActionError(`Enter a name between 1 and ${MAX_PLAYER_NAME_LENGTH} characters.`)
    }

    if (this.players[socketID]) throw new GameActionError("You are already in this room.")
    if (this.arrPlayers.length >= MAX_GAME_PLAYERS) {
      throw new GameActionError(`This room is full. The maximum is ${MAX_GAME_PLAYERS} players.`)
    }

    let assignedName = normalizedName
    let suffix = 1
    while (this.arrPlayers.some((player) => player.name === assignedName)) {
      assignedName = `${normalizedName}_${suffix}`
      suffix++
    }

    this.players[socketID] = {
      socketID,
      name: assignedName,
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
    this.arrPlayers.forEach((player, index) => {
      player.order = index + 1
    })
  }

  public canStartGame() {
    return (
      this.currentState === GameStateEnum.Creating &&
      this.arrPlayers.length >= MIN_GAME_PLAYERS &&
      this.arrPlayers.length <= MAX_GAME_PLAYERS
    )
  }

  public async startGame() {
    const isInitialStart = this.currentState === GameStateEnum.Creating
    const isRematch = this.currentState === GameStateEnum.GameEnded && this.arrPlayers.every((player) => player.readyForNewTurn)

    if (!isInitialStart && !isRematch) {
      throw new GameActionError("The game cannot be started in its current state.")
    }

    if (this.arrPlayers.length < MIN_GAME_PLAYERS) {
      throw new GameActionError(`At least ${MIN_GAME_PLAYERS} players are required to start.`)
    }

    if (this.arrPlayers.length > MAX_GAME_PLAYERS) {
      throw new GameActionError(`A game can have at most ${MAX_GAME_PLAYERS} players.`)
    }

    const lastGameWinner = this.gameWinnerID

    this.gameWinnerID = null
    this.currentRound = 0
    this.currentTurn = 0

    for (const player of this.arrPlayers) {
      player.countInitialCards = 5
    }

    await this.startNewTurn(lastGameWinner)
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
    return (
      this.currentState === GameStateEnum.Guesses &&
      this.arrPlayers.every((p) => p.initialGuess !== -1 || p.countInitialCards <= 0)
    )
  }

  private canCloseRound() {
    return (
      this.currentState === GameStateEnum.PlayingCards &&
      this.arrPlayers.every((p) => {
        if (p.cards.length <= 0) return true
        return p.countInitialCards - this.currentRound === p.cards.length
      })
    )
  }

  private canCloseTurn() {
    return this.currentState === GameStateEnum.RoundEnded && this.arrPlayers.every((p) => p.cards.length <= 0)
  }

  private hasGameEnded() {
    const playersAlive = this.arrPlayers.filter((p) => p.countInitialCards > 0)
    if (this.currentState === GameStateEnum.RoundEnded && playersAlive.length === 1) {
      return { ended: true, winnerID: playersAlive[0]!.socketID } as const
    }
    return { ended: false, winnerID: null } as const
  }

  private async startNewTurn(lastGameWinner: string | null = null) {
    if (!this.canStartNewTurn()) throw new Error(`startNewTurn - Invalid game state (${this.currentState})`)

    this.currentState = GameStateEnum.Guesses

    this.deck = new CardDeck()

    this.currentTurn++
    this.currentRound = 0
    this.currentTurnInfo = {
      powerCard: this.deck.drawCards(1)[0]!,
      rounds: {},
    }

    for (const player of this.arrPlayers) {
      player.cards = this.deck
        .drawCards(player.countInitialCards)
        .map((card, index) => ({ ...card, secretID: `card-${index + 1}` }))
      player.initialGuess = -1
      player.roundsWon = 0
      player.readyForNewTurn = player.countInitialCards === 0
    }

    this.setNewDealer(lastGameWinner)

    this.waitedPlayerID = null

    this.setWaitingForPlayerGuess()
  }

  private setNewDealer(lastGameWinner: string | null = null) {
    if (lastGameWinner) {
      this.dealerID = lastGameWinner
      return
    }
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
        throw new Error("getNextPlayer - No next player found")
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
    if (this.currentState !== GameStateEnum.Guesses) throw new GameActionError("Guesses are not open right now.")

    const player = this.players[socketID]
    if (!player) throw new GameActionError("You are not in this game.")

    if (player.socketID !== this.waitedPlayerID)
      throw new GameActionError("It is not your turn to guess.")

    if (!Number.isSafeInteger(guessValue) || guessValue < 0 || guessValue > player.cards.length) {
      throw new GameActionError(`Your guess must be a whole number from 0 to ${player.cards.length}.`)
    }

    player.initialGuess = guessValue

    if (this.canStartPlayingRounds()) {
      if (player.socketID !== this.dealerID) throw new Error("setPlayerGuess - Dealer should be the last to guess")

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

    if (!this.waitedPlayerID) throw new Error("setWaitingForPlayerMove - No active player")

    // Se for o primeiro movimento do primeiro round, quem começa é depois do dealer
    if (isRoundFirstMove && this.currentRound === 1) {
      this.waitedPlayerID = this.getNextPlayer(this.dealerID).socketID
      return
    }

    // Se for o primeiro movimento de outro round, então quem começa é o vencedor da última
    // OU, se teve empate, quem começou na última
    if (isRoundFirstMove && this.currentRound > 1) {
      const lastRoundKey = `round-${this.currentRound - 1}`
      const lastRoundInfo = this.currentTurnInfo.rounds[lastRoundKey]!

      const playerID = lastRoundInfo.winnerID === "DRAW" ? lastRoundInfo.starterID : lastRoundInfo.winnerID!
      this.waitedPlayerID = this.getPlayerIfAvailableOrNext(playerID).socketID
      return
    }

    // Se não for o primeiro movimento, quem joga é quem vem depois do último que jogou

    const playerID = this.getNextPlayer(this.waitedPlayerID).socketID
    this.waitedPlayerID = this.getPlayerIfAvailableOrNext(playerID).socketID
  }

  public async setPlayerMove(socketID: string, secretID: string) {
    if (this.currentState !== GameStateEnum.PlayingCards)
      throw new GameActionError("Cards cannot be played right now.")

    const player = this.players[socketID]
    if (!player) throw new GameActionError("You are not in this game.")

    if (player.socketID !== this.waitedPlayerID)
      throw new GameActionError("It is not your turn to play a card.")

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

    await this.removePlayerCards()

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
    if (!card) throw new GameActionError("That card is not in your hand.")

    player.cards = player.cards.filter((c) => c.secretID !== secretID)

    const roundKey = `round-${this.currentRound}` as keyof TurnInfo<"server">

    if (!this.currentTurnInfo.rounds[roundKey]) {
      this.currentTurnInfo.rounds[roundKey] = { playedCards: [], winnerID: null, starterID: player.socketID }
    }

    this.currentTurnInfo.rounds[roundKey]!.playedCards.push({ card, player: { socketID: player.socketID, name: player.name } })
  }

  private determineRoundWinner() {
    const roundKey = `round-${this.currentRound}` as keyof TurnInfo<"server">

    const playedCards = this.currentTurnInfo.rounds[roundKey]!.playedCards

    const supremeValue = this.getSupremeCardValue(this.currentTurnInfo.powerCard)

    let card = playedCards.find(({ card }) => card.code === `${supremeValue}C`)
    if (card) return this.setWinner(roundKey, card.player.socketID)

    card = playedCards.find(({ card }) => card.code === `${supremeValue}H`)
    if (card) return this.setWinner(roundKey, card.player.socketID)

    card = playedCards.find(({ card }) => card.code === `${supremeValue}S`)
    if (card) return this.setWinner(roundKey, card.player.socketID)

    card = playedCards.find(({ card }) => card.code === `${supremeValue}D`)
    if (card) return this.setWinner(roundKey, card.player.socketID)

    const reverseCardValues = [...cardValues].reverse()

    for (const value of reverseCardValues) {
      const winners = playedCards.filter(({ card }) => card.code[0] === value)

      if (winners.length === 1) {
        return this.setWinner(roundKey, winners[0]!.player.socketID)
      }

      if (winners.length > 1) {
        return this.setWinner(roundKey, "DRAW")
      }
    }
  }

  private getSupremeCardValue(powerCard: CardAPI) {
    const index = cardValues.indexOf(powerCard.value)!
    const nextIndex = (index + 1) % cardValues.length
    return cardValues[nextIndex]
  }

  private setWinner(roundKey: string, winnerID: string) {
    this.currentTurnInfo.rounds[roundKey]!.winnerID = winnerID

    if (winnerID !== "DRAW") {
      this.players[winnerID]!.roundsWon++
    }
  }

  public async setPlayerReady(socketID: string) {
    if (this.currentState !== GameStateEnum.TurnEnded && this.currentState !== GameStateEnum.GameEnded)
      throw new GameActionError("Players cannot ready up right now.")

    if (!this.players[socketID]) throw new GameActionError("You are not in this game.")

    this.players[socketID]!.readyForNewTurn = true

    const allPlayersReady = this.arrPlayers.every((p) => p.readyForNewTurn)

    if (!allPlayersReady) return

    if (this.currentState === GameStateEnum.GameEnded) {
      await this.startGame()
    } else {
      await this.startNewTurn()
    }
  }

  private async removePlayerCards() {
    for (const player of this.arrPlayers) {
      const difference = Math.abs(player.initialGuess - player.roundsWon)
      const lostCards = Math.min(difference, player.countInitialCards)
      player.countInitialCards -= lostCards
    }
  }

  public getGameStateForPlayer(socketID: string): Omit<GameStateForPlayer, "idle"> {
    if (!this.players[socketID]) throw new Error(`getGameStateForPlayer - Player ${socketID} not found`)

    const opponents = this.arrPlayers.filter((p) => p.socketID !== socketID).map((p) => this.playerToClientSide(p, false))

    const currentTurnInfo: TurnInfo<"client"> = { powerCard: this.currentTurnInfo.powerCard.code, rounds: {} }

    for (const turnKey in this.currentTurnInfo.rounds) {
      const roundInfo = this.currentTurnInfo.rounds[turnKey]!

      const playedCards: PlayedCard<"client">[] = roundInfo.playedCards.map(({ card, player }) => ({
        player,
        card: { secretID: card.secretID, cardCode: card.code },
      }))

      currentTurnInfo.rounds[turnKey] = {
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

  private playerToClientSide(p: Player, self: boolean): PlayerClientSide {
    return {
      ...p,
      cards: p.cards.map((c) => (self ? { secretID: c.secretID, cardCode: c.code } : { secretID: c.secretID })),
    }
  }
}
