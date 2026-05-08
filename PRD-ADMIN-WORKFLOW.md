# Code Arena — Admin & Workflow PRD
**Full admin control system from tournament creation to ceremony**

---

## 1. Admin Identity & Access

### Login
- URL: `/admin/login`
- Credentials: username + password set via environment variable
- Returns JWT valid for 4 hours
- JWT stored in httpOnly cookie
- All admin routes and socket room require valid JWT

### Admin Capabilities (Complete List)
| Category | Capabilities |
|----------|-------------|
| Tournament | Create, configure, start, pause, end |
| Teams | Create, edit, delete, regenerate codes, view players |
| Players | View, remove, force disconnect |
| Questions | Create, edit, delete, bulk import/export, reorder |
| Game Flow | Start/end each phase, advance rounds |
| Attacks | Fire any attack on any team, host nuke all |
| Tokens | Manually adjust any team's token count |
| Scores | Manually adjust any team's score |
| Boss | Manually trigger rage phases, set boss HP |
| Timer | Pause, resume, add/subtract time |
| Spectator | Control what spectator screen shows |
| Analytics | View real-time and post-game analytics |

---

## 2. Admin Dashboard Layout

### Left Sidebar Navigation
```
CODE ARENA ADMIN
━━━━━━━━━━━━━━━
📊 Dashboard
👥 Teams & Players
❓ Questions
🎮 Game Control
⚔️  Manual Attacks
📈 Analytics
⚙️  Settings
━━━━━━━━━━━━━━━
[EMERGENCY STOP]
```

### Dashboard Tab (default view)
Shows at a glance:
- Tournament status badge (color-coded)
- Connected players count (X/6)
- Current round and phase
- Round timer (large)
- Quick action buttons for next step
- Live attack feed
- Team score/token summary

---

## 3. Pre-Tournament Setup

### Step 1: Create Tournament
Admin navigates to Dashboard → "New Tournament"

**Form fields:**
- Tournament name (e.g., "Code Arena — CS Dept Finals 2025")
- Date/time (for records)
- [CREATE TOURNAMENT] button

**What happens:** Tournament row created in DB with status `setup`. Tournament ID generated. Admin sees setup checklist.

---

### Step 2: Create Teams

**Admin → Teams & Players → [+ New Team]**

**Create Team form:**
```
Team Name:   [___________________]
Color Theme: [🔴 Red | 🔵 Blue | 🟢 Green]
[CREATE TEAM]
```

**After creation, team card shows:**
```
┌─────────────────────────────────────┐
│  Team Alpha        [EDIT] [DELETE]  │
│  Join Code: XK7M-P2QR               │
│  [REGENERATE CODE]                  │
│                                     │
│  Players:                           │
│  ● Slot 1: [Empty — waiting]        │
│  ● Slot 2: [Empty — waiting]        │
│                                     │
│  Status: 🔴 No players connected    │
└─────────────────────────────────────┘
```

Admin creates exactly 3 teams. The UI prevents creating a 4th team.

**Team codes** are given to players on paper/slide so they can join.

---

### Step 3: Create Questions

**Admin → Questions → question bank management**

**Tabs:**
- Round 1 Phase A (MCQ pool)
- Round 1 Phase B (Fractured Trials)
- Round 2 Dominant (Coding questions)
- Round 2 Support (Mini-game puzzles)
- Round 3 Challenges (3 challenges)

#### Create MCQ Question (Phase A)
```
Category:    [Python ▼]
Difficulty:  [★ ★ ☆ Medium]
Question:    [___________________________]
Option A:    [___________________________]
Option B:    [___________________________]
Option C:    [___________________________]
Option D:    [___________________________]
Correct:     [A ▼]
Base Points: [10]
[SAVE QUESTION]
```

#### Create Fractured Trial (Phase B)
```
Category:    [Cipher ▼]
Mage Fragment (Rule/Key):
[_________________________________]
[_________________________________]

Warrior Fragment (Data/Message):
[_________________________________]
[_________________________________]

Correct Answer: [___________________]
[SAVE TRIAL]
```

#### Create Coding Question (R2 Dominant)
```
Title:       [___________________________]
Difficulty:  [Hard ▼]
Prompt:      [___________________________]
             [___________________________]
Starter Code:
[_________________________________]
[_________________________________]

Test Cases:  [+ Add Test Case]
  Input: [___] Expected Output: [___]
  Input: [___] Expected Output: [___]

[SAVE QUESTION]
```

#### Create Support Puzzle (R2 Support)
```
Puzzle Type:   [Edge Case Spotter ▼]
Linked to Main Question: [Q #4: second largest ▼]

Puzzle Prompt: [___________________________]
Option A:  [___]  Option B:  [___]
Option C:  [___]  Option D:  [___]
Correct:   [B ▼]

Hint Generated on Correct:
[⚠️ Watch for duplicate maximum values]

[SAVE PUZZLE]
```

#### Create Round 3 Challenge
```
Challenge Number: [2 ▼]
Title: [The Legacy Ghost]
Points: [150]

Mage sees (full prompt):
[_________________________________]
[Code: paste the 40-line function here]
[_________________________________]

Warrior sees (instruction only):
[_________________________________]

Test Cases for Warrior's submission:
  Input: [___] Expected: [___]
[SAVE CHALLENGE]
```

**Bulk Import:** Admin can paste JSON array of questions and import all at once.

**Minimum question requirements (enforced by UI):**
- Phase A: minimum 20 MCQ questions
- Phase B: minimum 15 fractured trials
- R2 Dominant: minimum 10 coding questions
- R2 Support: minimum 30 support puzzles (3 per main question)
- R3: exactly 3 challenges

---

### Step 4: Pre-Flight Check

Before starting the game, admin sees a checklist:

```
✅ Tournament created
✅ 3 teams created
⏳ Players connected (4/6)
✅ Phase A questions: 22 questions
✅ Phase B trials: 16 trials
✅ R2 questions: 12 main + 36 support
✅ R3 challenges: 3 challenges

[START GAME WHEN READY]  ← disabled until all 6 players connected
```

---

## 4. Game Flow — Admin Step by Step

### T-0: All Players Connected
Admin sees all 6 slots filled:

```
Team Alpha: ✅ Arjun (connected) | ✅ Priya (connected)
Team Beta:  ✅ Rahul (connected) | ✅ Kavya (connected)
Team Gamma: ✅ Dev (connected)   | ✅ Sneha (connected)
```

All players see the lobby waiting screen with campfire animation.

---

### T+1 min: Start Round 1 Phase A

**Admin clicks [START PHASE A]**

**What server does:**
1. Updates tournament status → `r1a_active`
2. Builds shuffled question queue per player (all 6 get different shuffle order)
3. Starts 30-minute countdown timer
4. Emits `round:start` to all player sockets and spectator

**What players see:**
- Lobby transitions with dramatic animation: "THE AWAKENING BEGINS"
- Stone chamber background fades in
- First MCQ question appears

**Admin sees:**
- Live score updates per player
- Questions answered count per player
- Timer ticking down
- [END PHASE A EARLY] button (for emergencies)
- [ADD 5 MINUTES] button

**Admin controls during Phase A:**
```
PHASE A CONTROLS
━━━━━━━━━━━━━━━━
⏱ Timer: 28:41
[⏸ PAUSE TIMER]  [+5 MIN]  [END PHASE A NOW]

PLAYER PROGRESS:
Arjun  (Alpha): Q7/20  Score: 80
Priya  (Alpha): Q5/20  Score: 50
Rahul  (Beta):  Q9/20  Score: 90
...
```

---

### T+31 min: End Phase A / Assign Characters

**Timer expires OR admin clicks [END PHASE A]**

**What server does:**
1. Locks all question submissions
2. Calculates Phase A scores per player
3. Runs character assignment algorithm:
   - Higher scorer on each team → Dominant
   - Logic-heavy scorer → Mage class
   - Structure-heavy scorer → Warrior class
4. Updates player records with characterClass + isDominant
5. Updates tournament status → `r1b_active`
6. Emits `character:assigned` to each player socket

**Admin sees character assignment results:**
```
CHARACTER ASSIGNMENT RESULTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Team Alpha:
  Arjun  — 🧙 MAGE (Dominant)  — Score: 80
  Priya  — ⚔️ WARRIOR (Support) — Score: 50

Team Beta:
  Rahul  — ⚔️ WARRIOR (Dominant) — Score: 90
  Kavya  — 🧙 MAGE (Support)     — Score: 70

Team Gamma:
  Dev    — 🧙 MAGE (Support)     — Score: 60
  Sneha  — ⚔️ WARRIOR (Dominant) — Score: 75

[CONFIRM AND START CHARACTER REVEALS]
```

Admin can manually override any assignment before confirming.

**Players see:**
- Character reveal cinematic (10-second animation)
- Class card, sprite, lore text, token count

---

### T+35 min: Start Round 1 Phase B

**Admin clicks [START PHASE B]** (after reveal animations complete)

**What server does:**
1. Builds fractured trial queues per team
2. Starts 25-minute countdown
3. Emits `phase:b_start` to all sockets
4. Each team's Mage gets first rule fragment
5. Each team's Warrior gets first data fragment

**Admin sees:**
```
PHASE B — FRACTURED TRIALS
━━━━━━━━━━━━━━━━━━━━━━━━━━
⏱ Timer: 24:15

Team Alpha: Trial 3/15  Score: +45
Team Beta:  Trial 5/15  Score: +75
Team Gamma: Trial 4/15  Score: +60
```

---

### T+60 min: End Round 1 / Start Round 2

**Admin clicks [END ROUND 1] → [START ROUND 2]**

**What server does:**
1. Locks Phase B
2. Calculates final R1 scores
3. Carries 100% of tokens to R2
4. Initializes boss: Logic HP 10,000 / Exec HP 10,000
5. Builds R2 question queues (dominant coding questions)
6. Builds R2 support puzzle queues
7. Updates tournament status → `r2_active`
8. Starts 60-minute countdown
9. Emits `round:start` { round: 2 }

**Players see:**
- Round transition panel slides in (comic book style)
- Story text: "The chambers shatter. The Corrupted Compiler awakens."
- Boss HP bars animate in on all screens
- Dominant player sees first coding question
- Support player sees first support puzzle

**Spectator screen shows:**
- Boss appears with entry animation
- All 3 team panels with scores/tokens
- Boss HP bars at 100%
- "THE BOSS RAID BEGINS"

**Admin Round 2 controls:**
```
ROUND 2 — BOSS RAID
━━━━━━━━━━━━━━━━━━━
⏱ Timer: 58:02

BOSS STATUS:
Logic HP:  10,000 / 10,000  [████████████]
Exec HP:   10,000 / 10,000  [████████████]
Rage Phase: 0 (CALM)

[TRIGGER RAGE PHASE 1]  [TRIGGER RAGE PHASE 2]  [TRIGGER RAGE PHASE 3]
[KILL BOSS NOW]

TEAM DAMAGE:
Alpha: 1,240 logic + 1,800 exec  = 3,040 total
Beta:  980 logic  + 2,100 exec  = 3,080 total
Gamma: 660 logic  + 1,200 exec  = 1,860 total

MANUAL ATTACKS:
Target: [Team Alpha ▼]  Attack: [MEMORY WIPE ▼]
[FIRE ATTACK]           [NUKE ALL TEAMS 💥]

TOKEN ADJUSTMENT:
Team: [Beta ▼]  Delta: [+10]  [APPLY]
```

---

### T+120 min: End Round 2 / Start Round 3

**Admin clicks [END ROUND 2] → [START ROUND 3]**

**What server does:**
1. Locks R2 submissions
2. If boss not dead, distributes remaining loot proportionally
3. Carries 50% of each team's tokens to R3
4. Initializes R3 challenges (all 3 visible to all teams)
5. Applies R2 damage rankings → starting buffs:
   - Highest damage: SHIELD pre-activated
   - 2nd highest: +5 bonus tokens
   - Lowest: one-time DOUBLE DOWN ready
6. Updates status → `r3_active`
7. Starts 60-minute countdown
8. Emits `round:start` { round: 3 }

**Players see:**
- Colosseum transition: arena rises from ground (animation)
- "THE FINAL COLOSSEUM"
- All 3 challenges unlocked and visible
- Dominant/Support split screens active
- Starting buff revealed

**Admin Round 3 controls:**
```
ROUND 3 — THE COLOSSEUM
━━━━━━━━━━━━━━━━━━━━━━━
⏱ Timer: 52:30

CHALLENGE PROGRESS:
        Ch1      Ch2      Ch3
Alpha:  ✅      🔄 ●●    🔒
Beta:   🔄 ●    🔒       🔒
Gamma:  ✅      🔄 ●●●   🔒

RELICS:
Alpha: [None]
Beta:  ARCANE SUPREMACY [unused]  [FORCE ACTIVATE]
Gamma: BLADE OF EXECUTION [used]

[TRIGGER FINALE MODE 🔥]  ← enables when timer < 10 min

CROWD VOTE:
[OPEN CROWD VOTE]  ← one-use per round 3
Voting for: [Random blessing ▼]

SPECTATOR CONTROL:
[SHOW SCORES]  [HIDE SCORES]  [FULLSCREEN CHALLENGE PROGRESS]
```

---

### T+170 min: Finale Mode

**Admin clicks [TRIGGER FINALE MODE]** (enabled when < 10 min remain)

**What server does:**
1. All attack costs → 1 token
2. Any unused relics auto-activate
3. Emits `game:finale_mode` to all sockets
4. Spectator screen enters finale animation (lights flash, special overlay)

**Players see:** "FINALE MODE — ALL ATTACKS: 1 TOKEN" banner, screen border pulses gold.

---

### T+180 min: End Game

**Either:** First team completes all 3 challenges → automatic game end
**Or:** Timer expires → admin clicks [END GAME]

**What server does:**
1. Calculates final scores
2. Determines winner
3. Emits `game:winner` { teamId, teamName, finalScores }
4. Updates tournament status → `finished`

**Players and spectator see:**
- Crown animation flies to winning team's panel
- Full-screen celebration: confetti, champion text
- Final leaderboard with all scores
- "Most Devastating Attack" award
- "Highest Boss Damage" award

---

## 5. Emergency Controls

| Situation | Admin Action |
|-----------|-------------|
| Player disconnects mid-game | Server holds their state; player can rejoin with same team code. Admin sees red status indicator. |
| Question appears broken | Admin → Questions → edit on-the-fly. Change takes effect next question delivery. |
| Timer bug | Admin → [PAUSE TIMER], fix issue, [RESUME TIMER] |
| Score dispute | Admin → Score Adjust → enter delta manually |
| One team too far behind | Admin → Token Adjust → give struggling team bonus tokens |
| Game needs to pause | Admin → [PAUSE ALL] → freezes all timers, locks submissions |
| Boss HP miscalculated | Admin → Boss HP → manual override field |
| Player cheating | Admin → Players → [DISQUALIFY] → removes from game |

---

## 6. Post-Game Analytics

Admin → Analytics tab after game ends:

```
GAME SUMMARY — Code Arena Finals 2025
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

FINAL STANDINGS:
🥇 Team Beta   — 5,840 pts
🥈 Team Alpha  — 5,210 pts
🥉 Team Gamma  — 3,890 pts

AWARDS:
💥 Most Devastating Attack:  Rahul (Beta Warrior) — MEMORY WIPE at T+1:45:22
🐉 Boss Slayer:              Kavya (Beta Mage) — Killing Blow at T+1:38:14
🎯 Puzzle Master:            Priya (Alpha Warrior) — 18/20 support puzzles correct
⚡ Speed Demon:              Dev (Gamma Mage) — avg 12s per question

ROUND BREAKDOWN:
         R1A Score  R1B Score  R2 Damage  R3 Score
Alpha:   130        180        8,800      4,900
Beta:    160        195        10,280     5,480
Gamma:   135        120        5,400      3,770

ATTACK LOG:
[Full table: timestamp, attacker, attack type, target, blocked?, effect duration]

QUESTION ANALYTICS:
Most missed question: Q#14 (only 1/3 teams correct)
Fastest correct: Q#3 avg 8.2s
Hardest R2 question: Q#8 (avg 4.2 attempts)

[EXPORT CSV]  [EXPORT JSON]  [PRINT REPORT]
```

---

## 7. Question Bank Best Practices

### Phase A MCQ — Recommended Distribution
| Category | Count | Notes |
|----------|-------|-------|
| Python | 5 | Output tracing, comprehensions, recursion |
| C | 3 | Pointers, memory, bitwise ops |
| HTML/CSS | 3 | Selectors, box model, flexbox |
| SQL | 3 | JOINs, aggregates, subqueries |
| IQ / Logic | 4 | Sequences, syllogisms, deduction |
| Spatial | 2 | Direction puzzles, grid reasoning |
**Total: 20 minimum**

### Phase B Fractured Trials — Recommended Types
| Type | Count | Example split |
|------|-------|---------------|
| Cipher | 3 | Mage: key, Warrior: ciphertext |
| Pattern sequence | 3 | Mage: rule, Warrior: sequence end |
| Code trace | 3 | Mage: function def, Warrior: input |
| SQL result | 3 | Mage: schema, Warrior: query |
| Logic chain | 3 | Mage: premises, Warrior: conclusions |
**Total: 15 minimum**

### Round 2 Support Puzzles — Type Variety Required
Each main coding question should have 3 associated support puzzles of DIFFERENT types. Admin is warned if same type used 3+ times consecutively.

---

## 8. Admin Quick Reference Card

Print this and keep it at the host laptop during the event:

```
┌────────────────────────────────────────────────────────┐
│         CODE ARENA — HOST ACTION TIMELINE              │
├────────────────────────────────────────────────────────┤
│  T+0:00  Give team codes to players                   │
│  T+0:05  All connected? → [START PHASE A]             │
│  T+0:30  Phase A ends (auto or manual)                │
│  T+0:32  Review character assignments → [CONFIRM]     │
│  T+0:35  Reveal animations done → [START PHASE B]     │
│  T+1:00  Phase B ends → [START ROUND 2]               │
│  T+1:00  Boss raid begins (auto boss rage phases)     │
│  T+1:45  Boss typically dies ~here                    │
│  T+2:00  Round 2 ends → [START ROUND 3]               │
│  T+2:00  Colosseum begins, challenges visible         │
│  T+2:50  [TRIGGER FINALE MODE] (10 min left)          │
│  T+3:00  Game ends (winner or timer) → [END GAME]     │
├────────────────────────────────────────────────────────┤
│  EMERGENCY:                                            │
│  Player drops: state preserved, tell them to rejoin   │
│  Bad question: edit live in Questions tab             │
│  Score wrong: Score Adjust → +/- delta               │
│  Need drama: [NUKE ALL TEAMS] for chaos moment        │
└────────────────────────────────────────────────────────┘
```
