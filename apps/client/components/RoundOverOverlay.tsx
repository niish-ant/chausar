import React from "react";
import { RotateCcw, Trophy } from "lucide-react";
import { PlayerSnapshot } from "../hooks/useChausarGame";
import { getTeamLabel } from "./suitMeta";

interface RoundOverOverlayProps {
    isOpen: boolean;
    winningTeam: number;
    myTeamId: number;
    team0Tricks: number;
    team1Tricks: number;
    players: PlayerSnapshot[];
    onPlayAgain: () => void;
}

export function RoundOverOverlay({
    isOpen,
    winningTeam,
    myTeamId,
    team0Tricks,
    team1Tricks,
    players,
    onPlayAgain,
}: RoundOverOverlayProps) {
    if (!isOpen) return null;

    const didWin = winningTeam === myTeamId;
    const winningLabel = getTeamLabel(winningTeam);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-2xl border border-amber-400/40 bg-emerald-950/95 p-6 shadow-2xl text-center">
                <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
                    <Trophy className="w-6 h-6" />
                </div>

                <h2 className="text-2xl font-bold text-white">
                    {winningLabel} Wins the Round!
                </h2>
                <p
                    className={`text-sm font-medium mt-1 ${
                        didWin ? "text-emerald-300" : "text-amber-200/80"
                    }`}
                >
                    {didWin ? "Victory for your team!" : "Better luck next round!"}
                </p>

                <div className="grid grid-cols-2 gap-3 my-5">
                    <div
                        className={`rounded-xl border p-3 ${
                            winningTeam === 0
                                ? "border-amber-400/60 bg-amber-400/10"
                                : "border-emerald-400/20 bg-emerald-900/40"
                        }`}
                    >
                        <p className="text-xs text-emerald-200/80">
                            Team A {myTeamId === 0 ? "(You)" : ""}
                        </p>
                        <p className="text-2xl font-bold text-white mt-0.5">{team0Tricks}</p>
                        <p className="text-[11px] text-emerald-300/70">tricks</p>
                    </div>
                    <div
                        className={`rounded-xl border p-3 ${
                            winningTeam === 1
                                ? "border-amber-400/60 bg-amber-400/10"
                                : "border-emerald-400/20 bg-emerald-900/40"
                        }`}
                    >
                        <p className="text-xs text-emerald-200/80">
                            Team B {myTeamId === 1 ? "(You)" : ""}
                        </p>
                        <p className="text-2xl font-bold text-white mt-0.5">{team1Tricks}</p>
                        <p className="text-[11px] text-emerald-300/70">tricks</p>
                    </div>
                </div>

                <div className="rounded-xl border border-emerald-400/15 bg-emerald-900/30 p-3 mb-5 text-left space-y-1.5">
                    {players.map((p) => (
                        <div key={p.sessionId} className="flex items-center justify-between text-xs">
                            <span className="text-emerald-100">
                                {p.name}{" "}
                                <span className="text-emerald-300/60">({getTeamLabel(p.teamId)})</span>
                            </span>
                            <span className="font-semibold text-amber-300">
                                {p.tricksWon} tricks
                            </span>
                        </div>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={onPlayAgain}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold py-2.5 text-sm transition cursor-pointer"
                >
                    <RotateCcw className="w-4 h-4" />
                    Play Again
                </button>
            </div>
        </div>
    );
}
