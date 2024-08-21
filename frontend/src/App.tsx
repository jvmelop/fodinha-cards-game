import './assets/App.css'
import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import CreateGameForm from './components/CreateGameForm'
import CardGameBoard from './components/CardGameBoard'
import WaitingPage from './components/WaitingPage'
import { GameProvider } from './contexts/GameContext'

function App() {
  return (
    <div className="App">
      <GameProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<CreateGameForm />} />
            <Route path="/waiting/:gameID" element={<WaitingPage />} />
            <Route path="/game/:gameID" element={<CardGameBoard />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
      </GameProvider>
    </div>
  )
}

export default App
