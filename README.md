# Starfall Catcher

An original arcade game for make.fun's "Make the best arcade game" bounty.

Catch the falling stars, dodge the meteors, chase the golden comets. Every catch in a
row raises your combo multiplier (up to x5); a missed star or a meteor hit resets it.
Three lives, waves that get faster every 15 seconds, game over with your final score.

- Move: Arrow keys / A D, or the mouse
- Start / restart: Space, Enter, or click
- Pause: P or Esc

Play it locally: `node serve.ts`, then open http://localhost:8080.
Hand it in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
