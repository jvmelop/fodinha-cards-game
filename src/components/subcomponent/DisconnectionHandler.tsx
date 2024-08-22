'use client'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'

import socket from '../../socket'
import useToast from '../../hooks/useToast'

const DisconnectionHandler = () => {
  const navigate = useNavigate()
  const { toast } = useToast()

  useEffect(() => {
    socket.on('gameClosed', ({ message }) => {
      console.log('gameClosed', message)
      toast(message, 'error', 5000)

      setTimeout(() => {
        navigate(`/`)
      }, 5000)
    })

    return () => {
      socket.off('gameClosed')
    }
  })

  return <></>
}

export default DisconnectionHandler
