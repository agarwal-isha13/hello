# Chess

<p class="lead">Hard · Patterns: Polymorphism (pieces), Strategy (move rules), Command (moves/undo)</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Two-player chess design karo: board, 6 piece types with movement rules, turns, capture, path blocking, aur move history with undo. (Check/checkmate detection core idea ke saath.)

## Step 1 – Requirements

**Functional (must have):**

- 8×8 board, standard starting position
- Har piece apne rules: King, Queen, Rook, Bishop, Knight, Pawn
- Turns alternate; apna piece hi move kar sakte ho
- Path blocked check (Knight jump karta hai)
- Capture; apne piece par move nahi
- Move history + undo
- Check detection: move ke baad apna king attack mein na ho

**Out of scope (bol do):**

- Castling, en passant, promotion (extensions)
- Timer, online play, AI

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Move input format? | From/to squares like 'e2' → 'e4' |
| Checkmate? | isInCheck dikhayenge; checkmate = koi legal move nahi (extension par bolo) |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Color, Position` | types |
| `Piece (abstract)` | color, canMove(board, from, to) |
| `King…Pawn` | concrete rules |
| `Board` | grid, get/set, path clear, king position |
| `Move` | from, to, moved, captured (Command with undo) |
| `Game` | turn, history, move(), undo(), isInCheck() |

## Step 3 – Class diagram

```mermaid
classDiagram
  class Game {
    -board Board
    -turn Color
    -history Move[]
    +move(from string, to string) string
    +undo() void
    +isInCheck(c Color) boolean
  }
  class Board {
    -grid Piece[][]
    +get(p Pos) Piece
    +set(p Pos, piece Piece) void
    +pathClear(a Pos, b Pos) boolean
  }
  class Piece {
    <<abstract>>
    +color Color
    +symbol string
    +canMove(b Board, from Pos, to Pos)* boolean
  }
  class King
  class Queen
  class Rook
  class Bishop
  class Knight
  class Pawn
  class Move {
    +from Pos
    +to Pos
    +piece Piece
    +captured Piece
    +execute(b Board) void
    +undo(b Board) void
  }
  Game *-- Board
  Game o-- Move
  Board o-- Piece
  Piece <|-- King
  Piece <|-- Queen
  Piece <|-- Rook
  Piece <|-- Bishop
  Piece <|-- Knight
  Piece <|-- Pawn
```

## Step 4 & 5 – Code (TypeScript)

```ts
type Color = "WHITE" | "BLACK";
type Pos = { r: number; c: number };              // r 0 = rank 8 (top), c 0 = file a

const parse = (sq: string): Pos => ({ r: 8 - Number(sq[1]), c: sq.charCodeAt(0) - 97 });

abstract class Piece {
  constructor(public readonly color: Color) {}
  abstract readonly symbol: string;
  abstract canMove(b: Board, from: Pos, to: Pos): boolean;
  protected d(from: Pos, to: Pos) { return { dr: to.r - from.r, dc: to.c - from.c }; }
}

class Rook extends Piece {
  symbol = "R";
  canMove(b: Board, f: Pos, t: Pos) { const { dr, dc } = this.d(f, t); return (dr === 0 || dc === 0) && b.pathClear(f, t); }
}
class Bishop extends Piece {
  symbol = "B";
  canMove(b: Board, f: Pos, t: Pos) { const { dr, dc } = this.d(f, t); return Math.abs(dr) === Math.abs(dc) && b.pathClear(f, t); }
}
class Queen extends Piece {
  symbol = "Q";
  canMove(b: Board, f: Pos, t: Pos) { return new Rook(this.color).canMove(b, f, t) || new Bishop(this.color).canMove(b, f, t); }
}
class Knight extends Piece {
  symbol = "N";
  canMove(_: Board, f: Pos, t: Pos) { const { dr, dc } = this.d(f, t); return Math.abs(dr * dc) === 2; }
}
class King extends Piece {
  symbol = "K";
  canMove(_: Board, f: Pos, t: Pos) { const { dr, dc } = this.d(f, t); return Math.max(Math.abs(dr), Math.abs(dc)) === 1; }
}
class Pawn extends Piece {
  symbol = "P";
  canMove(b: Board, f: Pos, t: Pos) {
    const dir = this.color === "WHITE" ? -1 : 1, start = this.color === "WHITE" ? 6 : 1;
    const { dr, dc } = this.d(f, t);
    const target = b.get(t);
    if (dc === 0 && !target) {
      if (dr === dir) return true;
      if (f.r === start && dr === 2 * dir && !b.get({ r: f.r + dir, c: f.c })) return true;
    }
    return Math.abs(dc) === 1 && dr === dir && !!target;          // diagonal capture
  }
}

class Board {
  private grid: (Piece | null)[][] = Array.from({ length: 8 }, () => Array(8).fill(null));

  static standard(): Board {
    const b = new Board();
    const back = [Rook, Knight, Bishop, Queen, King, Bishop, Knight, Rook];
    back.forEach((P, c) => { b.grid[0][c] = new P("BLACK"); b.grid[7][c] = new P("WHITE"); });
    for (let c = 0; c < 8; c++) { b.grid[1][c] = new Pawn("BLACK"); b.grid[6][c] = new Pawn("WHITE"); }
    return b;
  }

  get(p: Pos) { return this.grid[p.r]?.[p.c] ?? null; }
  set(p: Pos, piece: Piece | null) { this.grid[p.r][p.c] = piece; }

  pathClear(f: Pos, t: Pos) {                      // squares strictly between f and t
    const sr = Math.sign(t.r - f.r), sc = Math.sign(t.c - f.c);
    for (let r = f.r + sr, c = f.c + sc; r !== t.r || c !== t.c; r += sr, c += sc) {
      if (this.grid[r][c]) return false;
    }
    return true;
  }

  find(pred: (p: Piece) => boolean): Pos | null {
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = this.grid[r][c]; if (p && pred(p)) return { r, c }; }
    return null;
  }

  isAttacked(target: Pos, by: Color) {
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = this.grid[r][c];
      if (p && p.color === by && p.canMove(this, { r, c }, target)) return true;
    }
    return false;
  }

  render() {
    return this.grid.map((row, r) => `${8 - r} ` + row.map(p => (p ? (p.color === "WHITE" ? p.symbol : p.symbol.toLowerCase()) : ".")).join(" ")).join("\n") + "\n  a b c d e f g h";
  }
}

class Move {                                        // Command with undo
  private captured: Piece | null = null;
  constructor(readonly from: Pos, readonly to: Pos, readonly piece: Piece) {}
  execute(b: Board) { this.captured = b.get(this.to); b.set(this.to, this.piece); b.set(this.from, null); }
  undo(b: Board) { b.set(this.from, this.piece); b.set(this.to, this.captured); }
  get capturedPiece() { return this.captured; }
}

class Game {
  private board = Board.standard();
  private turn: Color = "WHITE";
  private history: Move[] = [];

  isInCheck(c: Color) {
    const king = this.board.find(p => p instanceof King && p.color === c)!;
    return this.board.isAttacked(king, c === "WHITE" ? "BLACK" : "WHITE");
  }

  move(fromSq: string, toSq: string): string {
    const from = parse(fromSq), to = parse(toSq);
    const piece = this.board.get(from);
    if (!piece) return "No piece there";
    if (piece.color !== this.turn) return `It's ${this.turn}'s turn`;
    const target = this.board.get(to);
    if (target?.color === piece.color) return "Can't capture own piece";
    if (!piece.canMove(this.board, from, to)) return `Illegal move for ${piece.symbol}`;

    const m = new Move(from, to, piece);
    m.execute(this.board);
    if (this.isInCheck(this.turn)) { m.undo(this.board); return "Illegal: king would be in check"; }
    this.history.push(m);
    this.turn = this.turn === "WHITE" ? "BLACK" : "WHITE";
    const cap = m.capturedPiece ? ` captures ${m.capturedPiece.symbol}` : "";
    return `${piece.symbol} ${fromSq}-${toSq}${cap}${this.isInCheck(this.turn) ? " +check" : ""}`;
  }

  undo() {
    const m = this.history.pop();
    if (m) { m.undo(this.board); this.turn = m.piece.color; }
  }

  show() { return this.board.render(); }
}

// ---------------- demo ----------------
const g = new Game();
console.log(g.move("e7", "e5"));   // It's WHITE's turn
console.log(g.move("e2", "e4"));   // P e2-e4
console.log(g.move("e7", "e5"));   // P e7-e5
console.log(g.move("f1", "c4"));   // B f1-c4
console.log(g.move("b8", "c6"));   // N b8-c6
console.log(g.move("d1", "h5"));   // Q d1-h5
console.log(g.move("g8", "f6"));   // N g8-f6
console.log(g.move("h5", "f7"));   // Q h5-f7 captures P +check   (Scholar's mate!)
console.log(g.move("e8", "f7"));   // Illegal: king would be in check   (bishop c4 guards f7)
console.log(g.move("e8", "e7"));   // Illegal: king would be in check   (queen covers e7) → checkmate!
g.undo();                          // take back Qxf7
console.log(g.show());
// 8 r . b q k b . r
// 7 p p p p . p p p
// 6 . . n . . n . .
// 5 . . . . p . . Q
// 4 . . B . P . . .
// 3 . . . . . . . .
// 2 P P P P . P P P
// 1 R N B . K . N R
//   a b c d e f g h
```

## Code walkthrough

1. Har piece apna `canMove` jaanta hai – polymorphism; Game ko piece type ka if/else nahi chahiye.
2. `pathClear` Rook/Bishop/Queen ke liye common helper; Knight usse skip karta hai.
3. Move = Command: execute + undo. Undo se history back bhi milti hai aur 'kya king check mein jaayega?' test bhi.
4. Legal move = piece rule ✓ + own king safe ✓ (temporarily execute, check, undo).
5. Queen = Rook OR Bishop – composition se rule reuse.

## Patterns & principles used

| Where | What |
|---|---|
| Pieces | Inheritance + polymorphism (genuine IS-A) |
| Move | Command (undo) |
| Board.standard() | Factory method |
| Check test | Try-execute-undo technique |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Castling / en passant / promotion | Special Move subclasses (CastleMove, PromotionMove) – Game unchanged |
| Checkmate | isInCheck + koi bhi piece ka koi legal move nahi (generate all moves) |
| Online play | Game state server par; moves as commands over WebSocket (Observer for spectators) |
| Timer | Clock per player, Strategy for time control (blitz/rapid) |

## Follow-up questions

::: details Piece ke andar canMove kyun, Board mein kyun nahi?
Rule piece ka knowledge hai (SRP + OCP): naya fairy piece = nayi class.
:::

::: details Queen mein new Rook() har baar – theek hai?
Chhota object, kaam chalega. Better: shared static helpers `slidesStraight()` / `slidesDiagonal()`.
:::

::: details Performance (AI ke liye)?
Bitboards (64-bit masks) – LLD interview mein bolna kaafi.
:::
