# Code Arena — Backend & Database PRD
**Stack:** Node.js + Express + Socket.IO | PostgreSQL + Redis | TypeScript

---

## 1. System Architecture

```
                    ┌─────────────────────┐
                    │   Admin Browser     │
                    └────────┬────────────┘
                             │ HTTP + WS
                    ┌────────▼────────────┐
                    │   Express Server    │
                    │   + Socket.IO       │
                    │   (Node.js)         │
                    └──┬──────────┬───────┘
                       │          │
            ┌──────────▼──┐  ┌───▼──────────┐
            │ PostgreSQL  │  │    Redis      │
            │ (persistent)│  │ (live state)  │
            └─────────────┘  └──────────────┘
                    
Players connect via Socket.IO rooms (one room per team).
Spectator connects to 'spectator' room.
Admin connects to 'admin' room.
```

### Socket.IO Rooms
```
room: 'admin'                    → admin panel
room: 'spectator'                → projector screen
room: 'team:{teamId}'            → both players on a team
room: 'player:{playerId}'        → individual player (role-specific events)
```

---

## 2. Database Schema (PostgreSQL)

### tournaments
```sql
CREATE TABLE tournaments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(100) NOT NULL,
  status        VARCHAR(20) DEFAULT 'setup',
  -- setup | r1a_active | r1a_ended | r1b_active | r1b_ended 
  -- | reveal | r2_active | r2_ended | r3_active | r3_ended | finished
  current_round INT DEFAULT 0,
  current_phase VARCHAR(5),      -- 'A' | 'B' | null
  r1a_start     TIMESTAMPTZ,
  r1a_end       TIMESTAMPTZ,
  r1b_start     TIMESTAMPTZ,
  r1b_end       TIMESTAMPTZ,
  r2_start      TIMESTAMPTZ,
  r2_end        TIMESTAMPTZ,
  r3_start      TIMESTAMPTZ,
  r3_end        TIMESTAMPTZ,
  finale_mode   BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  created_by    UUID -- admin id
);
```

### teams
```sql
CREATE TABLE teams (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id  UUID REFERENCES tournaments(id),
  name           VARCHAR(50) NOT NULL,
  team_code      VARCHAR(8) UNIQUE NOT NULL,  -- join code
  color          VARCHAR(20),                 -- for UI theming
  score          INT DEFAULT 0,
  tokens         INT DEFAULT 0,
  rank           INT,
  boss_damage    INT DEFAULT 0,               -- Round 2 damage dealt
  killing_blow   BOOLEAN DEFAULT FALSE,
  relic          VARCHAR(30),                 -- 'arcane_supremacy' | 'blade_of_execution' | null
  relic_used     BOOLEAN DEFAULT FALSE,
  shield_active  BOOLEAN DEFAULT FALSE,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);
```

### players
```sql
CREATE TABLE players (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id         UUID REFERENCES teams(id),
  tournament_id   UUID REFERENCES tournaments(id),
  name            VARCHAR(50) NOT NULL,
  socket_id       VARCHAR(100),
  connected       BOOLEAN DEFAULT FALSE,
  
  -- Round 1 Phase A results
  r1a_score       INT DEFAULT 0,
  r1a_python_score INT DEFAULT 0,
  r1a_c_score     INT DEFAULT 0,
  r1a_html_score  INT DEFAULT 0,
  r1a_sql_score   INT DEFAULT 0,
  r1a_iq_score    INT DEFAULT 0,
  
  -- Character assignment
  character_class VARCHAR(10),  -- 'Mage' | 'Warrior'
  is_dominant     BOOLEAN DEFAULT FALSE,
  
  -- Token tracking
  tokens_earned   INT DEFAULT 0,
  tokens_spent    INT DEFAULT 0,
  
  -- Cooldowns (stored as timestamps)
  last_attack_at  TIMESTAMPTZ,
  
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

### questions
```sql
CREATE TABLE questions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID REFERENCES tournaments(id),
  round        INT NOT NULL,        -- 1, 2, 3
  phase        VARCHAR(5),          -- 'A', 'B', null
  category     VARCHAR(30),         -- 'python', 'c', 'html', 'sql', 'iq', 'spatial', 'cipher'
  question_type VARCHAR(30),        -- 'mcq', 'code', 'fragment', 'support_puzzle', 'challenge'
  difficulty   INT DEFAULT 1,       -- 1=easy, 2=medium, 3=hard
  
  -- Question content
  title        TEXT,
  prompt       TEXT NOT NULL,
  
  -- For fractured trials (Phase B): which fragment goes where
  mage_fragment   TEXT,             -- rule/premise side
  warrior_fragment TEXT,            -- data/answer side
  
  -- For MCQ
  option_a     TEXT,
  option_b     TEXT,
  option_c     TEXT,
  option_d     TEXT,
  
  -- For coding questions
  starter_code TEXT,
  test_cases   JSONB,              -- [{input, expected_output}]
  
  -- Answer
  correct_answer TEXT NOT NULL,    -- for MCQ: 'A'|'B'|'C'|'D', for code: validated against test cases
  
  -- Scoring
  base_points  INT DEFAULT 10,
  
  -- For support puzzles: what hint does correct answer generate?
  hint_text    TEXT,               -- shown on Dominant's screen
  hint_is_false BOOLEAN DEFAULT FALSE, -- used by HINT POISON
  
  -- For challenge questions (Round 3)
  challenge_number INT,            -- 1, 2, 3
  challenge_step   INT,            -- for multi-step challenges
  mage_role_prompt TEXT,           -- what mage sees
  warrior_role_prompt TEXT,        -- what warrior sees
  
  sort_order   INT DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);
```

### question_attempts
```sql
CREATE TABLE question_attempts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id   UUID REFERENCES questions(id),
  player_id     UUID REFERENCES players(id),
  team_id       UUID REFERENCES teams(id),
  tournament_id UUID REFERENCES tournaments(id),
  
  answer        TEXT,
  is_correct    BOOLEAN,
  points_earned INT DEFAULT 0,
  tokens_earned INT DEFAULT 0,
  boss_damage   INT DEFAULT 0,
  time_taken_ms INT,               -- for speed multiplier
  
  submitted_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### attacks
```sql
CREATE TABLE attacks (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id  UUID REFERENCES tournaments(id),
  round          INT,
  
  attacker_team_id UUID REFERENCES teams(id),
  attacker_player_id UUID REFERENCES players(id),
  target_team_id UUID REFERENCES teams(id),
  
  attack_type    VARCHAR(30) NOT NULL,
  is_combo       BOOLEAN DEFAULT FALSE,
  combo_type     VARCHAR(30),
  is_boss_attack BOOLEAN DEFAULT FALSE,
  
  tokens_spent   INT DEFAULT 0,
  was_blocked    BOOLEAN DEFAULT FALSE,  -- shield intercepted
  was_dodged     BOOLEAN DEFAULT FALSE,  -- rogue passive
  reflected      BOOLEAN DEFAULT FALSE,  -- retribution
  
  effect_start   TIMESTAMPTZ DEFAULT NOW(),
  effect_end     TIMESTAMPTZ,
  effect_duration_ms INT,
  
  fired_at       TIMESTAMPTZ DEFAULT NOW()
);
```

### combos
```sql
CREATE TABLE combos (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id  UUID REFERENCES tournaments(id),
  team_id        UUID REFERENCES teams(id),
  combo_type     VARCHAR(30),
  target_team_id UUID REFERENCES teams(id),
  
  initiator_id   UUID REFERENCES players(id),
  confirmer_id   UUID REFERENCES players(id),
  
  initiated_at   TIMESTAMPTZ DEFAULT NOW(),
  confirmed_at   TIMESTAMPTZ,
  expires_at     TIMESTAMPTZ,        -- initiated_at + 10 seconds
  status         VARCHAR(20),        -- 'pending' | 'confirmed' | 'cancelled' | 'expired'
  
  tokens_spent   INT DEFAULT 0
);
```

### boss_state
```sql
CREATE TABLE boss_state (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id  UUID REFERENCES tournaments(id) UNIQUE,
  
  logic_hp       INT DEFAULT 10000,
  exec_hp        INT DEFAULT 10000,
  max_logic_hp   INT DEFAULT 10000,
  max_exec_hp    INT DEFAULT 10000,
  
  rage_phase     INT DEFAULT 0,       -- 0=calm, 1,2,3=rage phases
  is_dead        BOOLEAN DEFAULT FALSE,
  killed_at      TIMESTAMPTZ,
  killing_team_id UUID REFERENCES teams(id),
  killing_role   VARCHAR(10),         -- 'Mage' | 'Warrior'
  
  token_drain_active BOOLEAN DEFAULT FALSE,
  token_drain_until  TIMESTAMPTZ,
  
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);
```

### active_effects
```sql
CREATE TABLE active_effects (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id  UUID REFERENCES tournaments(id),
  target_team_id UUID REFERENCES teams(id),
  target_player_id UUID REFERENCES players(id),
  
  effect_type    VARCHAR(30) NOT NULL,
  -- 'cursed_keymap' | 'memory_wipe_done' | 'execution_halt' | 'mirror_logic'
  -- 'logical_fallacy' | 'puzzle_lock' | 'hint_poison' | 'blind_oracle'
  
  starts_at      TIMESTAMPTZ DEFAULT NOW(),
  expires_at     TIMESTAMPTZ NOT NULL,
  
  -- For hint_poison: store the false hint to inject
  meta           JSONB,
  
  cleared        BOOLEAN DEFAULT FALSE,  -- debug_mode / quick_parry cleared it
  cleared_at     TIMESTAMPTZ
);
```

### game_events
```sql
-- Append-only log of all significant game events (audit + spectator feed)
CREATE TABLE game_events (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id  UUID REFERENCES tournaments(id),
  event_type     VARCHAR(50),
  actor_team_id  UUID,
  actor_player_id UUID,
  target_team_id UUID,
  payload        JSONB,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_game_events_tournament ON game_events(tournament_id, created_at DESC);
```

---

## 3. Redis Schema (Live State)

```
# Game state (fast reads)
game:{tournamentId}:status          → string (current status)
game:{tournamentId}:timer           → int (seconds remaining)
game:{tournamentId}:round           → int

# Team state
team:{teamId}:tokens                → int
team:{teamId}:score                 → int
team:{teamId}:shield                → '1' | '0'
team:{teamId}:active_effects        → JSON array

# Player state
player:{playerId}:connected         → '1' | '0'
player:{playerId}:socket            → socket_id
player:{playerId}:current_question  → questionId

# Round 1 Phase A queues (per player)
r1a:{playerId}:question_queue       → list of questionIds
r1a:{playerId}:question_idx         → int

# Round 1 Phase B (per team)
r1b:{teamId}:trial_queue            → list of trialIds
r1b:{teamId}:trial_idx              → int
r1b:{teamId}:mage_ready             → '1' | '0'
r1b:{teamId}:warrior_ready          → '1' | '0'

# Round 2
r2:{teamId}:dominant_question       → questionId
r2:{teamId}:support_puzzle_queue    → list of puzzleIds
r2:{teamId}:support_puzzle_idx      → int
r2:{teamId}:hints                   → JSON array of unlocked hints
boss:{tournamentId}:logic_hp        → int
boss:{tournamentId}:exec_hp         → int
boss:{tournamentId}:rage_phase      → int

# Round 3
r3:{teamId}:challenge_progress      → JSON {ch1: 'complete'|'in_progress'|'locked', ch2:..., ch3:...}

# Combo pending
combo:{teamId}:pending              → JSON {comboType, targetTeamId, initiatorId, expiresAt}

# Attack cooldowns
cooldown:{playerId}:{attackType}    → TTL key (expires when cooldown ends)

# Spectator feed buffer (last 20 events)
spectator:{tournamentId}:feed       → list (LPUSH, LTRIM to 20)
```

---

## 4. Server Engines

### 4.1 GameEngine — Master State Machine

```typescript
class GameEngine {
  // Transitions
  async startRound1PhaseA(tournamentId: string): Promise<void>
  async endRound1PhaseA(tournamentId: string): Promise<void>
  async assignCharacters(tournamentId: string): Promise<void>
  async startRound1PhaseB(tournamentId: string): Promise<void>
  async endRound1PhaseB(tournamentId: string): Promise<void>
  async startRound2(tournamentId: string): Promise<void>
  async endRound2(tournamentId: string): Promise<void>
  async startRound3(tournamentId: string): Promise<void>
  async endRound3(tournamentId: string): Promise<void>
  async triggerFinaleMode(tournamentId: string): Promise<void>

  // Character assignment logic
  async assignCharactersToTeams(tournamentId: string): Promise<void> {
    const teams = await getTeams(tournamentId);
    for (const team of teams) {
      const [p1, p2] = team.players;
      // Dominant = higher r1a_score
      const dominant = p1.r1a_score >= p2.r1a_score ? p1 : p2;
      const support = dominant.id === p1.id ? p2 : p1;
      
      // Mage = logic-heavy (python + c + iq scores)
      const p1LogicScore = p1.r1a_python_score + p1.r1a_c_score + p1.r1a_iq_score;
      const p2LogicScore = p2.r1a_python_score + p2.r1a_c_score + p2.r1a_iq_score;
      
      const mage = p1LogicScore >= p2LogicScore ? p1 : p2;
      const warrior = mage.id === p1.id ? p2 : p1;
      
      await assignPlayerClass(dominant.id, dominant.id === mage.id ? 'Mage' : 'Warrior', true);
      await assignPlayerClass(support.id, support.id === mage.id ? 'Mage' : 'Warrior', false);
    }
  }
}
```

### 4.2 QuestionEngine

```typescript
class QuestionEngine {
  // Round 1 Phase A: shuffle and assign per player
  async buildR1AQueues(tournamentId: string): Promise<void>
  
  // Get next question for player
  async getNextQuestion(playerId: string): Promise<Question | null>
  
  // Submit answer - validate, score, update
  async submitR1A(playerId: string, questionId: string, answer: string): Promise<SubmitResult>
  
  // Phase B: get fractured trial
  async getNextTrial(teamId: string): Promise<FracturedTrial | null>
  async submitR1B(teamId: string, trialId: string, answer: string): Promise<SubmitResult>
  
  // Round 2 Dominant: coding questions
  async getR2DominantQuestion(teamId: string): Promise<Question>
  async submitR2Main(teamId: string, questionId: string, code: string): Promise<SubmitResult>
  
  // Round 2 Support: puzzles
  async getNextSupportPuzzle(teamId: string): Promise<SupportPuzzle>
  async submitSupportPuzzle(teamId: string, puzzleId: string, answer: string): Promise<SupportPuzzleResult>
  
  // Code execution (for coding questions)
  async executeCode(code: string, testCases: TestCase[]): Promise<ExecutionResult>
  
  // Speed multiplier
  computeSpeedMultiplier(timeTakenMs: number): number {
    if (timeTakenMs < 10000) return 2.0;
    if (timeTakenMs < 30000) return 1.5;
    if (timeTakenMs < 60000) return 1.0;
    return 0.8;
  }
}
```

### 4.3 AttackEngine

```typescript
class AttackEngine {
  // Validate attack
  async validateAttack(casterId: string, attack: AttackType, targetTeamId: string): Promise<ValidationResult> {
    // Check: tokens sufficient
    // Check: not on cooldown
    // Check: target team exists
    // Check: not self-targeting
    // Check: attack available for this round
    // Check: target has shield → block it
  }

  // Apply attack effect
  async applyEffect(attack: AttackType, targetTeamId: string, meta?: any): Promise<void>

  // Specific effects
  async applyMemoryWipe(targetTeamId: string): Promise<void>     // emit to warrior's socket
  async applyCursedKeymap(targetPlayerId: string, durationMs: number): Promise<void>
  async applyExecutionHalt(targetTeamId: string, durationMs: number): Promise<void>
  async applyLogicalFallacy(targetTeamId: string): Promise<void> // inject false hint
  async applyMirrorLogic(targetTeamId: string, durationMs: number): Promise<void>
  async applyPuzzleLock(targetTeamId: string, durationMs: number): Promise<void>
  async applyHintPoison(targetTeamId: string): Promise<void>
  async applyBlindOracle(targetTeamId: string, durationMs: number): Promise<void>

  // Combo
  async initiateCombo(teamId: string, comboType: ComboType, targetTeamId: string, initiatorId: string): Promise<void>
  async confirmCombo(teamId: string, comboType: ComboType, confirmerId: string): Promise<void>
  async checkComboExpiry(): Promise<void>  // run every second via cron

  // Defense
  async applyShield(teamId: string): Promise<void>
  async applyDebugMode(teamId: string): Promise<void>
  async checkQuickParry(teamId: string): Promise<void>

  // Cooldown check
  async isOnCooldown(playerId: string, attackType: AttackType): Promise<boolean>
  async setCooldown(playerId: string, attackType: AttackType, durationMs: number): Promise<void>
}
```

### 4.4 BossEngine

```typescript
class BossEngine {
  readonly BOSS_LOGIC_MAX = 10000;
  readonly BOSS_EXEC_MAX = 10000;
  readonly RAGE_THRESHOLDS = [0.75, 0.50, 0.25];

  // Damage
  async dealLogicDamage(teamId: string, amount: number): Promise<void>
  async dealExecDamage(teamId: string, amount: number): Promise<void>

  // Compute damage from question
  computeDamage(difficulty: number, timeTakenMs: number): number {
    const base = difficulty * 60;
    const speedBonus = this.computeSpeedMultiplier(timeTakenMs);
    return Math.floor(base * speedBonus);
  }

  // Check rage phase after damage
  async checkRagePhase(tournamentId: string): Promise<void> {
    const { logicHp, execHp, maxLogic, maxExec, currentPhase } = await getBossState(tournamentId);
    const combinedPct = (logicHp + execHp) / (maxLogic + maxExec);
    
    const newPhase = combinedPct < 0.25 ? 3 : combinedPct < 0.50 ? 2 : combinedPct < 0.75 ? 1 : 0;
    if (newPhase > currentPhase) {
      await this.triggerRagePhase(tournamentId, newPhase);
    }
  }

  // Boss attacks on rage
  async triggerRagePhase(tournamentId: string, phase: 1 | 2 | 3): Promise<void> {
    await updateBossRagePhase(tournamentId, phase);
    
    if (phase === 1) {
      // Attack highest-damage Warrior
      const targetWarrior = await getHighestDamageWarrior(tournamentId);
      await attackEngine.applyExecutionHalt(targetWarrior.teamId, 30000);
    }
    if (phase === 2) {
      // Attack highest-damage Mage + second-highest Warrior
      const targetMage = await getHighestDamageMage(tournamentId);
      const targetWarrior = await getSecondHighestDamageWarrior(tournamentId);
      await attackEngine.applyBlindOracle(targetMage.teamId, 45000);
      await attackEngine.applyCursedKeymap(targetWarrior.playerId, 30000);
    }
    if (phase === 3) {
      // Attack ALL 6 players
      const allTeams = await getTeams(tournamentId);
      for (const team of allTeams) {
        await attackEngine.applyMirrorLogic(team.id, 60000);
        const warrior = team.players.find(p => p.characterClass === 'Warrior');
        await attackEngine.applyPhantomLines(warrior.id);
      }
      // Token earn rate halved for 2 min
      await setTokenDrainMode(tournamentId, 120000);
    }
    
    // Broadcast to spectator
    io.to('spectator').emit('boss:rage_phase', { phase, tournamentId });
  }

  // Check killing blow eligibility
  async isKillingBlowAvailable(tournamentId: string): Promise<boolean> {
    const { logicHp, execHp, maxLogic, maxExec } = await getBossState(tournamentId);
    return (logicHp / maxLogic < 0.5) && (execHp / maxExec < 0.5);
  }

  // Kill boss
  async killBoss(tournamentId: string, killingTeamId: string, killingRole: 'Mage' | 'Warrior'): Promise<void> {
    await markBossDead(tournamentId, killingTeamId, killingRole);
    
    // Award relic
    const relic = killingRole === 'Mage' ? 'arcane_supremacy' : 'blade_of_execution';
    await awardRelic(killingTeamId, relic);
    
    // Distribute loot (30 tokens proportional to damage)
    await distributeBossLoot(tournamentId, 30);
    
    // Broadcast
    io.to(tournamentId).emit('boss:killed', { killingTeamId, killingRole, relic });
    io.to('spectator').emit('boss:killed', { killingTeamId, killingRole });
  }
}
```

### 4.5 TimerEngine

```typescript
class TimerEngine {
  private timers: Map<string, NodeJS.Timeout> = new Map();

  startRoundTimer(tournamentId: string, durationSeconds: number, onExpiry: () => void): void {
    const interval = setInterval(async () => {
      const remaining = await decrementTimer(tournamentId);
      io.to(tournamentId).emit('timer:update', { remaining });
      io.to('spectator').emit('timer:update', { remaining });
      
      if (remaining <= 0) {
        clearInterval(interval);
        onExpiry();
      }
      
      // Finale mode warning
      if (remaining === 600) { // 10 minutes left
        io.to('admin').emit('timer:finale_warning');
      }
    }, 1000);
    this.timers.set(tournamentId, interval);
  }

  // Effect timers (auto-clear active effects)
  scheduleEffectExpiry(effectId: string, expiresAt: Date): void {
    const ms = expiresAt.getTime() - Date.now();
    setTimeout(async () => {
      await clearEffect(effectId);
      const effect = await getEffect(effectId);
      io.to(`player:${effect.targetPlayerId}`).emit('attack:effect_end', { 
        attackType: effect.effectType 
      });
    }, ms);
  }
}
```

---

## 5. API Routes

### Admin Routes (`/api/admin/*`)
All admin routes require `Authorization: Bearer {adminToken}` header.

```
POST   /api/admin/login                    → { token }

GET    /api/admin/tournament               → tournament state
POST   /api/admin/tournament               → create tournament
PATCH  /api/admin/tournament/:id/status   → update status

GET    /api/admin/teams                    → all teams
POST   /api/admin/teams                    → create team { name, color }
DELETE /api/admin/teams/:id               → delete team
PATCH  /api/admin/teams/:id               → update team name/code
POST   /api/admin/teams/:id/reset-code    → regenerate join code

GET    /api/admin/players                  → all players
DELETE /api/admin/players/:id             → remove player

GET    /api/admin/questions               → all questions
POST   /api/admin/questions               → create question
PUT    /api/admin/questions/:id           → update question
DELETE /api/admin/questions/:id           → delete question
POST   /api/admin/questions/bulk          → bulk import (JSON array)
GET    /api/admin/questions/export        → export as JSON

POST   /api/admin/game/start-r1a          → start Round 1 Phase A
POST   /api/admin/game/end-r1a            → end Phase A, trigger char assignment
POST   /api/admin/game/start-r1b          → start Phase B
POST   /api/admin/game/end-r1b            → end Phase B
POST   /api/admin/game/start-r2           → start Round 2
POST   /api/admin/game/end-r2             → end Round 2
POST   /api/admin/game/start-r3           → start Round 3
POST   /api/admin/game/end-r3             → end Round 3
POST   /api/admin/game/finale-mode        → trigger finale mode
POST   /api/admin/game/end-game           → end tournament

POST   /api/admin/attack/fire             → admin fires attack { attackType, targetTeamId }
POST   /api/admin/attack/nuke-all         → CODE_CHAOS on all players
POST   /api/admin/token/adjust            → manually adjust team tokens { teamId, delta }
POST   /api/admin/score/adjust            → manually adjust score { teamId, delta }

GET    /api/admin/analytics               → full game analytics
GET    /api/admin/events                  → game event log
```

### Player Routes (`/api/game/*`)
```
POST   /api/game/join                     → join with team code { teamCode, playerName }
GET    /api/game/state                    → current player game state
```

---

## 6. Socket.IO Event Handlers

### Connection
```typescript
io.on('connection', (socket) => {
  socket.on('player:join', async ({ teamCode, playerName, playerId }) => {
    const team = await getTeamByCode(teamCode);
    if (!team) return socket.emit('error', { message: 'Invalid team code' });
    
    const player = await upsertPlayer(playerId, team.id, playerName, socket.id);
    
    socket.join(`team:${team.id}`);
    socket.join(`player:${player.id}`);
    socket.join(team.tournament_id);
    
    // Send current game state
    socket.emit('game:state', await buildPlayerState(player.id));
    
    // Notify team
    io.to(`team:${team.id}`).emit('team:player_joined', { playerName });
    
    // Notify admin
    io.to('admin').emit('player:connected', { playerName, teamName: team.name });
  });

  socket.on('spectator:join', async () => {
    socket.join('spectator');
    socket.emit('game:state', await buildSpectatorState());
  });

  socket.on('admin:join', async ({ adminToken }) => {
    if (!verifyAdminToken(adminToken)) return socket.disconnect();
    socket.join('admin');
    socket.emit('admin:state', await buildAdminState());
  });
});
```

### Round 1 Handlers
```typescript
socket.on('r1a:submit', async ({ questionId, answer }) => {
  const result = await questionEngine.submitR1A(player.id, questionId, answer);
  
  socket.emit('r1a:result', result);
  socket.emit('question:new', await questionEngine.getNextQuestion(player.id));
  
  // Score update
  io.to('spectator').emit('score:update', await getTeamScores(tournament.id));
});

socket.on('r1b:submit', async ({ trialId, answer }) => {
  const result = await questionEngine.submitR1B(team.id, trialId, answer);
  
  // Notify both players on team
  io.to(`team:${team.id}`).emit('r1b:result', result);
  
  if (result.correct) {
    io.to(`team:${team.id}`).emit('trial:new', await questionEngine.getNextTrial(team.id));
  }
});
```

### Round 2 Handlers
```typescript
socket.on('r2:submit_main', async ({ questionId, code }) => {
  const result = await questionEngine.submitR2Main(team.id, questionId, code);
  
  if (result.correct) {
    // Deal execution damage
    const damage = bossEngine.computeDamage(result.difficulty, result.timeTakenMs);
    await bossEngine.dealExecDamage(team.id, damage);
    
    // Check boss rage/kill
    await bossEngine.checkRagePhase(tournament.id);
    
    // Next question
    socket.emit('question:new', await questionEngine.getR2DominantQuestion(team.id));
    
    // Update spectator
    io.to('spectator').emit('boss:hp_update', await getBossHp(tournament.id));
  }
  
  socket.emit('r2:main_result', result);
});

socket.on('r2:submit_puzzle', async ({ puzzleId, answer }) => {
  const result = await questionEngine.submitSupportPuzzle(team.id, puzzleId, answer);
  
  if (result.correct) {
    // Deal logic damage
    await bossEngine.dealLogicDamage(team.id, result.logicDamage);
    
    // Send hint to dominant player
    const dominantSocket = await getPlayerSocket(team.dominantPlayerId);
    io.to(`player:${team.dominantPlayerId}`).emit('hint:received', { 
      text: result.hintText 
    });
    
    // Next puzzle
    socket.emit('puzzle:new', await questionEngine.getNextSupportPuzzle(team.id));
  }
});

socket.on('attack:fire', async ({ attackType, targetTeamId }) => {
  const validation = await attackEngine.validateAttack(player.id, attackType, targetTeamId);
  
  if (!validation.valid) {
    return socket.emit('attack:error', { reason: validation.reason });
  }
  
  // Deduct tokens
  await deductTokens(team.id, validation.cost);
  
  // Apply effect
  await attackEngine.applyEffect(attackType, targetTeamId);
  
  // Notify target
  io.to(`team:${targetTeamId}`).emit('attack:incoming', { 
    attackType, 
    fromTeam: team.name,
    fromRole: player.characterClass
  });
  
  // Notify spectator
  const event = { teamName: team.name, role: player.characterClass, attackType, targetTeamName };
  io.to('spectator').emit('attack:feed', event);
  await appendSpectatorFeed(tournament.id, event);
  
  // Log
  await logAttack(tournament.id, team.id, player.id, targetTeamId, attackType, validation.cost);
});

socket.on('attack:combo_initiate', async ({ comboType, targetTeamId }) => {
  await attackEngine.initiateCombo(team.id, comboType, targetTeamId, player.id);
  
  // Notify teammate
  const teammate = team.players.find(p => p.id !== player.id);
  io.to(`player:${teammate.id}`).emit('attack:combo_pending', { 
    comboType, 
    targetTeamId, 
    expiresIn: 10 
  });
});

socket.on('attack:combo_confirm', async ({ comboType }) => {
  await attackEngine.confirmCombo(team.id, comboType, player.id);
});
```

---

## 7. Code Execution Engine

For coding questions, code is executed in a sandboxed environment:

```typescript
// Using isolated-vm or judge0 API
async executeCode(code: string, language: string, testCases: TestCase[]): Promise<ExecutionResult> {
  const results = [];
  
  for (const tc of testCases) {
    try {
      const result = await runSandboxed({
        code,
        language,   // 'python' | 'c' | 'javascript'
        input: tc.input,
        timeoutMs: 5000,
        memoryLimitMb: 128
      });
      
      results.push({
        input: tc.input,
        expected: tc.expected_output,
        actual: result.stdout?.trim(),
        passed: result.stdout?.trim() === tc.expected_output,
        error: result.stderr
      });
    } catch (e) {
      results.push({ passed: false, error: 'Execution error' });
    }
  }
  
  return {
    allPassed: results.every(r => r.passed),
    passedCount: results.filter(r => r.passed).length,
    totalCount: results.length,
    results
  };
}
```

---

## 8. Admin Panel Backend

The admin has full control over all game state. All admin actions emit socket events to all connected clients.

```typescript
// Admin: create team
app.post('/api/admin/teams', adminAuth, async (req, res) => {
  const { name, color } = req.body;
  const teamCode = generateUniqueCode(); // 8-char alphanumeric
  const team = await createTeam({ name, color, teamCode, tournamentId });
  
  io.to('admin').emit('team:created', team);
  res.json(team);
});

// Admin: start Round 1 Phase A
app.post('/api/admin/game/start-r1a', adminAuth, async (req, res) => {
  const { tournamentId } = req.body;
  
  // Build question queues for each player
  await questionEngine.buildR1AQueues(tournamentId);
  
  // Update tournament status
  await updateTournamentStatus(tournamentId, 'r1a_active');
  
  // Start timer (30 min = 1800 seconds)
  timerEngine.startRoundTimer(tournamentId, 1800, async () => {
    await gameEngine.endRound1PhaseA(tournamentId);
  });
  
  // Broadcast to all players
  io.to(tournamentId).emit('round:start', { round: 1, phase: 'A' });
  io.to('spectator').emit('round:start', { round: 1, phase: 'A' });
  
  res.json({ success: true });
});

// Admin: fire host nuke (CODE_CHAOS on all)
app.post('/api/admin/attack/nuke-all', adminAuth, async (req, res) => {
  const { tournamentId } = req.body;
  const teams = await getTeams(tournamentId);
  
  for (const team of teams) {
    await attackEngine.applyEffect('CHAOS_CURSE', team.id);
    io.to(`team:${team.id}`).emit('attack:incoming', {
      attackType: 'CHAOS_CURSE',
      fromTeam: 'THE HOST',
      isHostNuke: true
    });
  }
  
  io.to('spectator').emit('attack:host_nuke', { message: 'HOST NUKE — ALL TEAMS CURSED!' });
  res.json({ success: true });
});
```

---

## 9. Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/codearena
REDIS_URL=redis://localhost:6379

# Server
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://codearena.yourdomain.com

# Auth
ADMIN_SECRET=your-secure-admin-password
JWT_SECRET=your-jwt-secret

# Code execution (if using Judge0)
JUDGE0_URL=https://judge0-instance.yourdomain.com
JUDGE0_TOKEN=your-token

# Socket.IO
SOCKET_PING_TIMEOUT=20000
SOCKET_PING_INTERVAL=10000
```

---

## 10. Deployment

```yaml
# docker-compose.yml
version: '3.8'
services:
  app:
    build: .
    ports: ["3000:3000"]
    environment:
      - DATABASE_URL
      - REDIS_URL
    depends_on: [postgres, redis]
  
  postgres:
    image: postgres:15
    volumes: ["pgdata:/var/lib/postgresql/data"]
    environment:
      POSTGRES_DB: codearena
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
  
  redis:
    image: redis:7-alpine
    volumes: ["redisdata:/data"]

volumes:
  pgdata:
  redisdata:
```

### Scalability Notes
- Single server is sufficient for 6 players + admin + spectator
- Redis handles all live state; PostgreSQL handles persistence
- Socket.IO sticky sessions required if scaling horizontally
- Code execution should be on separate worker process to prevent blocking

---

## 11. Security

- All game validation server-side — clients never trusted for scores or effects
- Team codes are 8-char random alphanumeric (admin-generated)
- Admin routes protected by JWT with short expiry (4 hours)
- Rate limiting on all submit endpoints: 1 request/second per player
- Code execution sandboxed with memory and time limits
- SQL injection prevention via parameterized queries (pg library)
- XSS prevention via helmet.js and content security policy
