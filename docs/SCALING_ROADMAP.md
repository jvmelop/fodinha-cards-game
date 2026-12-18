# Scaling Roadmap

This document describes a staged path from the current portfolio demo to a more resilient, horizontally scalable multiplayer service. The goal is to add infrastructure only when measured traffic or product requirements justify it.

## Current operating model

- One Node.js process creates the Express HTTP server and the Socket.IO server.
- The process-local `games` map stores one `GameManager` per game ID. `socketToGameMap` maps connected socket IDs to game IDs.
- Each `GameManager` holds the authoritative state for its game in memory. Socket.IO room membership is also process-local with the default adapter.
- There is no database or cross-process state store. Restarting the process ends all active games.
- There is no child process per game. Separate game objects share the same Node.js event loop.

See [server/server.ts](../server/server.ts), [server/GameManager.ts](../server/GameManager.ts), and [src/socket.ts](../src/socket.ts).

## Initial hardening in this working tree

- The server enforces the documented 2–6 player range, validates names and guesses, and rejects joins after a game starts.
- Invalid turn actions are reported to the requesting player instead of closing the whole room.
- The production server reads the hosting platform's port and exposes a health endpoint.

Reconnect support, room recovery after process restarts, cross-instance game-state coordination, and durable match history remain future work.

## Scaling principles

1. Keep a single server instance while it meets the required capacity and availability. Measure before adding infrastructure.
2. Do not create one operating-system process per game by default. A per-room actor or shard can be introduced later if measurements show a need for isolation or CPU parallelism.
3. Preserve one authoritative writer for each game. Concurrent handlers must not apply conflicting moves to the same room.
4. Treat Socket.IO message delivery and game-state storage as separate concerns.

## Phase 1: Harden the single-instance service

These improvements strengthen the current model without requiring multiple server instances.

### Validate and bound public input

- [x] Enforce the documented 2–6 player limit on the server.
- [x] Validate player names, game IDs, guesses, and card selections at the event boundary.
- [ ] Add reasonable limits for room creation and event frequency to prevent accidental or abusive resource use.
- [x] Keep game-rule validation in the server; never rely on the browser to enforce turn order or legal moves.

### Define room and disconnect lifecycle

- Decide what happens when an owner disconnects, a player disconnects, or the process is shutting down.
- If players should be able to return, give each player a reconnect credential that is independent of the transient Socket.IO socket ID, and retain the seat for a defined grace period.
- Expire abandoned waiting rooms and disconnected games so they do not remain in memory.
- If a process restart cannot restore a game, notify players clearly and close the room cleanly.

### Add operational visibility

- The `/health` endpoint provides basic liveness. Add readiness checks if the server gains external startup dependencies.
- Use structured logs with room IDs and event names, avoiding private card details.
- Track active rooms, active sockets, rejected events, room closures, reconnects, event-loop delay, memory use, and move-to-broadcast latency.
- Handle shutdown signals by stopping new work and notifying connected players where possible.

### Runtime and deployment maintenance

- Update the pinned Node.js 18.20.2 runtime and CI configuration to a supported LTS release after checking compatibility with the current build toolchain.

### Protect game behavior with checks

- Add deterministic tests for card ranking, turn progression, scoring, ties, and invalid moves.
- Add Socket.IO integration checks for create/join, a complete turn, disconnect handling, and reconnect behavior.
- Run the build and checks in CI before publishing a deployment.

## Phase 2: Add multiple server instances

Add this phase only when one instance is reaching a measured capacity limit or availability requirements call for redundant instances.

### Socket.IO requirements

- Put a WebSocket-capable load balancer or platform router in front of the server instances.
- If HTTP long-polling remains enabled (the Socket.IO default), configure sticky sessions so requests for one Socket.IO session return to the instance that accepted it.
- Use a cross-instance Socket.IO adapter, such as the Redis adapter, to route broadcasts between instances.

The adapter solves packet propagation, not game-state sharing. The Socket.IO Redis adapter uses Redis Pub/Sub for broadcasts and does not store the application's `games` map or `GameManager` state. Sticky sessions and a shared adapter address different problems. See the official [Socket.IO multi-node guidance](https://socket.io/docs/v4/using-multiple-nodes/), [Redis adapter documentation](https://socket.io/docs/v4/redis-adapter/), and [rooms documentation](https://socket.io/docs/v4/rooms/).

### Choose an authoritative game-state strategy

Before increasing the instance count, choose one of these approaches:

1. **Room ownership:** assign each game ID to one server or room worker. Route every command for that game to its owner, and relay updates to clients connected through other instances.
2. **Shared state:** store active game state in a shared store and serialize state transitions per game ID, using atomic operations or a queue/lock strategy to prevent simultaneous conflicting moves.

For either approach, define what happens if the room owner or state store fails. If active games must survive a restart, add snapshots or an event log and test recovery. A Socket.IO adapter alone does not provide this recovery.

Also test multi-instance behavior with the production load balancer, including session affinity, room broadcasts, reconnects, rolling deploys, and Redis outages.

## Phase 3: Add durable product data only if needed

A database is optional for the current game model. Add durable storage when the product needs user accounts, rankings, match history, or long-lived game recovery.

- Use a relational database for durable records such as accounts and completed matches.
- Use Redis or an equivalent low-latency store for ephemeral room state, ownership leases, presence, or short reconnect windows.
- Define data expiration, backup, migration, and privacy policies for any stored player data.

Do not make a database a prerequisite for the single-instance demo.

## Signals for advancing a phase

Review active-room and socket counts, memory per active game, CPU, event-loop delay, latency, unexpected room closures, and reconnect success. Set a target concurrency and availability goal before choosing instance size or adding Redis. Keep one instance when it meets those goals; add replicas only after the game-state ownership design is in place.
