import React from "react";
import { Eye, Lock } from "lucide-react";
import { canRevealTrump } from "@repo/game-core";
import { CardSnapshot, SeatPosition, TrickCardSnapshot } from "../hooks/useChausarGame";
import { PlayingCard } from "./PlayingCard";
import { getSuitMeta } from "./suitMeta";

interface CenterFieldProps {
    currentStage: string;
    currentTrick: TrickCardSnapshot[];
    leadSuit: string;
    trumpSuit: string;
    trumpCard: CardSnapshot | null;
    isTrumpRevealed: boolean;
    isTrumpCaller: boolean;
    isMyTurn: boolean;
    hand: CardSnapshot[];
    lastTrickWinnerName: string | null;
    activeTurnName: string | null;
    onRevealTrump: () => void;
}

const SLOT_POSITIONS: Record<SeatPosition, string> = {
    top: "col-start-2 row-start-1 justify-self-center self-end",
    left: "col-start-1 row-start-2 justify-self-end self-center",
    right: "col-start-3 row-start-2 justify-self-start self-center",
    bottom: "col-start-2 row-start-3 justify-self-center self-start",
};

export function CenterField({
    currentStage,
    currentTrick,
    leadSuit,
    trumpSuit,
    trumpCard,
    isTrumpRevealed,
    isTrumpCaller,
    isMyTurn,
    hand,
    lastTrickWinnerName,
    activeTurnName,
    onRevealTrump,
}: CenterFieldProps) {
    const showRevealButton =
        currentStage === "playing" &&
        currentTrick.length < 4 &&
        canRevealTrump(hand, leadSuit, isTrumpRevealed, isMyTurn);

    const trumpMeta = getSuitMeta(trumpSuit);
    const leadMeta = getSuitMeta(leadSuit);
    const isResolving = currentStage === "playing" && currentTrick.length === 4;

    const cardByPosition = (pos: SeatPosition): TrickCardSnapshot | undefined =>
        currentTrick.find((tc) => tc.position === pos);

    return (
        <div className="relative flex flex-col items-center justify-center gap-4 w-full max-w-xl">
            {/* Status / Turn & Lead Pill */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                {leadMeta && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-950/75 px-3 py-1 font-medium text-emerald-100">
                        Lead:
                        <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 font-bold">
                            <span className={leadMeta.textColorClass}>{leadMeta.symbol}</span>
                            <span className="text-slate-900">{leadMeta.label}</span>
                        </span>
                    </span>
                )}

                <span className="rounded-full border border-emerald-400/25 bg-emerald-950/70 px-3 py-1 font-medium text-emerald-100">
                    {isResolving
                        ? "Resolving trick..."
                        : isMyTurn
                        ? "Your Turn"
                        : activeTurnName
                        ? `${activeTurnName}'s Turn`
                        : "Waiting..."}
                </span>

                {lastTrickWinnerName && currentTrick.length < 4 && (
                    <span className="rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 text-amber-200">
                        Last trick: {lastTrickWinnerName}
                    </span>
                )}
            </div>

            {/* Trick Arena + Flipped Trump Card Widget */}
            <div className="relative w-full rounded-3xl border border-emerald-400/20 bg-emerald-900/35 backdrop-blur-sm p-4 sm:p-6 shadow-inner flex flex-col sm:flex-row items-center justify-center gap-5">
                {/* 4-Seat Cross Trick Display */}
                <div className="grid grid-cols-3 grid-rows-3 gap-2 sm:gap-3 w-56 h-60 sm:w-64 sm:h-68 items-center justify-items-center">
                    {(["top", "left", "right", "bottom"] as SeatPosition[]).map((pos) => {
                        const played = cardByPosition(pos);
                        return (
                            <div key={pos} className={SLOT_POSITIONS[pos]}>
                                {played ? (
                                    <PlayingCard card={played.card} size="sm" />
                                ) : (
                                    <div className="w-14 h-20 rounded-lg border border-dashed border-emerald-400/20 bg-emerald-950/25" />
                                )}
                            </div>
                        );
                    })}
                    <div className="col-start-2 row-start-2 flex items-center justify-center text-[11px] uppercase tracking-widest text-emerald-300/45 font-semibold">
                        Trick
                    </div>
                </div>

                {/* Flipped Trump Card + Reveal Button */}
                <div className="flex flex-col items-center gap-2 sm:border-l sm:border-emerald-400/15 sm:pl-5 max-w-[170px] text-center">
                    <span className="text-[11px] uppercase tracking-wider font-semibold text-emerald-200/75">
                        Trump Card
                    </span>

                    {isTrumpRevealed && trumpCard ? (
                        <div className="ring-2 ring-amber-400 rounded-lg shadow-[0_0_18px_rgba(251,191,36,0.4)]">
                            <PlayingCard card={trumpCard} size="sm" />
                        </div>
                    ) : isTrumpRevealed && trumpMeta ? (
                        <div className="w-14 h-20 rounded-lg border-2 border-amber-400 bg-amber-50 shadow-[0_0_18px_rgba(251,191,36,0.4)] flex flex-col items-center justify-center gap-0.5">
                            <span className={`text-2xl leading-none ${trumpMeta.textColorClass}`}>
                                {trumpMeta.symbol}
                            </span>
                            <span className="text-[9px] font-bold uppercase text-slate-800">
                                {trumpMeta.label}
                            </span>
                        </div>
                    ) : (
                        <PlayingCard faceDown size="sm" title="Hidden Trump Card" />
                    )}

                    {isTrumpRevealed && trumpMeta ? (
                        <span className="text-[11px] font-semibold text-amber-200">
                            {trumpMeta.symbol} {trumpMeta.label} (Returned to caller)
                        </span>
                    ) : isTrumpCaller && trumpCard && trumpMeta ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                            <Lock className="w-3 h-3 shrink-0" />
                            {trumpCard.name} {trumpMeta.symbol} ({trumpMeta.label})
                        </span>
                    ) : (
                        <span className="text-[11px] text-emerald-200/60">Hidden & Locked</span>
                    )}

                    {showRevealButton && (
                        <button
                            type="button"
                            onClick={onRevealTrump}
                            className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs px-3 py-1.5 shadow-lg transition cursor-pointer"
                        >
                            <Eye className="w-3.5 h-3.5" />
                            Reveal Trump
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
