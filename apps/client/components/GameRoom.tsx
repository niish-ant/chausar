import React from "react";
import { LogOut } from "lucide-react";
import { GameSnapshot } from "../hooks/useChausarGame";
import { CenterField } from "./CenterField";
import { Hand } from "./Hand";
import { PlayerHud } from "./PlayerHud";
import { RoundOverOverlay } from "./RoundOverOverlay";
import { getSuitMeta } from "./suitMeta";
import { TrumpSelectionModal } from "./TrumpSelectionModal";

interface GameRoomProps {
    snapshot: GameSnapshot;
    onSelectTrump: (cardIndex: number) => void;
    onRevealTrump: () => void;
    onPlayCard: (cardIndex: number) => void;
    onPlayAgain: () => void;
    onLeave: () => void;
}

export function GameRoom({
    snapshot,
    onSelectTrump,
    onRevealTrump,
    onPlayCard,
    onPlayAgain,
    onLeave,
}: GameRoomProps) {
    const me = snapshot.seats.bottom;
    const myTeamId = me?.teamId ?? 0;
    const isMyTurn = Boolean(me?.isTurn);
    const isTrumpCaller = Boolean(me?.isTrumpCaller);
    const caller = snapshot.players.find((p) => p.isTrumpCaller);
    const activeTurnPlayer = snapshot.players.find((p) => p.isTurn);
    const lastWinner = snapshot.players.find((p) => p.sessionId === snapshot.lastTrickWinnerId);
    const trumpMeta = getSuitMeta(snapshot.trumpSuit);

    return (
        <div className="min-h-screen flex flex-col justify-between p-3 sm:p-5 gap-3 max-w-6xl mx-auto">
            {/* Top HUD Bar */}
            <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-950/75 backdrop-blur-sm px-4 py-2.5">
                <div className="flex items-center gap-3">
                    <span className="text-base font-bold tracking-tight text-white">Chausar</span>
                    <span className="hidden sm:inline-block h-4 w-px bg-emerald-400/25" />
                    <span className="text-xs text-emerald-200/80">
                        {snapshot.currentStage === "trump_selection"
                            ? "Trump Selection"
                            : snapshot.currentStage === "round_over"
                            ? "Round Complete"
                            : snapshot.isTrumpRevealed && trumpMeta
                            ? `Trump: ${trumpMeta.symbol} ${trumpMeta.label}`
                            : "Trump: Hidden"}
                    </span>
                </div>

                {/* Compact Team Score Badge */}
                <div className="flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-900/60 px-3 py-1 text-xs font-semibold">
                    <span className={myTeamId === 0 ? "text-sky-300" : "text-emerald-100"}>
                        Team A{myTeamId === 0 ? " (You)" : ""}: {snapshot.team0Tricks}
                    </span>
                    <span className="text-emerald-400/50">|</span>
                    <span className={myTeamId === 1 ? "text-amber-300" : "text-emerald-100"}>
                        Team B{myTeamId === 1 ? " (You)" : ""}: {snapshot.team1Tricks}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={onLeave}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 hover:bg-emerald-900/70 px-3 py-1.5 text-xs font-medium text-emerald-100 transition cursor-pointer"
                >
                    <LogOut className="w-3.5 h-3.5" />
                    Leave
                </button>
            </header>

            {/* Partner (Top) */}
            <div className="flex justify-center">
                <PlayerHud player={snapshot.seats.top} relationLabel="Partner" />
            </div>

            {/* Middle Row: Left Opponent | Center Table | Right Opponent */}
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4 flex-1">
                <div className="flex justify-center lg:justify-start order-2 lg:order-1">
                    <PlayerHud player={snapshot.seats.left} relationLabel="Opponent" />
                </div>

                <main className="flex flex-col items-center justify-center flex-1 order-1 lg:order-2 w-full">
                    {snapshot.currentStage === "trump_selection" ? (
                        <TrumpSelectionModal
                            isOpen
                            isCaller={isTrumpCaller}
                            callerName={caller?.name ?? "Trump Caller"}
                            hand={snapshot.hand}
                            onSelectTrump={onSelectTrump}
                        />
                    ) : (
                        <CenterField
                            currentStage={snapshot.currentStage}
                            currentTrick={snapshot.currentTrick}
                            leadSuit={snapshot.leadSuit}
                            trumpSuit={snapshot.trumpSuit}
                            trumpCard={snapshot.trumpCard}
                            isTrumpRevealed={snapshot.isTrumpRevealed}
                            isTrumpCaller={isTrumpCaller}
                            isMyTurn={isMyTurn}
                            hand={snapshot.hand}
                            lastTrickWinnerName={lastWinner?.name ?? null}
                            activeTurnName={activeTurnPlayer?.name ?? null}
                            onRevealTrump={onRevealTrump}
                        />
                    )}
                </main>

                <div className="flex justify-center lg:justify-end order-3">
                    <PlayerHud player={snapshot.seats.right} relationLabel="Opponent" />
                </div>
            </div>

            {/* Local Player HUD + Hand */}
            <footer className="flex flex-col items-center gap-3 pt-1">
                <PlayerHud player={me} isLocal />
                <Hand
                    hand={snapshot.hand}
                    currentStage={snapshot.currentStage}
                    leadSuit={snapshot.leadSuit}
                    isMyTurn={isMyTurn}
                    isTrumpCaller={isTrumpCaller}
                    isTrumpRevealed={snapshot.isTrumpRevealed}
                    isResolvingTrick={snapshot.currentTrick.length >= 4}
                    onPlayCard={onPlayCard}
                />
            </footer>

            <RoundOverOverlay
                isOpen={snapshot.currentStage === "round_over"}
                winningTeam={snapshot.winningTeam}
                myTeamId={myTeamId}
                team0Tricks={snapshot.team0Tricks}
                team1Tricks={snapshot.team1Tricks}
                players={snapshot.players}
                onPlayAgain={onPlayAgain}
            />
        </div>
    );
}
