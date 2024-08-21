'use client'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'

import socket from '../../socket'
import { useToast } from '../ui/toast/useToast'

const DisconnectionHandler = () => {
  const navigate = useNavigate()
  const { errorToast } = useToast()

  useEffect(() => {
    socket.on('gameClosed', ({ message }) => {
      console.log('gameClosed', message)
      errorToast(message, 3000)

      setTimeout(() => {
        navigate(`/`)
      }, 3000)
    })

    return () => {
      socket.off('gameClosed')
    }
  })

  return <></>
}

export default DisconnectionHandler
