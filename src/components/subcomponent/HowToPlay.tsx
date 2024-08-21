'use client'
import React, { useState } from 'react'
import { Form, Button, Accordion, Image } from 'react-bootstrap'

import DOMPurify from 'dompurify'
import '../../assets/CreateGameForm.css'

import { AnimatePresence, motion } from 'framer-motion'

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
      content: ``,
    },
    {
      title: 'PLAYERS AND CARDS',
      content: ``,
    },
    {
      title: 'TACTICS',
      content: ``,
    },
    {
      title: 'ACKNOWLEDGEMENTS & CREDITS',
      content: `Below are some of the technologies/resources/inspirations used to build the project. Thanks go to the following:<br><br>
      - <b>freepd</b>: Free-public domain music used. (The music can be found at: https://freepd.com/misc.php)<br>
      - <b>Node.js</b>: An open-source JavaScript runtime environment.<br>
      - <b>React</b>: A popular JavaScript library for building user interfaces.<br>
      - <b>React Bootstrap</b>: A front-end framework for React.<br>
      - <b>Framer Motion</b>: A powerful animation library for React.<br>
      - <b>Deck of Cards API</b>: An API that provides a deck of cards objects.<br>
      - <b>font-awesome</b>: An icon library toolkit for CSS.<br>`,
    },
  ]

  return (
    <div>
      <Form onClick={toggleMenu}>
        <Button className="mb-3 help-game-form-button" type="button">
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
