"use client"
import React from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"

import CardGameBoard from "./components/CardGameBoard"
import CreateGameForm from "./components/CreateGameForm"
import DisconnectionHandler from "./components/subcomponent/DisconnectionHandler"
import WaitingPage from "./components/WaitingPage"
import { GameProvider } from "./contexts/GameContext"
import { ToastProvider } from "./contexts/ToastContext"

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <GameProvider>
          <ToastProvider>
            <Routes>
              <Route path="/" element={<CreateGameForm />} />
              <Route path="/waiting/:gameID" element={<WaitingPage />} />
              <Route path="/game/:gameID" element={<CardGameBoard />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
            <DisconnectionHandler />
          </ToastProvider>
        </GameProvider>
      </BrowserRouter>
    </div>
  )
}

export default App
