import useGame from "../../hooks/useGame"

const suits = {
  C: "♣️",
  H: "♥️",
  D: "♦️",
  S: "♠️",
}

interface Props {
  socketID?: string
  cardCode: string
  big?: boolean
}

const MiniPlayedCard = ({ socketID, cardCode, big }: Props) => {
  const { getPlayerNameAndColor } = useGame()

  const { color } = socketID ? getPlayerNameAndColor(socketID) : { color: "white" }

  const className = `mini-played-card ${big ? "big" : ""}`

  if (!cardCode) {
    return <div className={className} style={{ borderColor: "lightgrey", backgroundColor: "grey" }}></div>
  }

  const [value, suitInitial] = cardCode.split("") as [string, keyof typeof suits]

  const suitSymbol = suits[suitInitial]
  const suitColor = suitInitial === "H" || suitInitial === "D" ? "red" : "black"

  return (
    <div className={className} style={{ borderColor: color, color: suitColor }}>
      {value}
      <span className="suit">{suitSymbol}</span>
    </div>
  )
}

export default MiniPlayedCard
