/**
 * TO RUN THIS ON YOUR LOCAL MACHINE:
 * 1. Ensure you have Node.js installed.
 * 2. In a new folder, create this file as server.js
 * 3. Run: npm init -y
 * 4. Run: npm install express socket.io
 * 5. Run: node server.js
 * 6. Find your local IP (ipconfig / ifconfig) and share it with players.
 */

import express from "express";
import http from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Serve static files from 'dist' or 'build' (where your React app lives)
app.use(express.static(path.join(__dirname, "dist")));

// Friendly message for the root path if "dist" index.html isn't found or for direct API checks
app.get("/", (req, res) => {
  res.send(`
    <html>
      <body style="font-family: sans-serif; text-align: center; padding: 50px; background: #0f172a; color: white;">
        <h1>🔥 QUICKBUZZ SERVER IS RUNNING</h1>
        <p>This is the backend server on port 3000.</p>
        <p>To use the app, please go to the Frontend URL (usually port 5173).</p>
        <p>Example: <a href="http://${req.hostname}:5173" style="color: #ef4444;">http://${req.hostname}:5173</a></p>
      </body>
    </html>
  `);
});

let appState = {
  currentWinner: null,
  buzzQueue: [],
  isLocked: false,
  registrationOpen: true,
  teams: [],
};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Send initial state to the newly connected client
  socket.emit("stateUpdate", appState);

  // ... (previous event handlers for registerTeam, selectParticipant, deleteTeam, resetTeamParticipant are fine)

  socket.on("registerTeam", (team) => {
    if (!appState.registrationOpen) {
      console.log(
        `Registration blocked for Team: ${team.name} (Registration Closed)`,
      );
      return;
    }
    const exists = appState.teams.find((t) => t.name === team.name);
    if (!exists) {
      // Initialize with no active participant
      team.activeParticipant = null;
      appState.teams.push(team);
      console.log(`Team Registered: ${team.name}`);
      io.emit("stateUpdate", appState);
    }
  });

  socket.on("toggleRegistration", (isOpen) => {
    appState.registrationOpen = isOpen;
    console.log(`Registration ${isOpen ? "OPENED" : "CLOSED"} by Host`);
    io.emit("stateUpdate", appState);
  });

  socket.on("selectParticipant", (data) => {
    const team = appState.teams.find((t) => t.name === data.teamName);
    if (team) {
      team.activeParticipant = data.participantName;
      io.emit("stateUpdate", appState);
    }
  });

  socket.on("deleteTeam", (teamId) => {
    appState.teams = appState.teams.filter((t) => t.id !== teamId);
    console.log(`Team Deleted: ${teamId}`);
    io.emit("stateUpdate", appState);
    io.emit("teamDeleted", teamId);
  });

  socket.on("resetTeamParticipant", (teamId) => {
    const team = appState.teams.find((t) => t.id === teamId);
    if (team) {
      team.activeParticipant = null;
      io.emit("stateUpdate", appState);
    }
  });

  socket.on("buzz", (data) => {
    // New Logic: Check if team already in queue and optional limit (e.g. 6)
    const alreadyBuzzed = appState.buzzQueue.some(
      (b) => b.teamName === data.teamName,
    );

    if (!alreadyBuzzed && !appState.isLocked && appState.buzzQueue.length < 6) {
      const newBuzz = {
        teamName: data.teamName,
        participantName: data.participantName,
        timestamp: Date.now(),
      };

      appState.buzzQueue.push(newBuzz);

      // Update currentWinner for clients that might rely on it (it's just the first one)
      appState.currentWinner = appState.buzzQueue[0];

      console.log(
        `BUZZ: ${data.teamName} by ${data.participantName} (Rank: ${appState.buzzQueue.length})`,
      );

      io.emit("stateUpdate", appState);

      // We still emit winnerDeclared for the FIRST winner only, to trigger effects if needed
      if (appState.buzzQueue.length === 1) {
        io.emit("winnerDeclared", newBuzz);
      }
    }
  });

  socket.on("reset", () => {
    console.log("Buzzer system reset by Host");
    appState.isLocked = false;
    appState.currentWinner = null;
    appState.buzzQueue = [];
    io.emit("stateUpdate", appState);
    io.emit("resetBuzzer");
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log("-------------------------------------------");
  console.log(`🔥 QUICKBUZZ SERVER RUNNING`);
  console.log(`📡 LAN URL: http://0.0.0.0:${PORT}`);
  console.log(`💡 Connect players via your local IP address.`);
  console.log("-------------------------------------------");
});
