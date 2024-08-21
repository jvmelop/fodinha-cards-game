'use client'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

import 'font-awesome/css/font-awesome.min.css'
import './assets/index.css'

const root = ReactDOM.createRoot(document.getElementById('root')!)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
