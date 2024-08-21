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

Fodinha é um jogo que pode ser jogado com 3 a 6 jogadores. O último jogador que permanecer no jogo com cartas é o vencedor. 

Cada jogador inicia o jogo com cinco cartas.
O jogo é distribuído em turnos, e cada turno é composto por rodadas.
Cada participante começa o jogo com 5 cartas.

No começo de um turno, todos jogadores começam dizendo quantas rodadas cada um acha que vão vencer, dão um palpite.
Então começam as rodadas daquele turno.
Em cada rodada, um jogador começa jogando uma carta da sua mão na mesa. Em seguida os jogadores à direita dele, seguindo o círculo jogam uma carta. A rodada termina quando todos jogadores tiverem jogado, e quem tiver jogado a maior carta é quem ganhou a rodada. O jogador que venceu inicia uma nova rodada, e assim acontecem as rodadas até que todos jogadores tenham jogado todas suas cartas.
Após a última rodada, é contado quantas rodadas cada jogador venceu, e os que tiverem errado o seu palpite inicial (exemplo: deu o palpite que iria fazer 1 jogada, mas fez 2), perde para o próximo turno a diferença entre o número dito no palpite e o número de jogadas que realmente fez (no caso, 1). Então no próximo turno ao invés de começar com 5, vai começar com essa diferença a menos.

Então inicia-se um novo turno, e assim sucessivamente. 

Quando um jogador perder todas as cartas no final de um turno, ele está fora do jogo.

Quando um jogador for o único a jogar em uma determinada rodada de um turno, ele automaticamente vence aquela rodada.

No final quem for o último a sobrar com cartas, vence.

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
