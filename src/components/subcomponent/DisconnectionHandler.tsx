"use client"
import { useEffect } from "react"
import { useNavigate } from "react-router-dom"

import useToast from "../../hooks/useToast"
import socket from "../../socket"

const DisconnectionHandler = () => {
  const navigate = useNavigate()
  const { toast } = useToast()

  useEffect(() => {
    socket.on("actionError", ({ message }) => {
      toast(message, "error", 4000)
    })

    socket.on("gameClosed", ({ message }) => {
      toast(message, "error", 5000)

      setTimeout(() => {
        navigate(`/`)
      }, 5000)
    })

    return () => {
      socket.off("actionError")
      socket.off("gameClosed")
    }
  })

  return <></>
}

export default DisconnectionHandler
