import useGame from '../../hooks/useGame'

const suits = {
  H: '♥️',
  D: '♦️',
  C: '♣️',
  S: '♠️',
}

const MiniPlayedCard = ({ socketID, cardCode }: { socketID: string; cardCode: string }) => {
  const { getPlayerNameAndColor } = useGame()

  const { color } = getPlayerNameAndColor(socketID)

  const [value, suitInitial] = cardCode.split('') as [string, keyof typeof suits]

  const suitSymbol = suits[suitInitial]
  const suitColor = suitInitial === 'H' || suitInitial === 'D' ? 'red' : 'black'

  return (
    <div className="mini-played-card" style={{ borderColor: color, color: suitColor }}>
      {value}
      <span className="suit">{suitSymbol}</span>
    </div>
  )
}

export default MiniPlayedCard
