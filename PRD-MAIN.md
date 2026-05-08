# Code Arena — Main Product Requirements Document
**Version:** 3.0 | **Theme:** Fantasy RPG Pixel Art Battle | **Duration:** 3 Hours

---

## 1. Product Vision

Code Arena is a 3-hour live coding tournament for 6 players split into 3 teams of 2. Each team plays as a single fantasy RPG character — split across two humans. The Mage holds knowledge. The Warrior holds execution. Neither can win alone.

The visual identity is inspired by **Cuphead** (hand-drawn animation, vibrant colors, dramatic boss battles) and **Codedex** (gamified coding, pixel art, progression). The UI is bright, animated, pixel-art styled — NOT dark. Think warm golds, forest greens, sky blues, with sprite animations and particle effects throughout.

---

## 2. Core Design Philosophy

> "Two players. One character. Incomplete alone. Unstoppable together."

- Every mechanic forces genuine interdependence between the two players
- The game tells a story across 3 acts: Discovery → Battle → Throne
- Visual feedback is constant — every action has animation, sound cue, and spectator visibility
- The admin controls everything; players only ever interact with what they're allowed to see

---

## 3. Player Roles

### The Mage 🧙
- Holds the **knowledge layer**: sees full problem context, rival intel, attack arsenal
- Cannot type code directly
- Solves analysis/mental puzzles
- Fires attacks at rival teams
- Calls timing for the team

### The Warrior ⚔️
- Holds the **execution layer**: full Monaco editor, keyboard, submit button
- Cannot see rival team progress
- Solves coding problems from Mage's description
- Manages incoming attack defense
- Executes the Mage's calls

### Dominant vs Support
At end of Round 1 Phase A, the higher scorer on each team becomes **Dominant**. Lower scorer becomes **Support**.
- Dominant: sees full problem, primary solver, has powerful attack arsenal
- Support: sees support puzzles that generate real hints for Dominant, has lighter attack arsenal
- Both deal damage to the boss. Both can attack rivals.

---

## 4. Token Economy

| Round | Earn Rate | Carry Forward |
|-------|-----------|---------------|
| Round 1 | 1 token per correct answer | 100% to Round 2 |
| Round 2 | 1 token per correct answer + boss damage bonus | 50% to Round 3 |
| Round 3 | Spend only (halved costs) | Burns to zero |

Finale Mode (last 10 min of Round 3): All attack costs = 1 token.

---

## 5. Round Overview

### Round 1 — "The Awakening" (60 minutes)
**Story:** Three characters wake in isolated chambers. No memory of who they are. The wilderness gives them trials to discover their identity.

**Phase A — Solo MCQ (30 min)**
- Each player answers independently on their own screen
- Question categories: Python logic, C/systems, HTML/CSS, SQL, IQ/patterns
- No interaction between teammates or other teams
- Score determines: who becomes Mage (logic-heavy scorer), who becomes Warrior (structure-heavy scorer), and who is Dominant (higher scorer)

**Phase B — Fractured Trials (30 min)**
- Characters now assigned. Both players work together.
- Every question is physically split:
  - Mage screen: rule/premise/cipher key
  - Warrior screen: data/options/ciphertext
- Neither can answer without the other — must communicate verbally
- Question types: pattern sequences, code traces, SQL schema puzzles, logic deductions, cryptography

**Phase B Question Types (diverse, not all coding):**
- Number/symbol pattern sequences (IQ)
- Direction/spatial puzzles
- Cipher decoding (Mage has key, Warrior has message)
- Code output tracing (Mage has function, Warrior has input)
- SQL result prediction (Mage has schema, Warrior has query)
- Logic deduction chains
- Visual described sequences

**End of Round 1:** Dramatic character reveal animation — class card flies in, lore text appears, character sprite animates. Both players see their combined class card. All teams revealed on spectator screen.

---

### Round 2 — "The Boss Raid" (60 minutes)
**Story:** Three characters emerge and face THE CORRUPTED COMPILER — an ancient digital beast. All teams must destroy it. But whoever lands the killing blow absorbs its power.

**Boss HP System:**
```
Logic HP:     ████████████░░░░  [Support damages this]
Execution HP: ████████░░░░░░░░  [Dominant damages this]
Combined: 20,000 total HP
Killing blow available: when BOTH bars below 50%
```

**Dominant Player — Main Problem Solving:**
- Full coding question in Monaco editor
- Each correct submission → Execution HP damage (scaled by difficulty + speed)
- Has powerful attack arsenal (see Attack Arsenal section)

**Support Player — Parallel Mini-Games:**
Support puzzles run alongside the main problem. Every correct puzzle → Logic HP damage AND generates a real hint on the Dominant's screen.

Support puzzle types (NOT all coding):
- **Array Reading:** Given an array, find index of largest element → hint: "Test case 1 largest is at index X"
- **Edge Case Spotter:** MCQ — which input breaks the naive approach? → hint: "Watch for duplicate maximums"
- **Complexity Check:** MCQ — what is the time complexity of this approach? → hint: "O(n²) will timeout, aim for O(n)"
- **Pattern Cipher:** Decode a symbol sequence using a rule → hint: "The encoding uses base-3 positional values"
- **Memory Map:** Given variable assignments, trace the final value → hint: "Variable x = 14 at the point of the bug"
- **Logic Gate Puzzle:** Given a truth table, determine the output for input X → hint: "Gate output for edge case is FALSE"
- **Visual Sudoku-style:** Fill in a 4×4 grid so each row/column/box contains 1-4 → hint: unlocks a constraint clue
- **Rapid Fire Trivia:** 5 quick CS facts in 60 seconds → each correct = partial hint fragment

**Boss Rage Phases (automated, server-triggered):**

| Phase | Trigger | Attack |
|-------|---------|--------|
| Phase 1 | HP < 75% | Random attack on team with highest damage dealt |
| Phase 2 | HP < 50% | Attacks TWO teams: highest Dominant + second highest Support |
| Phase 3 | HP < 25% | Attacks ALL 6 players simultaneously; token earn rate halved for 2 min |

**Killing Blow Reward:**
- Mage lands it (Logic HP → 0): **ARCANE SUPREMACY** — auto-answers 3 analysis questions in Round 3
- Warrior lands it (Execution HP → 0): **BLADE OF EXECUTION** — one free auto-accepted code submission in Round 3

**Post-Boss Loot:** 30 bonus tokens distributed proportionally to damage dealt. Scores carry to Round 3.

---

### Round 3 — "The Colosseum" (60 minutes)
**Story:** The boss is dead. The realm is free. One team claims the throne.

**Structure:** Pure PvP. Three throne challenges visible to all teams simultaneously. First team to correctly complete all three wins.

**Challenge 1 — "The Architect's Dilemma" (150 pts)**
- Mage sees: full system design problem, 4 design decision dropdowns (database, algorithm, data structure, error handling)
- Warrior sees: 4 code stubs with blanks corresponding to each design decision
- Mage makes choices → tells Warrior → Warrior fills corresponding stubs
- Both must submit correctly

**Challenge 2 — "The Legacy Ghost" (150 pts)**
- Mage sees: terrible 40-line undocumented Python function, variable names x/y/z/aa/bb
- Warrior sees: blank editor + "Implement what your partner describes"
- Mage traces and describes in plain English. Warrior writes clean implementation.
- Warrior's submission validated against test cases (not against original)

**Challenge 3 — "The Override Protocol" (200 pts)**
- 3-step chained puzzle, each step split between players
- Step 1: Mage gets math rule, Warrior gets numbers → Answer X
- Step 2: Mage gets encoding system, Warrior gets value → Answer Y
- Step 3: Mage gets cipher direction, Warrior gets string → Final override key
- Steps can be done in any order

**Finale Mode (minute 50):** All attacks cost 1 token. Both relics expire and auto-activate if unused. Total chaos.

**Winner:** First team to submit all three correct answers. Crown animation on spectator screen.

---

## 6. Attack Arsenal

### Dominant Attacks (expensive, powerful)
| Attack | Cost | Effect |
|--------|------|--------|
| MEMORY WIPE | 5 tokens | Clears rival Dominant's editor completely. No undo. |
| LOGICAL FALLACY | 4 tokens | Injects a false hint into rival Dominant's hint panel — looks real |
| EXECUTION HALT | 5 tokens | Rival Dominant's submit button disabled for 45 seconds |
| MIRROR LOGIC | 6 tokens | Rival Dominant's problem statement partially garbled for 60s |
| CURSED KEYMAP | 4 tokens | Rival Dominant's keyboard rows shifted — wrong chars for 60s |

### Support Attacks (cheaper, targeted)
| Attack | Cost | Effect |
|--------|------|--------|
| PUZZLE LOCK | 2 tokens | Locks rival Support's current puzzle for 30 seconds |
| HINT POISON | 3 tokens | Next hint rival Support generates is corrupted |
| PUZZLE SWAP | 2 tokens | Replaces rival Support's puzzle with a harder one |
| CURSED KEYMAP (lite) | 3 tokens | Rival Support's keyboard shifted for 45 seconds |

### Combo Attacks (both players initiate within 10-second window)
| Combo | Cost | Effect |
|-------|------|--------|
| TOTAL BLACKOUT | 7 tokens | Dominant fires EXECUTION HALT + Support fires PUZZLE LOCK simultaneously |
| GHOST INTEL | 5 tokens | Dominant fires LOGICAL FALLACY + Support fires HINT POISON simultaneously |
| SIEGE BREAK | 6 tokens | Clears rival Dominant's editor AND locks rival Support's puzzles |
| ECLIPSE PROTOCOL | 8 tokens | Blinds rival Mage (MIRROR LOGIC) AND freezes rival Warrior (EXECUTION HALT) for 45s |

### Boss Rage Attacks (automated)
| Attack | Target | Effect |
|--------|--------|--------|
| EXECUTION HALT | Highest-damage Warrior | Submit button disabled 30s |
| BLIND ORACLE | Highest-damage Mage | Question text hidden 45s |
| CURSED KEYMAP | Second-highest Support | Keyboard shifted 30s |
| TOTAL CORRUPTION | All players (Phase 3) | Every editor gets phantom lines; token earn rate halved 2 min |

### Counter-Play
| Defense | How | Effect |
|---------|-----|--------|
| QUICK PARRY | Solve any question within 30s of being attacked | Removes attack effect early |
| SHIELD | 4 tokens (active) | Blocks next incoming blockable attack |
| DEBUG MODE | 3 tokens | Instantly clears CURSED KEYMAP or PHANTOM LINES |

---

## 7. Scoring System

| Action | Points |
|--------|--------|
| MCQ correct (Phase A) | 10 pts |
| Fractured Trial correct (Phase B) | 15 pts per question |
| Boss damage (per correct submission) | Scaled by difficulty × speed multiplier |
| Challenge 1 complete | 150 pts |
| Challenge 2 complete | 150 pts |
| Challenge 3 complete | 200 pts |
| Killing blow bonus | 50 pts |
| Boss loot (proportional) | Up to 30 tokens |

Speed multiplier: answer in <10s = 2×, <30s = 1.5×, <60s = 1×, >60s = 0.8×

---

## 8. Visual Design System

### Aesthetic: Pixel Art + Cuphead Animation
- **Color Palette:** Warm gold (#FFD700), forest green (#228B22), sky blue (#87CEEB), cream (#FFF8DC), crimson (#DC143C)
- **NOT dark theme** — bright, vibrant, animated
- Pixel art sprites for characters, boss, attacks
- Smooth CSS animations for transitions, attacks, reveals
- Particle effects for token collection, correct answers, boss damage
- Screen shake on powerful attacks
- Animated backgrounds: floating clouds, castle battlements, arena floor tiles

### Key Animations
- Character reveal: card flips, sprite bounces in, lore text types out
- Correct answer: gold burst, "+15 pts" floats up, Soul Meter fills with glowing liquid
- Attack fired: projectile sprite flies across screen toward target
- Boss HP drops: boss sprite shakes, rage phase triggers flash animation
- Killing blow: massive explosion sprite, "KILLING BLOW!" text with lightning
- Round transition: story cutscene panel slides in (comic panel style)

### Typography
- Headers: pixel font (Press Start 2P or similar)
- Body: clean sans-serif (Inter) for readability
- Game events: pixel font
- Code editor: monospace (JetBrains Mono)

---

## 9. Spectator Screen

Permanently displayed on the main projector/screen for the audience.

**Always visible:**
- All 3 team names, scores, ranks
- Live attack feed: "[02:14] ⚔️ Team Alpha's Warrior used WAR CRY on Team Beta"
- Boss HP bars (Round 2)
- Round timer
- Token counts per team

**Special moments:**
- Attack animations play on spectator screen
- "KILLING BLOW!" full-screen flash
- Rank changes trigger animated leaderboard shuffle
- Crowd Vote panel (Round 3)

---

## 10. Non-Functional Requirements

- **Latency:** All game state updates < 100ms via Socket.IO
- **Reliability:** State persisted to DB every 30 seconds; rejoin handled gracefully
- **Responsive:** Works on laptop screens (1280px+) and tablet (768px+)
- **Accessibility:** All interactive elements keyboard-navigable
- **Admin stability:** Admin panel isolated from player disruption attacks
- **Cheating prevention:** All attack validation server-side; clients never trusted for scores
