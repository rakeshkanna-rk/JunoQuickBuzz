import React, { useState, useEffect, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { Routes, Route } from "react-router-dom";
import { ViewMode, Team, BuzzEvent, AppState } from "./types";
import RegistrationForm from "./components/RegistrationForm";
import TeamView from "./components/TeamView";
import HostView from "./components/HostView";

const LiveClock: React.FC = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="text-[var(--gold)] font-mono text-sm tracking-widest bg-white/5 px-4 py-2 rounded-xl border border-white/5">
      {time.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      })}
    </div>
  );
};

// --- USER APP (Route: /) ---
const UserApp: React.FC<{
  socket: Socket | null;
  appState: AppState;
  connected: boolean;
}> = ({ socket, appState, connected }) => {
  const [view, setView] = useState<ViewMode>(() => {
    return (
      (localStorage.getItem("qb_view") as ViewMode) || ViewMode.REGISTRATION
    );
  });
  const [teamInfo, setTeamInfo] = useState<Team | null>(() => {
    const saved = localStorage.getItem("qb_team");
    return saved ? JSON.parse(saved) : null;
  });
  const [selectedParticipant, setSelectedParticipant] = useState<string | null>(
    () => localStorage.getItem("qb_participant"),
  );

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem("qb_view", view);
    if (teamInfo) localStorage.setItem("qb_team", JSON.stringify(teamInfo));
    if (selectedParticipant) {
      localStorage.setItem("qb_participant", selectedParticipant);
    } else {
      localStorage.removeItem("qb_participant");
    }
  }, [view, teamInfo, selectedParticipant]);

  // Re-sync with server on connect or refresh if we have saved info
  useEffect(() => {
    if (socket && teamInfo) {
      socket.emit("registerTeam", teamInfo);
      if (selectedParticipant) {
        socket.emit("selectParticipant", {
          teamName: teamInfo.name,
          participantName: selectedParticipant,
        });
      }

      // Listen for team deletion from host
      socket.on("teamDeleted", (deletedId: string) => {
        if (teamInfo.id === deletedId) {
          localStorage.clear();
          setTeamInfo(null);
          setSelectedParticipant(null);
          setView(ViewMode.REGISTRATION);
          alert("Your team has been removed by the host.");
        }
      });

      return () => {
        socket.off("teamDeleted");
      };
    }
  }, [socket, teamInfo, selectedParticipant]);

  const handleRegister = useCallback(
    (team: Team) => {
      setTeamInfo(team);
      setView(ViewMode.PLAYER_SELECTION);
      if (socket) {
        socket.emit("registerTeam", team);
      }
    },
    [socket],
  );

  const handleBuzz = useCallback(() => {
    if (!teamInfo || !selectedParticipant || appState.isLocked) return;

    if (socket) {
      socket.emit("buzz", {
        teamName: teamInfo.name,
        participantName: selectedParticipant,
      });
    }
  }, [teamInfo, selectedParticipant, appState.isLocked, socket]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 min-h-screen flex flex-col">
      <header className="flex flex-col items-center gap-6 mb-12">
        <div className="flex flex-col items-center">
          <img src="./assets/NavbarLogo.png" alt="logo" className="h-[55px]" />
          <p className="text-[var(--gold-light)] text-[10px] mt-2 uppercase tracking-[0.4em] font-semibold">
            Quiz System by Juno
          </p>
        </div>
        <LiveClock />
      </header>

      <main className="flex-grow flex flex-col">
        {view === ViewMode.REGISTRATION && (
          <RegistrationForm
            onRegister={handleRegister}
            registrationOpen={appState.registrationOpen}
          />
        )}

        {view === ViewMode.PLAYER_SELECTION && teamInfo && (
          <div className="flex flex-col items-center justify-center flex-grow space-y-8 animate-in fade-in duration-500">
            <h2 className="text-3xl font-extrabold text-center uppercase tracking-tight mb-4">
              Who is buzzing for{" "}
              <span className="gold-gradient-text">{teamInfo.name}</span>?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              {teamInfo.participants.map((p, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setSelectedParticipant(p);
                    setView(ViewMode.BUZZER);
                    if (socket && teamInfo) {
                      socket.emit("selectParticipant", {
                        teamName: teamInfo.name,
                        participantName: p,
                      });
                    }
                  }}
                  className="glass-card bg-white/[0.03] hover:bg-white/[0.08] border-white/5 hover:border-gold/40 p-8 rounded-2xl text-xl font-bold transition-all transform hover:scale-[1.02] active:scale-95 text-white"
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="text-xs text-slate-500 hover:text-slate-300 underline mt-4"
            >
              Reset & Register New Team
            </button>
          </div>
        )}

        {view === ViewMode.BUZZER && teamInfo && selectedParticipant && (
          <TeamView
            team={teamInfo}
            participant={selectedParticipant}
            appState={appState}
            onBuzz={handleBuzz}
            onReSelect={() => {
              if (socket && teamInfo) {
                socket.emit("selectParticipant", {
                  teamName: teamInfo.name,
                  participantName: null, // Clear selection
                });
              }
              setView(ViewMode.PLAYER_SELECTION);
            }}
          />
        )}
      </main>

      <footer className="mt-8 pt-4 border-t border-slate-900 text-center text-slate-600 text-xs">
        System Status:{" "}
        {connected ? (
          <span className="text-green-500">Connected to LAN Hub</span>
        ) : (
          <span className="text-yellow-500">Disconnected (Local Mode)</span>
        )}
      </footer>
    </div>
  );
};

// --- HOST APP (Route: /host) ---
const HostApp: React.FC<{ socket: Socket | null; appState: AppState }> = ({
  socket,
  appState,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "admin@123") {
      setIsAuthenticated(true);
      setError("");
    } else {
      setError("Incorrect password");
    }
  };

  const handleReset = useCallback(() => {
    if (socket) socket.emit("reset");
  }, [socket]);

  const handleDeleteTeam = useCallback(
    (teamId: string) => {
      if (socket) {
        if (confirm("Are you sure you want to delete this team?")) {
          socket.emit("deleteTeam", teamId);
        }
      }
    },
    [socket],
  );

  const handleResetParticipant = useCallback(
    (teamId: string) => {
      if (socket) {
        socket.emit("resetTeamParticipant", teamId);
      }
    },
    [socket],
  );

  const handleToggleRegistration = useCallback(
    (isOpen: boolean) => {
      if (socket) {
        socket.emit("toggleRegistration", isOpen);
      }
    },
    [socket],
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-slate-900 p-8 rounded-3xl shadow-2xl max-w-md w-full border border-slate-800">
          <h2 className="text-2xl font-black text-center mb-6 text-white uppercase tracking-widest">
            Host Access
          </h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Admin Password"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-red-500 transition-all font-mono"
              />
              {error && (
                <p className="text-red-500 text-xs mt-2 font-bold">{error}</p>
              )}
            </div>
            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-4 rounded-xl shadow-lg uppercase tracking-widest"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 min-h-screen flex flex-col">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tighter flex items-center gap-2">
            <span className="bg-[var(--gold)] text-[var(--bg-deep)] px-3 py-1 rounded-lg">
              HOST
            </span>
            <span className="gold-text">PANEL</span>
          </h1>
        </div>
        <LiveClock />
      </header>
      <HostView
        appState={appState}
        onReset={handleReset}
        onDeleteTeam={handleDeleteTeam}
        onResetParticipant={handleResetParticipant}
        onToggleRegistration={handleToggleRegistration}
      />
    </div>
  );
};

// --- MAIN WRAPPER (Data Layer) ---
const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    currentWinner: null,
    buzzQueue: [],
    isLocked: false,
    teams: [],
    registrationOpen: true,
  });
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const socketUrl = `${window.location.protocol}//${window.location.hostname}:3000`;
    console.log(`Connecting to socket at: ${socketUrl}`);

    const s = io(socketUrl);
    setSocket(s);

    s.on("stateUpdate", (newState: AppState) => setAppState(newState));

    // We rely on stateUpdate for queue management now
    s.on("winnerDeclared", (winner: BuzzEvent) => {
      // Optional: Play sound or visual effect for first winner
    });

    s.on("resetBuzzer", () => {
      setAppState((prev) => ({
        ...prev,
        currentWinner: null,
        buzzQueue: [],
        isLocked: false,
      }));
    });

    return () => {
      s.disconnect();
    };
  }, []);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <UserApp
            socket={socket}
            appState={appState}
            connected={!!socket?.connected}
          />
        }
      />
      <Route
        path="/host"
        element={<HostApp socket={socket} appState={appState} />}
      />
    </Routes>
  );
};

export default App;
