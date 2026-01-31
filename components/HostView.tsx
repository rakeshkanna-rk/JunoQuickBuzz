import React from "react";
import { AppState } from "../types";

interface Props {
  appState: AppState;
  onReset: () => void;
  onDeleteTeam: (teamId: string) => void;
  onResetParticipant: (teamId: string) => void;
  onToggleRegistration: (isOpen: boolean) => void;
}

const HostView: React.FC<Props> = ({
  appState,
  onReset,
  onDeleteTeam,
  onResetParticipant,
  onToggleRegistration,
}) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-700">
      <div className="glass-card p-10 shadow-2xl">
        <h2 className="label-gold mb-8 text-center">Live Buzzer Queue</h2>

        {appState.buzzQueue && appState.buzzQueue.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {appState.buzzQueue.slice(0, 6).map((buzz, index) => (
              <div
                key={`${buzz.teamName}-${buzz.timestamp}`}
                className={`
                    relative p-6 rounded-2xl border flex flex-col items-center justify-center overflow-hidden
                    ${
                      index === 0
                        ? "bg-green-500/10 border-green-500/50 shadow-green-900/20 shadow-xl scale-105 z-10"
                        : "bg-slate-800/50 border-slate-700"
                    }
                `}
              >
                <div className="absolute top-0 right-0 p-3">
                  <span
                    className={`text-4xl font-black opacity-20 ${index === 0 ? "text-green-500" : "text-slate-500"}`}
                  >
                    #{index + 1}
                  </span>
                </div>

                {index === 0 && (
                  <div className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider bg-green-500 text-black px-2 py-0.5 rounded-full">
                    First!
                  </div>
                )}

                <div className="text-2xl font-extrabold gold-gradient-text tracking-tight text-center uppercase mb-1">
                  {buzz.teamName}
                </div>
                <div className="text-sm font-medium text-white/70 uppercase tracking-widest text-center">
                  {buzz.participantName}
                </div>
                <div className="flex flex-col items-center gap-1 mt-4">
                  <div className="text-white font-bold text-[11px] tracking-widest px-4 py-1.5 bg-white/10 rounded-full border border-white/5">
                    {new Date(buzz.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      // @ts-ignore
                      fractionalSecondDigits: 2,
                      hour12: true,
                    })}
                  </div>
                  <div className="text-gold/40 text-[8px] font-bold tracking-[0.2em] uppercase">
                    Absolute Press Time
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 space-y-4 text-center">
            <div className="text-6xl font-black text-slate-800 opacity-50 tracking-tighter">
              WAITING...
            </div>
            <p className="text-slate-500 font-medium">
              All buzzers are active. First 6 will appear here.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <button
          onClick={onReset}
          className="w-full gold-button py-6 rounded-2xl shadow-xl active:scale-95 text-xl font-black tracking-widest uppercase"
        >
          Reset Buzzer
        </button>

        <div className="glass-card p-8 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex flex-col">
            <span className="label-gold mb-2">Registration</span>
            <div className="flex items-center gap-2">
              <div
                className={`w-3 h-3 rounded-full ${appState.registrationOpen ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" : "bg-red-500"}`}
              ></div>
              <span
                className={`text-2xl font-black uppercase tracking-tighter ${appState.registrationOpen ? "text-green-500" : "text-red-500"}`}
              >
                {appState.registrationOpen ? "ACTIVE" : "CLOSED"}
              </span>
            </div>
          </div>

          <button
            onClick={() => onToggleRegistration(!appState.registrationOpen)}
            className={`px-8 py-3 rounded-xl font-bold uppercase tracking-widest transition-all ${
              appState.registrationOpen
                ? "bg-red-900/20 text-red-500 border border-red-900/40 hover:bg-red-900/40"
                : "bg-green-900/20 text-green-500 border border-green-900/40 hover:bg-green-900/40"
            }`}
          >
            {appState.registrationOpen
              ? "Close Registration"
              : "Open Registration"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="glass-card p-6 flex justify-between items-center bg-white/[0.02]">
            <span className="label-gold">Total Teams</span>
            <span className="text-2xl font-extrabold gold-text">
              {appState.teams.length || 0}
            </span>
          </div>
          <div className="glass-card p-6 flex justify-between items-center bg-white/[0.02]">
            <span className="label-gold">Status</span>
            <span
              className={`text-xs font-bold uppercase tracking-widest ${appState.isLocked ? "text-red-500" : "text-green-500"}`}
            >
              {appState.isLocked ? "Locked" : "Active"}
            </span>
          </div>
        </div>

        <div className="mt-10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.05] pb-4">
            <h3 className="text-xl font-extrabold text-white/50 uppercase tracking-tight">
              Teams
            </h3>
            <span className="label-gold opacity-40">Management</span>
          </div>
          {appState.teams.length === 0 ? (
            <div className="text-slate-500 text-center py-8 italic">
              No teams registered yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {appState.teams.map((team) => (
                <div key={team.id} className="glass-card p-6 border-white/5">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-extrabold text-xl text-white tracking-tight uppercase">
                      {team.name}
                    </h4>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onResetParticipant(team.id)}
                        title="Reset Active Player"
                        className="p-2 bg-white/5 hover:bg-gold/20 text-white/40 hover:text-gold rounded-lg transition-all flex items-center justify-center"
                      >
                        <span className="material-icons !text-lg">refresh</span>
                      </button>
                      <button
                        onClick={() => onDeleteTeam(team.id)}
                        title="Delete Team"
                        className="p-2 bg-red-900/10 hover:bg-red-500/20 text-red-500/60 hover:text-red-500 rounded-lg transition-all flex items-center justify-center border border-red-500/10"
                      >
                        <span className="material-icons !text-lg">
                          delete_outline
                        </span>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {team.participants.map((p, idx) => {
                      const isActive = team.activeParticipant === p;
                      return (
                        <span
                          key={idx}
                          className={`
                                                px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-[0.1em] border transition-all
                                                ${
                                                  isActive
                                                    ? "bg-[var(--gold)] text-[var(--bg-deep)] border-[var(--gold-light)] shadow-lg shadow-gold/30"
                                                    : "bg-white/5 text-white/30 border-white/5"
                                                }
                                            `}
                        >
                          {p}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HostView;
