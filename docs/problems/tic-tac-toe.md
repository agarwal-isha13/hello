# Tic-Tac-Toe

<p class="lead">Easy · Patterns: State, Strategy (win check), Encapsulation</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

N×N Tic-Tac-Toe design karo – do players, turn by turn moves, win/draw detection. Board size configurable ho.

## Step 1 – Requirements

**Functional (must have):**

- N×N board (default 3)
- 2 players, alternate turns
- Invalid move reject (occupied, out of board, wrong turn, game over)
- Win (row/col/diagonal) ya draw detect
- Move history

**Out of scope (bol do):**

- UI
- AI opponent (extension)

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Win condition N in a row? | Haan, full row/col/diagonal |
| Undo? | Extension (Command pattern) |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Symbol` | 'X' | 'O' |
| `Player` | name + symbol |
| `Board` | grid, place(), isFull() |
| `Game` | turns, status, move(), winner |
| `GameStatus` | IN_PROGRESS | WON | DRAW |

## Step 3 – Class diagram

```mermaid
classDiagram
  class Game {
    -board Board
    -players Player[]
    -turn number
    +status GameStatus
    +winner Player
    +move(row number, col number) GameStatus
  }
  class Board {
    -grid Symbol[][]
    -rowCount Map
    +place(r number, c number, s Symbol) boolean
    +isFull() boolean
  }
  class Player {
    +name string
    +symbol Symbol
  }
  Game *-- Board
  Game o-- Player
```

## State

```mermaid
stateDiagram-v2
  [*] --> IN_PROGRESS
  IN_PROGRESS --> IN_PROGRESS: valid move
  IN_PROGRESS --> WON: line complete
  IN_PROGRESS --> DRAW: board full
  WON --> [*]
  DRAW --> [*]
```

## Step 4 & 5 – Code (TypeScript)

```ts
type Symbol_ = "X" | "O";
type GameStatus = "IN_PROGRESS" | "WON" | "DRAW";

class Player {
  constructor(public readonly name: string, public readonly symbol: Symbol_) {}
}

class Board {
  private grid: (Symbol_ | null)[][];
  private filled = 0;
  // O(1) win check: counters per row/col/diagonal (+1 for X, -1 for O)
  private rows: number[]; private cols: number[];
  private diag = 0; private anti = 0;

  constructor(public readonly n: number) {
    this.grid = Array.from({ length: n }, () => Array(n).fill(null));
    this.rows = Array(n).fill(0); this.cols = Array(n).fill(0);
  }

  place(r: number, c: number, s: Symbol_): boolean {   // returns true if this move wins
    if (r < 0 || c < 0 || r >= this.n || c >= this.n) throw new Error("Out of board");
    if (this.grid[r][c]) throw new Error("Cell occupied");
    this.grid[r][c] = s;
    this.filled++;
    const d = s === "X" ? 1 : -1;
    this.rows[r] += d; this.cols[c] += d;
    if (r === c) this.diag += d;
    if (r + c === this.n - 1) this.anti += d;
    return [this.rows[r], this.cols[c], this.diag, this.anti].some(v => Math.abs(v) === this.n);
  }

  isFull() { return this.filled === this.n * this.n; }
  render() { return this.grid.map(row => row.map(x => x ?? ".").join(" ")).join("\n"); }
}

class Game {
  status: GameStatus = "IN_PROGRESS";
  winner: Player | null = null;
  private turn = 0;
  private board: Board;
  readonly history: string[] = [];

  constructor(private players: [Player, Player], size = 3) {
    this.board = new Board(size);
  }

  get current() { return this.players[this.turn % 2]; }

  move(r: number, c: number): GameStatus {
    if (this.status !== "IN_PROGRESS") throw new Error("Game over");
    const p = this.current;
    const won = this.board.place(r, c, p.symbol);
    this.history.push(`${p.symbol}@${r},${c}`);
    if (won) { this.status = "WON"; this.winner = p; }
    else if (this.board.isFull()) this.status = "DRAW";
    else this.turn++;
    return this.status;
  }

  show() { return this.board.render(); }
}

// ---------------- demo ----------------
const g = new Game([new Player("Isha", "X"), new Player("Riya", "O")]);
g.move(0, 0); g.move(1, 1); g.move(0, 1); g.move(2, 2);
try { g.move(0, 1); } catch (e) { console.log((e as Error).message); } // Cell occupied
console.log(g.move(0, 2));             // WON
console.log(g.winner?.name);           // Isha
console.log(g.show());
// X X X
// . O .
// . . O
console.log(g.history.join(" "));      // X@0,0 O@1,1 X@0,1 O@2,2 X@0,2
```

## Code walkthrough

1. Board win check O(1): har row/col/diagonal ka counter. X = +1, O = −1. Kisi counter ka |value| = n → jeet.
2. Board sirf grid aur rules jaanta hai; Game turns aur status sambhalta hai (SRP).
3. Har invalid move clear error – occupied, out of board, game over.
4. `history` se replay/undo easily add ho sakta hai.

## Patterns & principles used

| Where | What |
|---|---|
| Game status | State machine (enum) |
| Board vs Game | SRP |
| Win check | Can be a Strategy (e.g. K-in-a-row variant) |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Undo | Command pattern: har move ek command with undo (counters minus karo) |
| Computer player | Player interface: HumanPlayer, BotPlayer (Strategy for choosing move) |
| K in a row on bigger board (Gomoku) | WinChecker interface – naya implementation, Game unchanged |

## Follow-up questions

::: details Har move ke baad poora board scan kyun nahi?
Kar sakte ho – O(n²). Counters se O(1). Interview mein dono bolo, counter wala bonus.
:::

::: details 3 players?
Symbols union badhao, players array, turn % players.length; counter trick sirf 2 players ke liye – general case mein last move ke around scan.
:::
