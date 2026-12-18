"use client"
import { createContext, useEffect, useState } from "react"

import socket from "../socket"
import { GameStateForPlayer } from "../types/gameTypes"

interface Settings {
  "auto-ready": boolean
  "auto-play-alone": boolean
}

interface GameContext {
  gameState: GameStateForPlayer | null
  isOwner: boolean
  getPlayerNameAndColor: (socketID: string) => { color: string; name: string }
  toggleSetting: (k: keyof Settings) => void
  playerSettings: Settings
}

const GameContext = createContext<GameContext>({} as GameContext)

const colors = ["#ff0000", "#0dcaf0", "orange", "magenta", "#7cb342", "#8e24aa"]

export function GameProvider({ children }: React.PropsWithChildren) {
  const [gameState, setGameState] = useState<GameStateForPlayer | null>(null)

  const isOwner = !!gameState && gameState.ownerID === gameState.player.socketID

  const [settings, setSettings] = useState<Settings>({
    "auto-ready": JSON.parse(localStorage.getItem("auto-ready") || "false"),
    "auto-play-alone": JSON.parse(localStorage.getItem("auto-play-alone") || "false"),
  })

  useEffect(() => {
    socket.on("updateGameState", ({ gameState }) => {
      setGameState(gameState)
    })

    return () => {
      socket.off("updateGameState")
    }
  })

  function toggleSetting(key: keyof Settings) {
    const newValue = !settings[key]

    localStorage.setItem(key, String(newValue))

    setSettings((prevSettings) => ({ ...prevSettings, [key]: newValue }))
  }

  function getPlayerNameAndColor(socketID: string) {
    if (!gameState) return { color: "", name: "" }

    const players = [...gameState.opponents, gameState.player].sort((p1, p2) => p1.order - p2.order)

    const index = players.findIndex((player) => player.socketID === socketID)

    if (index === -1) return { color: "", name: "" }

    return { color: colors[index]!, name: players[index]!.name }
  }

  return (
    <GameContext.Provider
      value={{
        gameState,
        isOwner,
        getPlayerNameAndColor,
        toggleSetting,
        playerSettings: { ...settings },
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export default GameContext
