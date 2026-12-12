# Logging Framework

<p class="lead">Easy · Patterns: Singleton, Chain of Responsibility, Strategy, Observer</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Ek logging library design karo (winston jaisi): log levels, multiple outputs (console, file, memory), format configurable, level filter.

## Step 1 – Requirements

**Functional (must have):**

- Levels: DEBUG < INFO < WARN < ERROR
- Min level set karo – usse neeche ignore
- Multiple sinks/appenders (console, file, in-memory)
- Formatter swappable (text / JSON)
- Context fields (requestId) add karna

**Out of scope (bol do):**

- Async file rotation
- Remote shipping (extension)

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Ek global logger ya kai? | Root logger + child loggers with context |
| Har sink ka apna level? | Haan |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Level` | enum with numeric order |
| `LogRecord` | level, message, time, context |
| `Formatter` | interface: format(record) |
| `Sink` | interface: write(line); has min level |
| `Logger` | level filter + fan-out to sinks; child() |

## Step 3 – Class diagram

```mermaid
classDiagram
  class Logger {
    -minLevel Level
    -sinks Sink[]
    -context Record
    +debug(msg string) void
    +info(msg string) void
    +warn(msg string) void
    +error(msg string) void
    +child(ctx Record) Logger
  }
  class Sink {
    <<interface>>
    +minLevel Level
    +write(r LogRecord) void
  }
  class Formatter {
    <<interface>>
    +format(r LogRecord) string
  }
  class ConsoleSink
  class MemorySink
  class TextFormatter
  class JsonFormatter
  Logger o-- Sink
  Sink <|.. ConsoleSink
  Sink <|.. MemorySink
  Sink --> Formatter
  Formatter <|.. TextFormatter
  Formatter <|.. JsonFormatter
```

## Step 4 & 5 – Code (TypeScript)

```ts
const LEVELS = { DEBUG: 10, INFO: 20, WARN: 30, ERROR: 40 } as const;
type Level = keyof typeof LEVELS;

interface LogRecord { level: Level; message: string; time: Date; context: Record<string, unknown>; }

interface Formatter { format(r: LogRecord): string; }

class TextFormatter implements Formatter {
  format(r: LogRecord) {
    const ctx = Object.entries(r.context).map(([k, v]) => `${k}=${v}`).join(" ");
    return `${r.time.toISOString().slice(11, 19)} [${r.level}] ${r.message}${ctx ? " " + ctx : ""}`;
  }
}
class JsonFormatter implements Formatter {
  format(r: LogRecord) { return JSON.stringify({ level: r.level, msg: r.message, ...r.context }); }
}

interface Sink { minLevel: Level; write(r: LogRecord): void; }

class ConsoleSink implements Sink {
  constructor(public minLevel: Level, private fmt: Formatter = new TextFormatter()) {}
  write(r: LogRecord) { console.log(this.fmt.format(r)); }
}
class MemorySink implements Sink {
  lines: string[] = [];
  constructor(public minLevel: Level, private fmt: Formatter = new JsonFormatter()) {}
  write(r: LogRecord) { this.lines.push(this.fmt.format(r)); }
}

class Logger {
  constructor(
    private sinks: Sink[],
    private minLevel: Level = "DEBUG",
    private context: Record<string, unknown> = {},
    private clock: () => Date = () => new Date(),
  ) {}

  child(extra: Record<string, unknown>) {
    return new Logger(this.sinks, this.minLevel, { ...this.context, ...extra }, this.clock);
  }

  private log(level: Level, message: string) {
    if (LEVELS[level] < LEVELS[this.minLevel]) return;               // global filter
    const rec: LogRecord = { level, message, time: this.clock(), context: this.context };
    for (const s of this.sinks) {
      if (LEVELS[level] >= LEVELS[s.minLevel]) {                       // per-sink filter
        try { s.write(rec); } catch { /* one broken sink must not break others */ }
      }
    }
  }

  debug(m: string) { this.log("DEBUG", m); }
  info(m: string) { this.log("INFO", m); }
  warn(m: string) { this.log("WARN", m); }
  error(m: string) { this.log("ERROR", m); }
}

// ---------------- demo ----------------
const memory = new MemorySink("WARN");
const root = new Logger([new ConsoleSink("INFO"), memory], "DEBUG", {}, () => new Date("2026-01-01T10:15:00Z"));

root.debug("cache warmup");                   // (nothing – console sink is INFO+)
root.info("server started");                  // 10:15:00 [INFO] server started
const reqLog = root.child({ requestId: "r-42" });
reqLog.warn("slow query");                    // 10:15:00 [WARN] slow query requestId=r-42
reqLog.error("payment failed");               // 10:15:00 [ERROR] payment failed requestId=r-42
console.log(memory.lines);
// [
//   '{"level":"WARN","msg":"slow query","requestId":"r-42"}',
//   '{"level":"ERROR","msg":"payment failed","requestId":"r-42"}'
// ]
```

## Code walkthrough

1. `LEVELS` numeric map – comparison simple (`>=`).
2. Logger sinks ko fan-out karta hai (Observer jaisa); har sink ka apna min level aur formatter.
3. Formatter Strategy – text vs JSON bina sink badle.
4. `child()` context jodta hai (requestId) – naya logger, same sinks.
5. Ek sink fail ho toh baaki chalte rahein (try/catch per sink).

## Patterns & principles used

| Where | What |
|---|---|
| Formatter | Strategy |
| Sinks fan-out | Observer / Composite |
| Level filtering | Chain of Responsibility style |
| Root logger | Usually one instance (Singleton via module/DI) |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| File sink with rotation | Naya `FileSink` implements Sink – logger unchanged (OCP) |
| Async batching to remote | `BufferedSink` decorator – collect N lines, flush |
| Redact passwords | `RedactingFormatter` decorator around another formatter |

## Follow-up questions

::: details Logger Singleton kyun?
Saari app ek config share kare. Par module export ya DI se ek instance pass karna better – tests mein MemorySink de sakte ho.
:::

::: details Logging slow kar deta hai?
Sync console/file writes block karte hain. Production loggers (pino) async buffer use karte hain.
:::
