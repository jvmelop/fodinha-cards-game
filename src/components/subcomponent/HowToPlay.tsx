'use client'
import React, { ElementType, useState } from 'react'
import { Form, Button, Accordion, Image } from 'react-bootstrap'

import DOMPurify from 'dompurify'

import { AnimatePresence as _AnimatePresence, motion } from "framer-motion"

const AnimatePresence = _AnimatePresence as ElementType

const HowToPlay = () => {
  const [showMenu, setShowMenu] = useState(false)

  const toggleMenu = () => {
    setShowMenu(!showMenu)
  }

  const accordionItems: Array<{
    title: string
    content: string
    image?: string
  }> = [
    {
      title: 'INTRODUCTION',
      content: `Fodinha is a game that can be played by 2 to 6 players. <br>
      Each player starts the game with five cards, which correspond to their lives. <br>
      The deck is placed face down in the center of the table. <br>
      The game is dealt in turns, and each turn consists of rounds. <br>
      The last player left with cards is the winner.`,
    },
    {
      title: 'HOW TO PLAY',
      content: `At the beginning of each turn a random card is drawn from the deck, which will indicate that the 4 cards
        that have the value immediately above this card will be the trump cards, which are the top 4 higher cards of that 
        turn. In other words, if a "5" is drawn, then the four "6" cards are the trump cards, and among them there is a
        hierarchy from the strongest to the weakest: Clubs (♣️) > Hearts (<span style="color: red">♥️</span>) > Spades (♠️) > 
        Diamonds (<span style="color: red">♦️</span>). The other cards in the game that have the same value, but different 
        suits, have an equivalent rank (they cancel each other out). <br><br>

        After the trump cards is revealed, the players receive their 5 cards and analyze their hands. Then, in a counterclockwise 
        direction and starting with the player to the right of the dealer, all players must say how many hands they intend 
        to have won at the end of the rounds. The last one to have spoken will be the dealer. After that, the rounds begin. <br><br>

        In each round, following the same order, players will choose a card from their hand to play, keeping in mind the 
        number of rounds they intend to have won by the end of the turn. When all players have played in the round, the one 
        who played the highest card is the round winner. He is also the player who will starts the next round. If at the end 
        of a round there are 2 or more higher cards (of the same value), this means that the round is a tie, which means no 
        winners. In this case, the one who starts the next round is the same player who started the previous one. <br><br>

        At the end of the turn, players will count how many rounds they won, and those who missed their initial guess will 
        lose this difference in lives (initial cards) for the next turns, that is, they will start with this number of cards 
        less. For example, someone had 5 life cards, in the beginning of the turn he said they would win 1 round but in the 
        end they won 2, so for the next turn they will start with 1 card less, that is, with 4. If the player guessed correctly, 
        he do not lose any cards this turn. <br><br>

        Then a new turn begins, and so on. When a player loses all their lives, he is out of the game. The remaining players 
        with lives continue in the next turns. In the end, whoever is the last one left with cards wins. <br><br>

        Note: when a player has more lives than all their opponents, this means that he will play alone in the last rounds 
        of that turn, which automatically means that he will win that round. It is important to keep this in mind when choosing 
        your initial guess, considering that the last rounds have already been won. If his initial guess is 0, but he will be 
        alone in the last round, for example, he will have lost 1 life when the turn ends. <br><br>
        
        Have a GOOD LUCK!`,
    },
    {
      title: 'CARDS ORDER',
      content: `From highest to lowest: <strong>3, 2, A, K, J, Q, 7, 6, 5, 4 </strong><br>
Trump card suits order: ♣️ > <span style="color: red">♥️</span> > ♠️ > <span style="color: red">♦️</span>`,
    },
  ]

  return (
    <div>
      <Form onClick={toggleMenu}>
        <Button className="mb-3 create-game-form-button red" type="button">
          HOW TO PLAY
        </Button>
      </Form>
      <AnimatePresence>
        {showMenu && (
          <motion.div
            className="full-screen-box overflow-auto"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 17 }}
          >
            <div className="close" onClick={toggleMenu}></div>
            <div className="h3 mt-4 mb-4" style={{ color: 'white' }}>
              HOW TO PLAY
            </div>
            <Accordion defaultActiveKey="0">
              {accordionItems.map((item, index) => (
                <Accordion.Item eventKey={String(index)} key={index}>
                  <Accordion.Header>{item.title}</Accordion.Header>
                  <Accordion.Body>
                    {item.image && (
                      <Image
                        className="float-start mr-5"
                        alt={`image-${index}`}
                        style={{
                          maxWidth: '400px',
                          marginRight: '18px',
                          border: '2px solid black',
                        }}
                        src={item.image}
                      ></Image>
                    )}
                    <p
                      className="text-start"
                      dangerouslySetInnerHTML={{
                        __html: DOMPurify.sanitize(item.content),
                      }}
                    ></p>
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default HowToPlay
