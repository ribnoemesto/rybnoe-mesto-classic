# Рыбное место — Classic

HTML5 Canvas fishing game using ES modules. Simulation is kept separate from rendering and DOM.

## Run
`npm install`
`npm run start`

## Fishing loop
Wait for subtle float movement, watch for the preliminary signal, then hook during the active bite window. During reeling, hold the pull control to gain line while managing tension; release during a fish surge to reduce break risk.

## Architecture
- `src/core`: phases and tuning
- `src/state`: game state
- `src/simulation`: bite state machine and reeling physics
- `src/render`: water, tackle, canvas composition
- `src/ui`: HUD and result modal
- `src/main.js`: browser loop and input wiring
