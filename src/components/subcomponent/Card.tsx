"use client"
import { AnimatePresence as _AnimatePresence, motion } from "framer-motion"
import React, { ElementType } from "react"

import CardImages from "../../utils/CardImages"

const AnimatePresence = _AnimatePresence as ElementType

type Animation = { opacity?: 0 }

interface CardProps {
  cardID: string
  cardCode?: string
  exitAnimation?: Animation
  onClick?: () => void
  animateFrom?: string
  enableRotation?: boolean
  enableHover?: boolean
  isPlayedCard?: boolean
}

const Card = ({
  cardID,
  cardCode = "",
  exitAnimation = {},
  onClick,
  animateFrom = "deck",
  enableRotation = false,
  enableHover = false,
}: CardProps) => {
  const initial = { x: 0, y: 0, rotate: enableRotation ? 90 : 0 }

  const initialPosition = () => {
    const originElement = document.getElementById(animateFrom)
    const cardElement = document.getElementById(cardID)
    if (originElement && cardElement) {
      const originRect = originElement.getBoundingClientRect()
      const destinationRect = cardElement.getBoundingClientRect()
      const deckX = originRect.left - destinationRect.left
      const deckY = originRect.top - destinationRect.top
      initial.x = deckX
      initial.y = deckY
    }
  }

  initialPosition()

  const alt = cardCode ? "*" : cardCode.split("/").slice(-1)[0]!.split(".")[0]

  const imagePath = cardCode ? CardImages[`_${cardCode}` as keyof typeof CardImages] : CardImages.back

  return (
    <div className="card-container" id={cardID}>
      <AnimatePresence mode="wait">
        <motion.div
          style={{ zIndex: 1, position: "relative" }}
          initial={initial}
          animate={{ x: 0, y: 0, rotate: enableRotation ? 90 : 0 }}
          exit={exitAnimation}
          transition={{ type: "spring", bounce: 0.5, duration: 1 }}
        >
          <motion.div whileHover={enableHover ? { scale: 1.0, translateY: "-10px", cursor: "pointer" } : {}}>
            <div onClick={onClick}>
              <motion.img
                src={imagePath.startsWith("./") ? imagePath.slice(1) : imagePath}
                style={{ width: "100px", height: "100%", scale: "cover" }}
                alt={alt}
              />
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default Card
