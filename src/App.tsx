'use client'
import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import CreateGameForm from './components/CreateGameForm'
import CardGameBoard from './components/CardGameBoard'
import WaitingPage from './components/WaitingPage'
import { GameProvider } from './contexts/GameContext'
import { ToastProvider } from './contexts/ToastContext'
import DisconnectionHandler from './components/subcomponent/DisconnectionHandler'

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
