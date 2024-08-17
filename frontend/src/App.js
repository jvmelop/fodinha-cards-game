import './assets/App.css';
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, } from 'react-router-dom';

import CreateGameForm from './components/CreateGameForm';
import CardGameBoard from './components/CardGameBoard';
import WaitingPage from './components/WaitingPage';

function App() {

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route exact path="/" element={< CreateGameForm />} />
          <Route path="/waiting/:roomID" element={< WaitingPage />} />
          <Route path="/game/:roomID" element={< CardGameBoard />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
