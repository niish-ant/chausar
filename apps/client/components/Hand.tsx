import React, { useState } from "react";
import { Check, X } from "lucide-react";
import { canPlayCard } from "@repo/game-core";
import { CardSnapshot } from "../hooks/useChausarGame";
import { PlayingCard } from "./PlayingCard";
import { getSuitMeta } from "./suitMeta";

interface HandProps {
    hand: CardSnapshot[];
    currentStage: string;
    leadSuit: string;
    isMyTurn: boolean;
    isTrumpCaller: boolean;
    isTrumpRevealed: boolean;
    isResolvingTrick: boolean;
    onPlayCard: (cardIndex: number) => void;
}

export function Hand({
    hand,
    currentStage,
    leadSuit,
    isMyTurn,
    isTrumpCaller,
    isTrumpRevealed,
    isResolvingTrick,
    onPlayCard,
}: HandProps) {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    const canAct = currentStage === "playing" && isMyTurn && !isResolvingTrick;

    const effectiveSelectedIndex =
        canAct &&
        selectedIndex !== null &&
        selectedIndex >= 0 &&
        selectedIndex < hand.length &&
        canPlayCard(hand, selectedIndex, leadSuit)
            ? selectedIndex
            : null;

    const selectedCard =
        effectiveSelectedIndex !== null ? hand[effectiveSelectedIndex] ?? null : null;
    const selectedSuitMeta = selectedCard ? getSuitMeta(selectedCard.suit) : null;

    const handleCardClick = (index: number) => {
        if (!canAct) return;
        if (!canPlayCard(hand, index, leadSuit)) return;

        // 2-step click: first click selects, second click on selected card confirms
        if (effectiveSelectedIndex === index) {
            setSelectedIndex(null);
            onPlayCard(index);
        } else {
            setSelectedIndex(index);
        }
    };

    const handleConfirm = () => {
        if (effectiveSelectedIndex === null || !canAct) return;
        const idx = effectiveSelectedIndex;
        setSelectedIndex(null);
        onPlayCard(idx);
    };

    if (currentStage === "trump_selection" && isTrumpCaller) {
        return (
            <div className="w-full flex items-center justify-center py-2">
                <span className="text-xs text-amber-200/80 font-medium">
                    Choose your hidden trump card from the 5 cards above
                </span>
            </div>
        );
    }

    return (
        <div className="w-full flex flex-col items-center gap-3">
            {/* Confirm / Instruction Bar */}
            <div className="min-h-9 flex items-center justify-center">
                {canAct && selectedCard ? (
                    <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-emerald-950/90 px-3 py-1 shadow-lg">
                        <span className="text-xs font-medium text-amber-100">
                            Play{" "}
                            <strong className="text-amber-300">
                                {selectedCard.name} {selectedSuitMeta?.symbol ?? ""}
                            </strong>
                            ?
                        </span>
                        <button
                            type="button"
                            onClick={handleConfirm}
                            className="inline-flex items-center gap-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs px-2.5 py-1 transition cursor-pointer"
                        >
                            <Check className="w-3.5 h-3.5" />
                            Confirm
                        </button>
                        <button
                            type="button"
                            onClick={() => setSelectedIndex(null)}
                            aria-label="Cancel selection"
                            className="inline-flex items-center justify-center rounded-full bg-emerald-800/80 hover:bg-emerald-700 text-emerald-100 p-1 transition cursor-pointer"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                ) : canAct ? (
                    <span className="text-xs text-amber-200/90 font-medium">
                        Select a highlighted card, then click again or press Confirm to play
                    </span>
                ) : (
                    <span className="text-xs text-emerald-200/60">
                        Your Hand ({hand.length} {hand.length === 1 ? "card" : "cards"}
                        {isTrumpCaller && !isTrumpRevealed && currentStage === "playing"
                            ? " + 1 hidden trump locked"
                            : ""}
                        )
                    </span>
                )}
            </div>

            {/* Cards Row */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-2 pb-1">
                {hand.map((card, index) => {
                    const isLegal = !canAct || canPlayCard(hand, index, leadSuit);
                    const isDimmed = canAct && !isLegal;
                    const isDisabled = !canAct || !isLegal;

                    return (
                        <PlayingCard
                            key={`${card.suit}-${card.name}-${index}`}
                            card={card}
                            size="md"
                            selected={effectiveSelectedIndex === index}
                            dimmed={isDimmed}
                            disabled={isDisabled}
                            title={
                                isDimmed
                                    ? "Must follow lead suit"
                                    : canAct
                                    ? `${card.name} of ${card.suit}`
                                    : undefined
                            }
                            onClick={canAct ? () => handleCardClick(index) : undefined}
                        />
                    );
                })}
            </div>
        </div>
    );
}
