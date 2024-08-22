import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CardContainer } from '../Layout'

// @ts-expect-error correct
import placeholderImg from './img/placeholder_green.png'

const Placeholder = () => (
  <CardContainer style={{ zIndex: -1, position: 'relative' }}>
    <motion.img src={placeholderImg} style={{ width: '100%', height: '100%', scale: 'cover' }} />
  </CardContainer>
)

type Animation = { opacity?: 0 }

interface CardProps {
  cardID: string
  cardImage: string
  isPlayer: boolean
  exitAnimation?: Animation
  onClick?: () => void
  animateFrom?: string
  enableRotation?: boolean
  enableHover?: boolean
}

const Card = ({
  cardID,
  cardImage,
  isPlayer,
  exitAnimation = {},
  onClick = () => {},
  animateFrom = 'deck',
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

  return (
    <div id={cardID}>
      <AnimatePresence mode="wait">
        {cardImage && isPlayer ? (
          <motion.div
            style={{ zIndex: 1, position: 'relative' }}
            initial={initial}
            animate={{ x: 0, y: 0, rotate: enableRotation ? 90 : 0 }}
            exit={exitAnimation}
            transition={{ type: 'spring', bounce: 0.5, duration: 1 }}
          >
            <motion.div whileHover={{ scale: enableHover ? 1.1 : 1 }}>
              <CardContainer onClick={onClick} isPlayer={isPlayer}>
                <motion.img src={cardImage} style={{ width: '100%', height: '100%', scale: 'cover' }} />
              </CardContainer>
            </motion.div>
          </motion.div>
        ) : (
          <Placeholder key={cardID + '-placeholder'} />
        )}
      </AnimatePresence>
    </div>
  )
}

export default Card
