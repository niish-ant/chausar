import React, { useState } from "react";
import { Check, Lock } from "lucide-react";
import { CardSnapshot } from "../hooks/useChausarGame";
import { PlayingCard } from "./PlayingCard";
import { getSuitMeta } from "./suitMeta";

interface TrumpSelectionModalProps {
    isOpen: boolean;
    isCaller: boolean;
    callerName: string;
    hand: CardSnapshot[];
    onSelectTrump: (cardIndex: number) => void;
}

export function TrumpSelectionModal({
    isOpen,
    isCaller,
    callerName,
    hand,
    onSelectTrump,
}: TrumpSelectionModalProps) {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    if (!isOpen) return null;

    const validSelected =
        selectedIndex !== null && selectedIndex >= 0 && selectedIndex < hand.length
            ? selectedIndex
            : null;
    const selectedCard = validSelected !== null ? hand[validSelected] ?? null : null;
    const selectedSuit = selectedCard ? getSuitMeta(selectedCard.suit) : null;

    const handleCardClick = (index: number) => {
        if (validSelected === index) {
            onSelectTrump(index);
            setSelectedIndex(null);
        } else {
            setSelectedIndex(index);
        }
    };

    const handleConfirm = () => {
        if (validSelected === null) return;
        onSelectTrump(validSelected);
        setSelectedIndex(null);
    };

    return (
        <div className="rounded-2xl border border-amber-400/40 bg-emerald-950/95 backdrop-blur-md p-5 sm:p-6 shadow-2xl max-w-lg w-full text-center">
            {isCaller ? (
                <>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold text-amber-300 mb-2">
                        <Lock className="w-3 h-3" />
                        Hidden Trump Selection
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-white mb-1">
                        Pick 1 Card to Set Trump
                    </h2>
                    <p className="text-xs text-emerald-200/80 mb-4">
                        Its suit becomes trump, and this card stays hidden & locked until trump is revealed.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-4">
                        {hand.map((card, index) => (
                            <PlayingCard
                                key={`${card.suit}-${card.name}-${index}`}
                                card={card}
                                size="md"
                                selected={validSelected === index}
                                title={`Set ${card.name} of ${card.suit} as hidden trump`}
                                onClick={() => handleCardClick(index)}
                            />
                        ))}
                    </div>

                    <div className="min-h-10 flex items-center justify-center">
                        {selectedCard && selectedSuit ? (
                            <button
                                type="button"
                                onClick={handleConfirm}
                                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs sm:text-sm px-4 py-2 shadow-lg transition cursor-pointer"
                            >
                                <Check className="w-4 h-4" />
                                Lock {selectedCard.name} {selectedSuit.symbol} ({selectedSuit.label} is Trump)
                            </button>
                        ) : (
                            <span className="text-xs text-emerald-200/70">
                                Click a card from your 5 dealt cards to choose it as the hidden trump
                            </span>
                        )}
                    </div>
                </>
            ) : (
                <div className="py-3">
                    <p className="text-sm font-semibold text-amber-200">
                        Hidden Trump Selection
                    </p>
                    <p className="text-xs text-emerald-200/75 mt-1">
                        Waiting for <span className="font-semibold text-white">{callerName}</span> to choose a hidden trump card from their 5 cards...
                    </p>
                </div>
            )}
        </div>
    );
}
