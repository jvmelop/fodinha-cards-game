# Fodinha Card Trick Game

This is a simple web-based multiplayer implementation of the Fodinha card trick game.

- Real-time gameplay with interactive animations using Framer Motion.
- Dynamic deck of cards rendered from the Deck of Cards API.
- User-friendly interface with intuitive game mechanics.
- Score tracking with in-game card history.

Website: ...

## Table of Contents
- [Demo](#demo)
- [How To Play](#overview)
- [Installation](#installation)
- [Technologies Used](#technologies-used)
- [Acknowledgements](#acknowledgements)
- [Areas of Improvement](#areas-for-improvement)

## How To Play

Fodinha is a game that can be played by 2 to 6 players. The last player left with cards is the winner.
Each player starts the game with five cards, which correspond to their lives.
The game is dealt in turns, and each turn consists of rounds.
The deck is placed face down in the center of the table.

At the beginning of each turn a random card is drawn from the deck, which will indicate that the 4 cards that have the value immediately above this card will be the trump cards, which are the top 4 higher cards of that turn. In other words, if a "5" is drawn, then the four "6" cards are the trump cards, and among them there is a hierarchy from the strongest to the weakest: Clubs (♣️) > Hearts (♥️) > Spades (♠️) > Diamonds (♦️). The other cards in the game that have the same value, but different suits, have an equivalent rank (they cancel each other out).

After the trump cards is revealed, the players receive their 5 cards and analyze their hands. Then, in a counterclockwise direction and starting with the player to the right of the dealer, all players must say how many hands they intend to have won at the end of the rounds. The last one to have spoken will be the dealer. After that, the rounds begin. 

In each round, following the same order, players will choose a card from their hand to play, keeping in mind the number of rounds they intend to have won by the end of the turn. When all players have played in the round, the one who played the highest card is the round winner. He is also the player who will starts the next round. If at the end of a round there are 2 or more higher cards (of the same value), this means that the round is a tie, which means no winners. In this case, the one who starts the next round is the same player who started the previous one. 

At the end of the turn, players will count how many rounds they won, and those who missed their initial guess will lose this difference in lives (initial cards) for the next turns, that is, they will start with this number of cards less. For example, someone had 5 life cards, in the beginning of the turn he said they would win 1 round but in the end they won 2, so for the next turn they will start with 1 card less, that is, with 4. If the player guessed correctly, he do not lose any cards this turn. 

Then a new turn begins, and so on. When a player loses all their lives, he is out of the game. The remaining players with lives continue in the next turns. In the end, whoever is the last one left with cards wins. 

Note: when a player has more lives than all their opponents, this means that he will play alone in the last rounds of that turn, which automatically means that he will win that round. It is important to keep this in mind when choosing your initial guess, considering that the last rounds have already been won. If his initial guess is 0, but he will be alone in the last round, for example, he will have lost 1 life when the turn ends.

Good luck!

## Installation

### Running Locally

1. Install all necessary dependencies and packages with the following command: `npm install`. 
2. Update npm globally by running the following command: `npm install -g npm`.
3. In the `HowToPlay.tsx` and `Card.tsx` files, replace all instances of `.PNG` with `.png` (for some odd reason cloud deployment requires the extension to be in uppercase).
4. Open the `socket.ts` file and uncomment the code for local deployment. Comment out all other code outside of the local deployment code.
5. Open the terminal and type the following command to start the server: `npm run start`.
6. Open your web browser and access the project at `https://localhost:3000` address.

### Running on Cloud (Heroku, Render, Etc.)

1. Install all necessary dependencies and packages with the following command: `npm install`. 
2. Update npm globally by running the following command: `npm install -g npm`.
3. Open the terminal and type the following command to create a fresh build for deployment:  `npm run build`.
4. In your cloud platform (Heroku, Render, etc.), replace the default build command with the following:  `npm install; npm run build `.
5. In your cloud platform, replace the default start command with the following: `npm run start:server`.
6. Once deployed, open your web browser and access the project at the default domain address given by the cloud platform.

## Technologies Used
- **Node.js**: An open-source JavaScript runtime environment.
- **React**: A popular JavaScript library for building user interfaces.
- **React Bootstrap**: A front-end framework that replaces Bootstrap JavaScript
- **Framer Motion**: A powerful animation library for React.
- **Deck of Cards API**: An API that provides a deck of cards for use in web applications.

## Acknowledgements
- **font-awesome**: An icon library toolkit for CSS
- **oombi**: A well-designed multiplayer game that inspired this project
- **freepd**: Free-public domain music used for the background. The track used for the project was "Martini Sunset". (The music can be found at: https://freepd.com/misc.php)

## Areas for Improvement
- [X] Animate the waiting page.
- [X] Include a tutorial or help section for new players.
- [X] Develop a mobile-responsive version of the game.
- [X] Implement a promise delay function to replace the timeout function in the server.
- [X] Implement an end animation that moves the card trick towards the winning player.
- [X] Fix a mismatch between the client's perception and the received game state when clicking a card too fast.
- [X] Replace the cloud platform Render with Railway.app to prevent spin down during momemnts of inactivity.
- [ ] Make the objects follow the SOLID principles. 
- [ ] Add sound effects for card draw and card placement.
- [ ] Handle disconnects and allow the disconnecting player to return to a game after a set period.
- [ ] Preload the API images for the top cards on the deck for faster load times.
- [ ] Implement a CPU opponent for single-player interaction.
- [ ] Clean up the code in general, remove deprecated packages, make the code more user-readable.
- [ ] Implement a useEffect when moving the cards to a new location, rather than calling the function continuously. 
