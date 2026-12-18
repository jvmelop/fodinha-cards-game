# Fodinha Card Trick Game

This is a simple web-based multiplayer implementation of the Fodinha card trick game.

- Real-time gameplay with interactive animations using Framer Motion.
- Server-authoritative game state with card artwork bundled locally.
- User-friendly interface with intuitive game mechanics.
- Score tracking with in-game card history.

## Table of Contents
- [Live Demo](#live-demo)
- [Screenshots](#screenshots)
- [How To Play](#how-to-play)
- [Installation](#installation)
- [Scaling Model](#scaling-model)
- [Technologies Used](#technologies-used)
- [Acknowledgements](#acknowledgements)
- [Areas of Improvement](#areas-for-improvement)

## Live Demo

[Play Fodinha](https://fodinha-cards-game-production.up.railway.app).

> This demo runs on a free server with limited monthly usage and may be unavailable.

## Screenshots

### Home screen

<img src="docs/screenshots/home.png" alt="Home screen for creating or finding a room" width="600">

### Room lobby

<img src="docs/screenshots/lobby.png" alt="Lobby for an existing room" width="600">

### Gameplay

<img src="docs/screenshots/room.png" alt="In-game screen" width="600">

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

Requires Node.js 22.12.0 or newer.

1. Install dependencies with `npm ci`.
2. Start the server in one terminal with `npm run dev:server`.
3. Start the client in a second terminal with `npm run dev:client`.
4. Open `http://localhost:5173`.

### Railway (recommended demo)

Connect this GitHub repository to a Railway service and select the branch to deploy. Use `npm run build` as the build command and `npm start` as the start command. The server listens on the platform-provided `PORT` and exposes `/health`.

Disable Railway GitHub autodeploys in the service settings to avoid builds and deployments on pushes. To publish on demand, run **CI (manual)** from GitHub Actions; after the build succeeds, select **Deploy Latest Commit** in Railway. Keep one server instance while game state is stored in memory.

### EC2 (optional manual deployment)

The `.github/workflows/deploy-ec2.yml` workflow is retained as a manual deployment option. It does not provision an EC2 instance and does not run on pushes. To use it, provision a host with Node.js 22.12.0 or newer, npm, and PM2, configure the required GitHub Actions secrets (`EC2_HOST`, `EC2_USER`, `INSTANCE_SSH_PRIVATE_KEY`, and `EC2_REMOTE_DIR`; `EC2_PORT` is optional and defaults to `22`), then run **Deploy to EC2 (manual)** from the Actions tab.

The GitHub Actions CI workflow runs only when manually triggered. It runs `npm ci` and `npm run build`; automated tests are not configured yet. The Railway deployment is also manual when GitHub autodeploys are disabled.

## Scaling Model

The current server keeps all active rooms and player-to-room mappings in one Node.js process. Each room has its own game manager, but a process restart ends every active game. A database is not required for this temporary room state.

Run one server instance until measurements show it needs more capacity. Multiple instances require a cross-instance Socket.IO adapter and a design for one authoritative game-state owner per room; an adapter alone does not share game state. See the [scaling roadmap](docs/SCALING_ROADMAP.md) for staged recommendations.

## Technologies Used
- **Node.js**: An open-source JavaScript runtime environment.
- **TypeScript**: A typed language for the client and server.
- **Express**: Serves the production client and HTTP endpoints.
- **Socket.IO**: Powers real-time multiplayer communication.
- **React**: A popular JavaScript library for building user interfaces.
- **Vite**: Builds the React client and provides the local development server.
- **React Bootstrap**: A front-end framework that replaces Bootstrap JavaScript
- **Framer Motion**: A powerful animation library for React.

## Acknowledgements
- **font-awesome**: An icon library toolkit for CSS
- **oombi**: A well-designed multiplayer game that inspired this project
- **freepd**: Free-public domain music used for the background. The track used for the project was "Martini Sunset". (The music can be found at: https://freepd.com/misc.php)

## Areas for Improvement

### Code and implementation
- [X] Replace Create React App and resolve the vulnerabilities reported by `npm audit`.
- [X] Replace the server timeout with a promise-based delay.
- [X] Fix the client/server game-state mismatch when a card is clicked too quickly.
- [ ] Refactor objects and modules to follow SOLID principles and clarify responsibilities.
- [ ] Preload card image assets to reduce delays during play.
- [ ] Measure card entrance positions with an effect instead of recalculating them on every render.

### Gameplay and player experience
- [X] Animate the waiting page.
- [X] Include a tutorial or help section for new players.
- [X] Play sounds when placing cards.
- [ ] Play more sound effects: player joined, player left, game started, dealing cards, round winner, game winner, game loser.
- [ ] Animate the played cards moving toward the winning player.
- [ ] Make the game mobile-responsive.
- [ ] Let disconnected players return to their game within a defined period.
- [ ] Add an intelligent CPU opponent for single-player games.
