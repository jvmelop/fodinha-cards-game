import { React } from 'react';
import { useParams } from 'react-router-dom';

const CardGameBoard = () => {

  const { roomID } = useParams();

  return (
    <div>
      <h1>Card Game Board! Room ID: {roomID}</h1>
    </div>
  )

}

export default CardGameBoard;