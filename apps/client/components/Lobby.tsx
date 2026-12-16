import React, { useState } from "react";
import { Users, LogOut, Sparkles } from "lucide-react";
import { GameSnapshot } from "../hooks/useChausarGame";
import { getTeamLabel } from "./suitMeta";

interface LobbyProps {
    connectionStatus: "initial" | "connecting" | "connected" | "error";
    errorMessage: string | null;
    snapshot: GameSnapshot | null;
    sessionId?: string;
    onJoin: (playerName: string) => void;
    onLeave: () => void;
}

export function Lobby({
    connectionStatus,
    errorMessage,
    snapshot,
    sessionId,
    onJoin,
    onLeave,
}: LobbyProps) {
    const [playerName, setPlayerName] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onJoin(playerName.trim() || "Player");
    };

    const isSyncingState = connectionStatus === "connected" && !snapshot;
    const isWaitingRoom = connectionStatus === "connected" && snapshot?.currentStage === "waiting";

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl border border-emerald-400/20 bg-emerald-950/80 backdrop-blur-md p-6 sm:p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                    <div className="h-11 w-11 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
                        <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-white">Chausar</h1>
                        <p className="text-xs text-emerald-200/75">
                            4-Player Hidden-Trump Trick-Taking
                        </p>
                    </div>
                </div>

                {!isWaitingRoom ? (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="playerName"
                                className="block text-sm font-medium text-emerald-100 mb-1.5"
                            >
                                Display Name
                            </label>
                            <input
                                id="playerName"
                                type="text"
                                maxLength={20}
                                value={playerName}
                                onChange={(e) => setPlayerName(e.target.value)}
                                placeholder="Enter your name (e.g. Arjun)"
                                className="w-full rounded-xl border border-emerald-500/30 bg-emerald-900/50 px-4 py-2.5 text-sm text-white placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-amber-400"
                            />
                        </div>

                        {errorMessage && (
                            <div className="rounded-lg border border-rose-400/40 bg-rose-950/60 px-3 py-2 text-xs text-rose-200">
                                {errorMessage}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={connectionStatus === "connecting" || isSyncingState}
                            className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-semibold py-2.5 text-sm transition cursor-pointer"
                        >
                            {connectionStatus === "connecting"
                                ? "Connecting to Table..."
                                : isSyncingState
                                ? "Syncing Table State..."
                                : "Join Table"}
                        </button>
                    </form>
                ) : (
                    <div className="space-y-5">
                        <div className="flex items-center justify-between text-sm text-emerald-100">
                            <span className="inline-flex items-center gap-2 font-medium">
                                <Users className="w-4 h-4 text-amber-300" />
                                Waiting for Players
                            </span>
                            <span className="rounded-full bg-emerald-800/80 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                                {snapshot.players.length} / 4 Joined
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                            {[0, 1, 2, 3].map((seat) => {
                                const player = snapshot.players.find((p) => p.seatIndex === seat);
                                const isMe = player?.sessionId === sessionId;
                                return (
                                    <div
                                        key={seat}
                                        className={`rounded-xl border p-3 ${
                                            player
                                                ? isMe
                                                    ? "border-amber-400/60 bg-amber-400/10"
                                                    : "border-emerald-400/25 bg-emerald-900/50"
                                                : "border-dashed border-emerald-500/25 bg-emerald-950/40"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between text-[11px] text-emerald-300/75 mb-1">
                                            <span>Seat {seat + 1}</span>
                                            <span>{getTeamLabel(seat % 2)}</span>
                                        </div>
                                        <p className="text-sm font-semibold text-white truncate">
                                            {player ? `${player.name}${isMe ? " (You)" : ""}` : "Open Seat..."}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={onLeave}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/25 hover:bg-emerald-900/60 text-emerald-100 py-2 text-xs font-medium transition cursor-pointer"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            Leave Table
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
