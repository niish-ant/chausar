import React from "react";
import { Crown, Layers, Trophy } from "lucide-react";
import { PlayerSnapshot } from "../hooks/useChausarGame";
import { getTeamLabel } from "./suitMeta";

interface PlayerHudProps {
    player: PlayerSnapshot | null;
    relationLabel?: string;
    isLocal?: boolean;
}

export function PlayerHud({ player, relationLabel, isLocal = false }: PlayerHudProps) {
    if (!player) {
        return (
            <div className="rounded-xl border border-dashed border-emerald-500/20 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-300/50 text-center">
                Empty Seat
            </div>
        );
    }

    const turnRing = player.isTurn
        ? "ring-2 ring-amber-400 border-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.45)]"
        : "border-emerald-400/20";

    const teamPillClass =
        player.teamId === 0
            ? "bg-sky-500/20 text-sky-200 border-sky-400/30"
            : "bg-amber-500/20 text-amber-200 border-amber-400/30";

    return (
        <div
            className={`rounded-xl border bg-emerald-950/80 backdrop-blur-sm px-3.5 py-2.5 transition-all ${turnRing} ${
                isLocal ? "min-w-[210px]" : "w-44 sm:w-48"
            }`}
        >
            <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-white truncate">
                            {player.name}
                        </span>
                        {isLocal && (
                            <span className="text-[10px] font-semibold text-amber-300">(You)</span>
                        )}
                    </div>
                    {relationLabel && (
                        <p className="text-[10px] uppercase tracking-wider text-emerald-300/70">
                            {relationLabel}
                        </p>
                    )}
                </div>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${teamPillClass}`}>
                    {getTeamLabel(player.teamId)}
                </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs text-emerald-100/85">
                <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1" title="Cards remaining">
                        <Layers className="w-3.5 h-3.5 text-emerald-300" />
                        {player.cardCount}
                    </span>
                    <span className="inline-flex items-center gap-1" title="Tricks won">
                        <Trophy className="w-3.5 h-3.5 text-amber-300" />
                        {player.tricksWon}
                    </span>
                </div>

                <div className="flex items-center gap-1">
                    {player.isDealer && (
                        <span
                            title="Dealer"
                            className="rounded bg-slate-700/80 border border-slate-400/30 px-1.5 py-0.5 text-[10px] font-bold text-slate-100"
                        >
                            D
                        </span>
                    )}
                    {player.isTrumpCaller && (
                        <span
                            title="Trump Caller"
                            className="inline-flex items-center gap-0.5 rounded bg-amber-500/20 border border-amber-400/40 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200"
                        >
                            <Crown className="w-2.5 h-2.5" />
                            Caller
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
