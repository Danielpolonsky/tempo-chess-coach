# Tempo Chess Coach & Square by Square

[Review a game](https://the-vault-dp.pages.dev/tools/tempo-chess-coach/) · [Practice a lesson](https://the-vault-dp.pages.dev/tools/chess-lesson-library/)

Bring a Chess.com username or a PGN to Tempo. Review where the evaluation changed, compare the moves with the time left on the clock, and replay a critical position against Stockfish. A practice plan connects the review to 320 interactive lessons in Square by Square.

## Try it locally

Use Node.js 22.17 or newer and run the commands below from the repository root.

```sh
npm install
npm run build
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [Tempo](http://127.0.0.1:8080/) and start with the included game. Follow a lesson link or open [Square by Square](http://127.0.0.1:8080/lessons.html) directly. The engine runs in a browser worker. Importing a profile requires a connection to Chess.com.

## Follow a decision through the code

1. [Game parsing](src/games.js) and [clock analysis](src/time.js) reconstruct the position and time pressure.
2. [Stockfish integration](src/fish.js) runs the engine. The [coach](src/coach.js) interprets the critical moves and the [trainer](src/trainer.js) supports replay.
3. [Lesson selection](src/lessons.js) connects the game to practice. [Square by Square](sq.cjs) combines the curriculum in [reviewed.json](reviewed.json) with the [lesson interface](src/solo.js) and [move checks](src/verify.js).

Run `npm test` to rebuild both pages and exercise the engine, game importer, coaching, clocks and lesson interactions. The randomized move checks compare legal moves and notation with [chess.js](https://github.com/jhlywa/chess.js).

The build embeds [Stockfish.js](https://github.com/nmrugg/stockfish.js) 19 Lite from the stockfish npm package along with its GPL license. See the upstream project for source and build information.
