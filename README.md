# Code Arena: The Legends

Welcome to **Code Arena**, a highly interactive, multiplayer, role-asymmetric coding tournament platform. Built with React (Frontend) and Node.js/Socket.io (Backend), this project challenges teams of two to collaborate under intense, chaotic conditions to solve algorithmic puzzles, defeat bosses, and sabotage rival teams.

## The Core Concept

Code Arena breaks the traditional coding competition mold by splitting information and actions between two players on the same team. You cannot succeed alone. One player holds the logic, the other holds the execution. 

Each tournament consists of up to 3 teams, each containing exactly 2 members. Players must communicate verbally to bridge the gap between their screens.

---

## Tournament Workflow & Mechanics

The game is orchestrated by an **Admin Dashboard**, which controls the global timer, triggers phase transitions, and can pause/resume the entire session.

### Phase 1: Registration & Lobby (Setup)
1. **Tournament Creation:** The Admin creates a new tournament session.
2. **Player Entry:** Players log in using a specific **Team Code** and their **Player Name**. 
3. **Lobby Sync:** The WebSocket engine synchronizes the lobby. Once all 3 teams (6 players) are connected, the Admin initiates the game.

### Phase 2: Round 1 - Fractured Trials (R1A & R1B)
*   **The Split:** At the start of Round 1B, the system assigns roles: **Mage (Logic)** and **Warrior (Execution)**.
*   **Asymmetric Data:** The Mage receives the rules, constraints, and hints of a programming problem. The Warrior receives the test cases, data, and the input terminal.
*   **The Goal:** The Mage must verbally guide the Warrior to the correct output. Only the Warrior has the ability to type and submit the final answer.
*   **Scoring:** Teams earn Marks for correct answers, plus a Time Bonus for speed. Correct answers also reward Tokens.

### Phase 3: Round 2 - The Boss Raid (Co-op)
*   **Dual Core Health:** The Boss has two health bars: Logic HP (Mage's target) and Exec HP (Warrior's target).
*   **Mage Protocol:** The Mage must write actual Python code in a Monaco editor to compile the "Payload Script" and deal damage to the Logic Core.
*   **Warrior Protocol (Support):** The Warrior must solve rapid-fire "Cyber Decryption Terminals" (MCQ puzzles). Successfully solving these puzzles unlocks critical **Intel (Hints)** that appears on the Mage's screen to help them write their code.
*   **Boss Retaliation:** The Admin can manually trigger boss attacks, or the system can auto-trigger them. These attacks inflict visual and mechanical disruptions (e.g., blurring screens, dropping keystrokes).

### Phase 4: Round 3 - The Colosseum (PvP)
*   **Tactical Vectors:** The game shifts from PvE to PvP. Teams use the Tokens they accumulated in Rounds 1 & 2 to purchase and deploy Cyber Attacks against rival teams.
*   **The Arsenal:**
    *   **MEM_OVERRIDE (Memory Wipe):** Blurs the target team's screens.
    *   **FREQ_SCRAMBLE (Execution Halt):** Turns the target's screen grayscale and disables submission buttons temporarily.
    *   **SYSTEM_CRASH (Logic Bomb):** Creates a "Cursed Keymap" that randomly drops 40% of the target's keystrokes in the code editor, making it incredibly difficult to type.
    *   **DATA_SIPHON:** Steals tokens directly from a rival team.
*   **The Climax:** Teams must attempt to solve final coding challenges while defending against and recovering from these cyber attacks. The team with the highest combined Marks at the end of the global timer is crowned the Champion.

---

## Technical Architecture

### Frontend (React + Vite + Zustand)
*   **State Management:** `gameStore.ts` (Zustand) handles the heavy lifting of keeping local state synced with the Socket.io server.
*   **Editor:** `@monaco-editor/react` is used for in-game coding terminals, allowing us to hook into keystrokes for effects like the Logic Bomb.
*   **UI/UX:** Custom pixel-art styling, complex CSS animations, and `framer-motion` provide the immersive, chaotic cyber-punk feel.

### Backend (Node.js + Express + Socket.io + MongoDB)
*   **Game Engine:** Handles phase transitions, tournament state, and coordinates role assignments.
*   **Timer Engine:** A highly robust global timer that runs on the server, broadcasting `timer:update`, `timer:paused`, and `timer:resumed` heartbeats to ensure all clients are perfectly synchronized to the exact second.
*   **Socket Service:** Manages rooms (`tournament:[id]`, `team:[id]`, `player:[id]`) to selectively broadcast asymmetric data and targeted PvP attacks.

---

## How to Run Locally

1. **Prerequisites:** Node.js, MongoDB (running locally or via Atlas).
2. **Backend Setup:**
   ```bash
   cd server
   npm install
   npm start
   ```
3. **Frontend Setup:**
   ```bash
   cd client
   npm install
   npm run dev
   ```
4. **Access:**
   * Player Client: `http://localhost:5173`
   * Admin Dashboard: `http://localhost:5173/admin` (Use the admin password defined in your `.env` to log in).

Welcome to the Arena. Trust your partner, write clean code, and survive the chaos.
