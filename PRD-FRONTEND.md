# Code Arena — Frontend PRD
**Stack:** React 18 + TypeScript + Vite | TailwindCSS | Framer Motion | Socket.IO Client | Zustand | Monaco Editor

---

## 1. Design System

### Color Tokens
```css
:root {
  /* Primary Palette - Warm, Bright, NOT Dark */
  --gold:        #FFD700;
  --gold-light:  #FFF3B0;
  --gold-dark:   #C8A400;
  --green:       #228B22;
  --green-light: #90EE90;
  --sky:         #87CEEB;
  --sky-dark:    #4A90D9;
  --cream:       #FFF8DC;
  --crimson:     #DC143C;
  --crimson-dark:#8B0000;
  --purple:      #6A0DAD;
  --purple-light:#C39BD3;

  /* UI Surfaces */
  --surface-1:   #FFFDF0;   /* page background - warm white */
  --surface-2:   #FFF3C4;   /* card background */
  --surface-3:   #FFE680;   /* elevated panel */
  --border:      #C8A400;   /* pixel border color */

  /* Pixel art border widths */
  --pixel-border: 3px solid var(--border);
  --pixel-shadow: 4px 4px 0px var(--gold-dark);
}
```

### Typography
```css
@import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;700&display=swap');

.font-pixel   { font-family: 'Press Start 2P', monospace; }
.font-body    { font-family: 'Inter', sans-serif; }
.font-code    { font-family: 'JetBrains Mono', monospace; }
```

### Pixel Art Component Pattern
All cards, buttons, and panels use a "pixel border" aesthetic:
```css
.pixel-card {
  border: var(--pixel-border);
  box-shadow: var(--pixel-shadow);
  background: var(--surface-2);
  border-radius: 0; /* pixel art = sharp corners */
  image-rendering: pixelated;
}

.pixel-btn {
  font-family: 'Press Start 2P';
  font-size: 10px;
  padding: 12px 20px;
  border: 3px solid var(--gold-dark);
  box-shadow: 4px 4px 0 var(--gold-dark);
  background: var(--gold);
  color: #000;
  cursor: pointer;
  transition: transform 0.1s, box-shadow 0.1s;
}
.pixel-btn:active {
  transform: translate(4px, 4px);
  box-shadow: 0 0 0 var(--gold-dark);
}
```

---

## 2. Route Structure

```
/                          → Landing/Join page
/admin                     → Admin dashboard
/admin/login               → Admin auth
/game/lobby/:teamId        → Waiting lobby for team
/game/r1a/:teamId/:player  → Round 1 Phase A (individual MCQ)
/game/r1b/:teamId          → Round 1 Phase B (fractured trials)
/game/reveal/:teamId       → Character reveal screen
/game/r2/:teamId/:role     → Round 2 (Dominant or Support view)
/game/r3/:teamId/:role     → Round 3 (Dominant or Support view)
/spectator                 → Spectator screen (full projector view)
/game/end                  → Final ceremony / leaderboard
```

---

## 3. Page Designs

### 3.1 Landing / Join Page (`/`)

**Visual:** Full-screen animated background. Castle/battleground pixel art scene. Clouds drift slowly. A sword stuck in the ground pulses with golden light.

**Layout:**
```
┌─────────────────────────────────────────┐
│  [Animated castle pixel art background] │
│                                         │
│     ⚔️  CODE ARENA  ⚔️                  │
│   [pixel font, gold, animated shimmer]  │
│                                         │
│   "The Legend Begins"                   │
│   [subtitle in smaller pixel font]      │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  Enter your Team Code:            │  │
│  │  [________________] [JOIN BATTLE] │  │
│  └───────────────────────────────────┘  │
│                                         │
│  [floating particle effects - gold]     │
└─────────────────────────────────────────┘
```

**Animations:**
- Background: CSS parallax clouds scroll right
- Title: pixel-by-pixel reveal on load (typewriter in pixel font)
- Sword: glow pulse animation
- Particles: gold sparks float upward continuously

---

### 3.2 Waiting Lobby (`/game/lobby/:teamId`)

**Visual:** Two character silhouettes side by side, question marks over their heads. Campfire animation between them.

**Layout:**
```
┌─────────────────────────────────────────┐
│  TEAM: [TEAM NAME]          ⏱ Waiting  │
│                                         │
│   [?Sprite]  🔥  [?Sprite]             │
│   Player 1       Player 2              │
│   [CONNECTED]    [WAITING...]           │
│                                         │
│  "Preparing your chamber..."            │
│  ████████░░░░░░░░░░  [progress bar]    │
│                                         │
│  Other teams:                           │
│  🟢 Team Alpha — Ready                  │
│  🟡 Team Beta  — 1/2 connected          │
│  🔴 Team Gamma — Waiting                │
└─────────────────────────────────────────┘
```

---

### 3.3 Round 1 Phase A — Solo MCQ (`/game/r1a/`)

**Visual:** Stone chamber aesthetic, torches on sides, player's name on a crest at top.

**Layout:**
```
┌────────────────────────────────────────────┐
│  ROUND 1 · THE AWAKENING · PHASE A         │
│  [Player Name]              ⏱ 29:45       │
│  Score: 0     Tokens: 0                    │
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │  Question 3 of 20                    │  │
│  │                                      │  │
│  │  [Category badge: 🐍 PYTHON]        │  │
│  │                                      │  │
│  │  What does this code output?         │  │
│  │  def f(x): return x * (x-1)         │  │
│  │  print(f(f(3)))                      │  │
│  │                                      │  │
│  │  A) 6    B) 12    C) 0    D) 24      │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  [A]  [B]  [C]  [D]  ← pixel art buttons  │
│                                            │
│  Soul Meter: ████░░░░░░░░  2 / 10          │
└────────────────────────────────────────────┘
```

**Animations:**
- Correct: gold burst, "+10 pts" floats up, torch flickers brighter
- Wrong: screen shakes slightly, red flash on question box
- Timer < 10s: timer turns red, pulses
- Category badge has animated icon (snake for Python, gear for C, etc.)

**MCQ Question Categories & Icons:**
- 🐍 Python
- ⚙️ C / Systems
- 🏛️ HTML/CSS
- 🔮 SQL
- 🧠 IQ / Logic
- 🗺️ Spatial
- 🔐 Cryptography

---

### 3.4 Round 1 Phase B — Fractured Trials (`/game/r1b/`)

**Two completely different screens for same team:**

**Mage Screen (holds the rule):**
```
┌────────────────────────────────────────────┐
│  🧙 MAGE VIEW · TRIAL 4                    │
│  YOUR PARTNER NEEDS YOUR GUIDANCE           │
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │  [RULE FRAGMENT]                     │  │
│  │                                      │  │
│  │  The cipher shifts each letter by    │  │
│  │  its position index (0-based).       │  │
│  │  A=0, B=1... Z=25. Wrap at 26.       │  │
│  │                                      │  │
│  │  Rule: char → (char + index) % 26    │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  Your partner is decoding a message.       │
│  Tell them: the rule shifts by POSITION.   │
│                                            │
│  [You cannot type the answer. Guide them.] │
└────────────────────────────────────────────┘
```

**Warrior Screen (holds the data):**
```
┌────────────────────────────────────────────┐
│  ⚔️ WARRIOR VIEW · TRIAL 4                 │
│  YOUR PARTNER HAS THE KEY                  │
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │  [DATA FRAGMENT]                     │  │
│  │                                      │  │
│  │  Encoded message:                    │  │
│  │  A C F J O U                         │  │
│  │                                      │  │
│  │  Decode it using your partner's rule │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  Answer: [_________________________]       │
│          [SUBMIT ANSWER]                   │
│                                            │
│  Ask your partner for the rule!            │
└────────────────────────────────────────────┘
```

---

### 3.5 Character Reveal Screen (`/game/reveal/`)

**Full screen cinematic — no UI chrome, pure animation.**

**Sequence (10 seconds):**
1. Black screen, dramatic pixel art lightning
2. "THE WILDERNESS HAS SPOKEN" — pixel text, letter by letter
3. Character card flips in from sky
4. Sprite animation: character lands, strikes pose
5. Lore text types out: "You mastered the arcane arts of Python. The Mage awakens."
6. Role text: "🧙 [Player Name] — THE MAGE"
7. Then teammate's card slides in from side
8. Combined card shows: "TEAM [NAME] — MAGE + WARRIOR READY"
9. Token count reveals: "You enter the raid with X Soul Fragments"
10. "ROUND 2 BEGINS IN 10..." countdown

**Visual:** Pixel art character sprites, animated. Background changes to match class — Mage gets purple starfield, Warrior gets golden battleground.

---

### 3.6 Round 2 — Dominant View (`/game/r2/:teamId/dominant`)

**Three-panel layout:**

```
┌──────────────────────────────────────────────────────┐
│  ROUND 2 · THE BOSS RAID              ⏱ 45:12       │
│  Team: [Name]  Score: 2,840  Tokens: 12  Rank: 2nd  │
├──────────────┬───────────────────────┬───────────────┤
│  LEFT PANEL  │    CENTER — EDITOR    │  RIGHT PANEL  │
│              │                       │               │
│  BOSS HP     │  [Monaco Editor]      │  ATTACKS      │
│  ━━━━━━━━━━  │                       │               │
│  Logic:      │  def find_second(arr):│  [MEMORY WIPE]│
│  ████░░ 60%  │    # your code here   │  Cost: 5 🪙   │
│              │                       │  Target: ▼    │
│  Execution:  │                       │               │
│  ██████ 80%  │                       │  [EXEC HALT]  │
│              │                       │  Cost: 5 🪙   │
│  ─────────── │                       │               │
│  RIVAL INTEL │                       │  [COMBO]      │
│              │  [SUBMIT ANSWER]      │  ⚡ Initiate  │
│  Alpha: Q#4  │                       │               │
│  Tokens: 8   │  ─────────────────    │  HINTS FROM   │
│              │  HINTS:               │  YOUR SUPPORT │
│  Beta: Q#6   │  ⚠️ Watch duplicates  │               │
│  Tokens: 14  │  ⚡ Aim for O(n)      │  [2 hints]    │
│              │                       │               │
│  [SHIELD 4🪙]│  Test Cases: 3/5 ✅   │  Tokens: 12   │
└──────────────┴───────────────────────┴───────────────┘
```

**Attack Animations:**
- When firing: projectile pixel sprite flies from your panel to target
- When receiving: screen border flashes red, attack name appears in red
- CURSED KEYMAP: keyboard display shows shifted layout in corner
- MEMORY WIPE: editor content drops away like falling blocks (Tetris-style)
- EXECUTION HALT: submit button gets a padlock sprite overlaid

---

### 3.7 Round 2 — Support View (`/game/r2/:teamId/support`)

```
┌──────────────────────────────────────────────────────┐
│  ROUND 2 · THE BOSS RAID · SUPPORT     ⏱ 45:12      │
│  [Support Name] — [Role]   Tokens: 8                 │
├──────────────┬───────────────────────┬───────────────┤
│  BOSS HP     │  SUPPORT PUZZLE #3    │  YOUR ATTACKS │
│  Logic: ████ │  ─────────────────    │               │
│  Exec:  ████ │  🎯 EDGE CASE SPOTTER │  [PUZZLE LOCK]│
│              │                       │  Cost: 2 🪙   │
│  ─────────── │  Which input breaks   │               │
│  HINT STATUS │  a naive sort-based   │  [HINT POISON]│
│              │  approach?            │  Cost: 3 🪙   │
│  Hint 1: ✅  │                       │               │
│  "Watch dupl"│  A) [1, 2, 3]         │  [COMBO]      │
│  Hint 2: ⏳  │  B) [5, 5, 5] ◀      │  ⚡ Initiate  │
│  Hint 3: 🔒  │  C) [1, 1, 2]         │               │
│              │  D) [3, 1, 2]         │  ─────────────│
│  ─────────── │                       │  Your Dominant│
│  LOGIC HP    │  [SUBMIT: B]          │  is on Q #4   │
│  DAMAGE: 1800│                       │  Progress: ●● │
│  Your contrib│  ─────────────────    │               │
│              │  Puzzle 4 unlocks in  │               │
│              │  [────────] 15s       │               │
└──────────────┴───────────────────────┴───────────────┘
```

**Mini-Game Visuals:**
- Edge Case Spotter: MCQ with color-coded options
- Pattern Cipher: animated symbols with scramble effect
- Visual Sudoku: animated grid, cells highlight on hover
- Rapid Fire: countdown timer per question, fast animation
- Memory Map: variable boxes with arrows, trace flow visually
- Logic Gate: circuit diagram style visual

---

### 3.8 Round 3 — Colosseum View

```
┌──────────────────────────────────────────────────────┐
│  🏆 THE COLOSSEUM · ROUND 3           ⏱ 42:30       │
│  Rank: 1st  Score: 5,240  Tokens: 18  [RELIC READY] │
├────────────────────────────────────────────────────── │
│                                                       │
│  CHALLENGE 1 ✅   CHALLENGE 2 🔄   CHALLENGE 3 🔒    │
│  [COMPLETE]       [IN PROGRESS]    [NOT STARTED]      │
│                                                       │
├──────────────┬───────────────────────┬───────────────┤
│  RIVAL STATUS│  CHALLENGE 2 — MAGE   │  ATTACKS      │
│              │  ─────────────────    │               │
│  Alpha:      │  The Legacy Ghost     │  All 50% off! │
│  Ch1 ✅      │                       │               │
│  Ch2 🔄 ●●●  │  [40-line mystery fn] │  [MEMORY WIPE]│
│  Ch3 🔒      │  x = lambda y:...     │  Cost: 2 🪙   │
│              │  aa = x(z) if bb...   │               │
│  Beta:       │  ...                  │  [EXEC HALT]  │
│  Ch1 ✅      │                       │  Cost: 2 🪙   │
│  Ch2 🔄 ●    │  Describe this to     │               │
│  Ch3 🔒      │  your Warrior!        │  [USE RELIC]  │
│              │                       │  ARCANE       │
│  ─────────── │  [WARRIOR sees blank] │  SUPREMACY    │
│  FINALE MODE │  [editor to fill]     │  ━━━━━━━━━━   │
│  In: 7:30    │                       │  [ACTIVATE]   │
└──────────────┴───────────────────────┴───────────────┘
```

---

### 3.9 Spectator Screen (`/spectator`)

**Full projector view — no player controls. Pure display.**

```
┌─────────────────────────────────────────────────────────────┐
│  ⚔️ CODE ARENA · ROUND 2 · THE BOSS RAID    ⏱  32:14      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ████████████████████████████████░░░░░░░░░░░░░░░░░░░░░░░   │
│  CORRUPTED COMPILER HP: 14,200 / 20,000                    │
│  [Boss sprite animated, shaking at low HP]                  │
│  [PHASE 2 — ENRAGED] [rage lightning effect]               │
│                                                             │
├──────────────┬─────────────────┬───────────────────────────┤
│  TEAM ALPHA  │   TEAM BETA     │   TEAM GAMMA              │
│  🧙+⚔️       │   🧙+⚔️         │   🧙+⚔️                   │
│              │                 │                           │
│  Score: 3200 │  Score: 2840    │  Score: 1980              │
│  Rank: 🥇    │  Rank: 🥈       │  Rank: 🥉                 │
│  Tokens: 15  │  Tokens: 8      │  Tokens: 22               │
│  DMG: 5,800  │  DMG: 4,200     │  DMG: 4,000               │
│              │                 │                           │
│  Q: #7 🔄    │  Q: #5 🔄       │  Q: #6 🔄                 │
│  ████░░ 65%  │  ██░░░░ 35%     │  ███░░░ 50%               │
└──────────────┴─────────────────┴───────────────────────────┤
│  LIVE ATTACK FEED                                          │
│  [02:14] ⚔️ Alpha's Warrior used MEMORY WIPE → Beta       │
│  [02:31] 🧙 Beta's Mage fired LOGICAL FALLACY → Alpha     │
│  [02:45] 👾 BOSS attacks! CURSED KEYMAP → Gamma Warrior   │
│  [02:58] ⚡ Alpha + Beta used ECLIPSE PROTOCOL COMBO!     │
└─────────────────────────────────────────────────────────────┘
```

---

### 3.10 Admin Dashboard (`/admin`)

**Clean, professional layout — pixel art accents but functional:**

```
┌──────────────────────────────────────────────────────────┐
│  ⚙️ CODE ARENA — ADMIN CONTROL                          │
│  [Game Status: WAITING]          [EMERGENCY STOP ⛔]    │
├────────────┬─────────────────────────────────────────────┤
│  SIDEBAR   │  MAIN PANEL                                 │
│            │                                             │
│  Dashboard │  ┌─────────────┐  ┌─────────────┐         │
│  Teams     │  │  Teams: 3   │  │ Questions:  │         │
│  Questions │  │  Players: 6 │  │  Phase A: 20│         │
│  Game Flow │  │  Connected: │  │  Phase B: 15│         │
│  Attacks   │  │  4/6 ✅     │  │  R2: 12     │         │
│  Analytics │  └─────────────┘  │  R3: 3      │         │
│  Settings  │                   └─────────────┘         │
│            │                                             │
│            │  ROUND CONTROLS                            │
│            │  [START PHASE A] [END PHASE A]             │
│            │  [ASSIGN CHARS]  [START PHASE B]           │
│            │  [START ROUND 2] [TRIGGER BOSS RAGE]       │
│            │  [START ROUND 3] [FINALE MODE]             │
│            │  [CROWD VOTE]    [END GAME]                │
│            │                                             │
│            │  MANUAL ATTACKS (Host Nuke)                │
│            │  Target: [All Teams ▼] Attack: [▼]        │
│            │  [FIRE ATTACK]                             │
└────────────┴─────────────────────────────────────────────┘
```

---

## 4. Component Library

### Core Components

```typescript
// PixelCard - base container
<PixelCard variant="gold|green|sky|crimson" shadow={true}>
  {children}
</PixelCard>

// PixelButton
<PixelButton 
  variant="primary|danger|ghost" 
  size="sm|md|lg"
  disabled={isOnCooldown}
  cooldown={cooldownSeconds}
>
  FIRE ATTACK
</PixelButton>

// SoulMeter (token bar)
<SoulMeter value={tokens} max={50} animated={true} />

// HpBar (boss)
<HpBar 
  label="Logic HP" 
  current={6200} 
  max={10000} 
  color="purple"
  ragePhase={2}
/>

// AttackCard
<AttackCard
  name="MEMORY WIPE"
  cost={5}
  effect="Clears rival editor"
  onFire={(targetTeamId) => dispatch(fireAttack(...))}
  disabled={tokens < 5}
  cooldownRemaining={0}
/>

// CharacterReveal (cinematic)
<CharacterReveal
  playerName="Arjun"
  characterClass="Mage"
  loreText="You mastered the arcane arts of Python..."
  tokens={23}
  onComplete={() => navigate('/game/r2/...')}
/>

// SupportPuzzle
<SupportPuzzle
  type="edge_case_spotter|pattern_cipher|rapid_fire|visual_sudoku|memory_map|logic_gate"
  data={puzzleData}
  onSubmit={(answer) => dispatch(submitPuzzle(answer))}
/>

// AttackFeedItem (spectator)
<AttackFeedItem
  timestamp="02:14"
  attackerTeam="Alpha"
  attackerRole="Warrior"
  attackName="MEMORY WIPE"
  targetTeam="Beta"
  isBossAttack={false}
/>
```

### Animation Components (Framer Motion)

```typescript
// AttackProjectile - flies across screen
<AttackProjectile 
  from={{ x: sourceX, y: sourceY }}
  to={{ x: targetX, y: targetY }}
  sprite="fireball|sword|curse|void"
  onComplete={onHitCallback}
/>

// ScorePopup - floats up on correct answer  
<ScorePopup value="+15 pts" color="gold" />

// ScreenShake - wraps editor on hit
<ScreenShake intensity="light|heavy" trigger={wasHit}>
  {children}
</ScreenShake>

// BossRageFlash - full screen flash on rage phase
<BossRageFlash phase={ragePhase} />
```

---

## 5. State Management (Zustand)

```typescript
// gameStore.ts
interface GameStore {
  // Connection
  socket: Socket | null;
  connected: boolean;
  
  // Player identity
  playerId: string;
  teamId: string;
  playerName: string;
  characterClass: 'Mage' | 'Warrior' | null;
  isDominant: boolean;
  
  // Round state
  currentRound: 1 | 2 | 3;
  currentPhase: 'A' | 'B' | null;
  roundTimer: number;
  
  // Scores & tokens
  myScore: number;
  myTokens: number;
  teamScore: number;
  
  // Round 1
  currentQuestion: Question | null;
  myFragment: Fragment | null; // Phase B
  
  // Round 2
  bossLogicHp: number;
  bossExecHp: number;
  bossRagePhase: 0 | 1 | 2 | 3;
  hints: Hint[];
  rivalTeams: RivalTeamInfo[];
  currentPuzzle: SupportPuzzle | null;
  
  // Round 3
  challenges: Challenge[];
  relic: 'arcane_supremacy' | 'blade_of_execution' | null;
  relicUsed: boolean;
  finaleMode: boolean;
  
  // Active effects (attacks on self)
  activeEffects: Effect[];
  
  // Actions
  submitAnswer: (answer: string) => void;
  fireAttack: (attack: AttackType, targetTeamId: string) => void;
  initiateCombo: (comboType: ComboType) => void;
  confirmCombo: (comboType: ComboType) => void;
  activateShield: () => void;
  useRelic: () => void;
}
```

---

## 6. Socket.IO Events (Client Side)

### Emit (client → server)
```typescript
// Auth
socket.emit('player:join', { teamCode, playerName, playerId });

// Round 1
socket.emit('r1a:submit', { questionId, answer });
socket.emit('r1b:submit', { trialId, answer });

// Round 2
socket.emit('r2:submit_main', { questionId, code });
socket.emit('r2:submit_puzzle', { puzzleId, answer });
socket.emit('attack:fire', { attackType, targetTeamId });
socket.emit('attack:combo_initiate', { comboType, targetTeamId });
socket.emit('attack:combo_confirm', { comboType });
socket.emit('defense:shield');
socket.emit('defense:debug_mode');

// Round 3
socket.emit('r3:submit_challenge', { challengeId, submission });
socket.emit('relic:use', { relicType });
```

### On (server → client)
```typescript
socket.on('game:state_update', (state) => {...});
socket.on('round:start', ({ round, phase }) => {...});
socket.on('character:assigned', ({ class, lore, isDominant }) => {...});

socket.on('question:new', (question) => {...});
socket.on('fragment:new', (fragment) => {...}); // Phase B
socket.on('hint:received', (hint) => {...}); // from Support puzzle
socket.on('puzzle:new', (puzzle) => {...}); // Support view R2

socket.on('boss:hp_update', ({ logicHp, execHp }) => {...});
socket.on('boss:rage_phase', ({ phase, targetTeamId }) => {...});

socket.on('attack:incoming', ({ attackType, fromTeam }) => {...});
socket.on('attack:effect_end', ({ attackType }) => {...});
socket.on('attack:combo_pending', ({ comboType, expiresIn }) => {...});
socket.on('attack:dodged', ({ attackType }) => {...});

socket.on('score:update', ({ myScore, myTokens, teamScore }) => {...});
socket.on('killing_blow', ({ teamId, relicAwarded }) => {...});

socket.on('r3:challenge_complete', ({ challengeId, teamId }) => {...});
socket.on('game:finale_mode', () => {...});
socket.on('game:winner', ({ teamId, teamName }) => {...});
```

---

## 7. Monaco Editor Configuration

```typescript
const editorOptions: MonacoEditorOptions = {
  theme: 'pixelArena', // custom light theme
  fontFamily: 'JetBrains Mono',
  fontSize: 14,
  lineHeight: 22,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  automaticLayout: true,
  // Disable when EXECUTION HALT active:
  readOnly: isExecutionHalted,
};

// Custom theme - warm light colors, not dark
monaco.editor.defineTheme('pixelArena', {
  base: 'vs', // light base
  inherit: true,
  rules: [
    { token: 'keyword', foreground: '6A0DAD', fontStyle: 'bold' },
    { token: 'string', foreground: '228B22' },
    { token: 'number', foreground: 'C8A400' },
    { token: 'comment', foreground: '999999', fontStyle: 'italic' },
  ],
  colors: {
    'editor.background': '#FFFDF0',
    'editor.lineHighlightBackground': '#FFF3C4',
    'editorCursor.foreground': '#DC143C',
  }
});

// CURSED KEYMAP — intercept keydown and remap
const cursedMap: Record<string, string> = {
  'q':'w', 'w':'e', 'e':'r', 'r':'t', 't':'y',
  'y':'u', 'u':'i', 'i':'o', 'o':'p', 'p':'q',
  'a':'s', 's':'d', 'd':'f', 'f':'g', 'g':'h',
  'h':'j', 'j':'k', 'k':'l', 'l':'a',
  'z':'x', 'x':'c', 'c':'v', 'v':'b', 'b':'n',
  'n':'m', 'm':'z',
};
// Applied client-side when CURSED_KEYMAP effect is active
```

---

## 8. Responsive Breakpoints

```css
/* Mobile: 375px+ — lobby & waiting screens only (players use laptop in tournament) */
/* Tablet: 768px+ — full game support */
/* Desktop: 1280px+ — primary target */
/* Wide: 1920px+ — spectator screen */

.game-layout {
  display: grid;
  grid-template-columns: 240px 1fr 240px; /* desktop */
}
@media (max-width: 1024px) {
  .game-layout {
    grid-template-columns: 180px 1fr 180px;
  }
}
@media (max-width: 768px) {
  .game-layout {
    grid-template-columns: 1fr;
    /* left/right panels become top/bottom drawers */
  }
}
```

---

## 9. Accessibility

- All interactive elements: keyboard navigable, visible focus rings (gold outline)
- Screen reader labels on all icon-only buttons
- Color is never the only indicator — always paired with icon or text
- Animations respect `prefers-reduced-motion` — disable particle effects and projectile animations
- Minimum contrast ratio: 4.5:1 for all text

---

## 10. Performance

- Monaco Editor: lazy loaded, only mounted when route requires it
- Framer Motion: animations hardware-accelerated via `transform` only
- Socket updates: throttled to 60ms minimum between re-renders using Zustand's shallow equality
- Spectator screen: requestAnimationFrame loop for boss HP bar smooth animation
- Pixel art sprites: CSS sprite sheets (single image, background-position), not individual files
