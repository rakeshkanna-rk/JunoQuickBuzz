import React, { useState } from "react";
import { Team } from "../types";

interface Props {
  onRegister: (team: Team) => void;
}

const RegistrationForm: React.FC<Props & { registrationOpen?: boolean }> = ({
  onRegister,
  registrationOpen = true,
}) => {
  const [teamName, setTeamName] = useState("");
  const [participants, setParticipants] = useState(["", "", "", ""]);

  const handleParticipantChange = (index: number, value: string) => {
    const newParticipants = [...participants];
    newParticipants[index] = value;
    setParticipants(newParticipants);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const activeParticipants = participants.filter((p) => p.trim() !== "");
    if (teamName.trim() && activeParticipants.length > 0) {
      onRegister({
        id: Math.random().toString(36).substr(2, 9),
        name: teamName,
        participants: activeParticipants,
      });
    }
  };

  if (!registrationOpen) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 p-12 rounded-3xl shadow-2xl max-w-lg mx-auto w-full text-center animate-in fade-in duration-500">
        <div className="w-20 h-20 bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20">
          <span className="material-icons text-red-500 !text-4xl">lock</span>
        </div>
        <h2 className="text-3xl font-black mb-2 text-white uppercase tracking-tighter">
          Registration Closed
        </h2>
        <p className="text-slate-400 font-medium">
          The host has closed registrations for this event. Existing teams can
          still buzz!
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-10 max-w-lg mx-auto w-full animate-in slide-in-from-bottom-10 duration-700 shadow-[0_40px_100px_rgba(0,0,0,0.6)]">
      <h2 className="text-3xl font-extrabold mb-8 text-center gold-gradient-text uppercase tracking-tight">
        Team Registration
      </h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="label-gold ml-1">College / Team Name</label>
          <input
            required
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            className="w-full input-field font-semibold placeholder:text-white/10"
            placeholder="e.g., TECH KNIGHTS"
          />
        </div>

        <div className="space-y-4">
          <label className="label-gold ml-1">Participant Names (4)</label>
          {participants.map((p, i) => (
            <input
              key={i}
              type="text"
              value={p}
              onChange={(e) => handleParticipantChange(i, e.target.value)}
              className="w-full input-field font-semibold placeholder:text-white/10"
              placeholder={`PARTICIPANT ${i + 1}`}
            />
          ))}
        </div>

        <button
          type="submit"
          className="w-full gold-button py-4 rounded-xl shadow-lg active:scale-[0.98] transition-all text-lg font-bold tracking-widest"
        >
          JOIN EVENT
        </button>
      </form>
    </div>
  );
};

export default RegistrationForm;
