import React from "react";
import { Team, AppState } from "../types";

interface Props {
  team: Team;
  participant: string;
  appState: AppState;
  onBuzz: () => void;
  onReSelect: () => void;
}

const TeamView: React.FC<Props> = ({
  team,
  participant,
  appState,
  onBuzz,
  onReSelect,
}) => {
  // Check if this team has buzzed
  const myBuzzIndex = appState.buzzQueue
    ? appState.buzzQueue.findIndex(
        (b) => b.teamName === team.name && b.participantName === participant,
      )
    : -1;
  const isBuzzed = myBuzzIndex !== -1;
  const rank = myBuzzIndex + 1;

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault(); // Prevent scrolling
        if (!isBuzzed && !appState.isLocked) {
          onBuzz();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBuzzed, appState.isLocked, onBuzz]);

  return (
    <div className="font-poppins flex flex-col items-center justify-between flex-grow animate-in zoom-in-95 duration-300">
      <div className="w-full flex justify-between items-center mb-4">
        <div className="flex flex-col">
          <span className="label-gold mb-1">Team</span>
          <span className="text-2xl font-extrabold gold-text uppercase tracking-tight">
            {team.name}
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span className="label-gold mb-1">Player</span>
          <span className="text-2xl font-extrabold text-white uppercase tracking-tight">
            {participant}
          </span>
        </div>
      </div>

      <button
        onClick={onReSelect}
        className="mb-10 text-[10px] font-bold bg-white/[0.05] hover:bg-white/[0.1] px-5 py-2 rounded-full border border-white/[0.05] text-white/50 hover:text-gold transition-all tracking-widest uppercase"
      >
        Change Participant
      </button>

      <div className="flex-grow flex items-center justify-center w-full max-w-sm mx-auto">
        <button
          disabled={isBuzzed || appState.isLocked}
          onClick={onBuzz}
          className={`
            w-64 h-64 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all buzzer-glow border-8
            ${
              isBuzzed
                ? rank === 1
                  ? "bg-green-600 border-green-400 shadow-green-900/50 scale-110"
                  : "bg-slate-800 border-slate-700 scale-95 opacity-80"
                : appState.isLocked
                  ? "bg-slate-900 border-slate-800 grayscale cursor-not-allowed opacity-50"
                  : "bg-red-600 border-red-400 shadow-red-900/50 hover:bg-red-500 hover:scale-105 active:scale-95 cursor-pointer text-white"
            }
          `}
        >
          {isBuzzed ? (
            <>
              <span className="text-6xl font-black">
                {rank === 1 ? "1st!" : `#${rank}`}
              </span>
              <span className="text-sm font-bold uppercase tracking-widest mt-2">
                Buzzed
              </span>
            </>
          ) : (
            <span className="text-4xl font-black">
              {appState.isLocked ? "LOCKED" : "BUZZ"}
            </span>
          )}
        </button>
      </div>

      <div className="mt-8 text-center h-16 flex items-center justify-center">
        {isBuzzed && rank === 1 && (
          <div className="winner-flash text-green-500 text-xl font-bold tracking-tight uppercase italic">
            Your Turn to Answer!
          </div>
        )}
        {isBuzzed && rank > 1 && (
          <div className="text-slate-400 font-bold">
            You are #{rank} in line.
          </div>
        )}
        {!isBuzzed && !appState.isLocked && (
          <div className="text-slate-400 font-medium animate-pulse">
            GET READY...
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamView;
