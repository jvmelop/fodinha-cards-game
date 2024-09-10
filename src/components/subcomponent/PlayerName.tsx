import useGame from '../../hooks/useGame'

const PlayerName = ({ socketID }: { socketID: string; draw?: boolean }) => {
  const { getPlayerNameAndColor } = useGame()

  const { name, color } = socketID === 'DRAW' ? { color: 'transparent', name: 'DRAW' } : getPlayerNameAndColor(socketID)

  return (
    <div className="player-name" style={{ backgroundColor: color }}>
      {name}
    </div>
  )
}

export default PlayerName
