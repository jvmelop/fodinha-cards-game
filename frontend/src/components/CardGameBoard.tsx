import React from 'react'
import { useParams } from 'react-router-dom'

import { Container } from 'react-bootstrap'
import '../assets/CardGameBoard.css'

const CardGameBoard = () => {
  const { roomID } = useParams()

  // const [remainingCards, setRemainingCards] = useState(null);
  // const [isGameEnd, setIsGameEnd] = useState(false)

  // const renderGameEndScreen = () => {
  //   return (
  //     <GameOver
  //       playerState={playerState}
  //       opponentState={opponentState}
  //       winnerName={playerState.score > opponentState.score ? playerState.name : opponentState.name}
  //     ></GameOver>
  //   )
  // }

  return (
    <Container fluid className="game-container">
      {/* {isGameEnd ? renderGameEndScreen() : null}
      {remainingCards === 0 && <NoCardsRemainingMessage duration={1500} />} */}
      <h1>Card Game Board! Room ID: {roomID}</h1>
    </Container>
  )
}

export default CardGameBoard
