export interface Team {
  id: string;
  name: string;
  participants: string[];
  activeParticipant?: string | null;
}

export interface BuzzEvent {
  teamName: string;
  participantName: string;
  timestamp: number;
}

export interface AppState {
  currentWinner: BuzzEvent | null; // Kept for backward compatibility if needed, but we'll use queue mainly
  buzzQueue: BuzzEvent[]; // New queue for multiple buzzers
  isLocked: boolean;
  registrationOpen: boolean; // Add this
  teams: Team[];
}

export enum ViewMode {
  REGISTRATION = "registration",
  PLAYER_SELECTION = "player_selection",
  BUZZER = "buzzer",
  HOST = "host",
}
