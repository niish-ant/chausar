import type { Card, PlayedCard } from "./GameState.js";

export type CardLike = Pick<Card, "suit" | "name" | "rank">;
export type PlayedCardLike = Pick<PlayedCard, "playerId" | "seatIndex"> & {
    card: CardLike;
};

export function hasSuitInHand(hand: ArrayLike<CardLike>, suit: string): boolean {
    if (!suit) return false;
    for (let i = 0; i < hand.length; i++) {
        if (hand[i]?.suit === suit) {
            return true;
        }
    }
    return false;
}

export function canPlayCard(hand: ArrayLike<CardLike>, cardIndex: number, leadSuit: string): boolean {
    if (cardIndex < 0 || cardIndex >= hand.length) {
        return false;
    }

    const card = hand[cardIndex];
    if (!card) {
        return false;
    }

    if (leadSuit === "") {
        return true;
    }

    if (card.suit === leadSuit) {
        return true;
    }

    return !hasSuitInHand(hand, leadSuit);
}

export function canRevealTrump(
    hand: ArrayLike<CardLike>,
    leadSuit: string,
    isTrumpRevealed: boolean,
    isMyTurn: boolean
): boolean {
    if (!isMyTurn || isTrumpRevealed || leadSuit === "") {
        return false;
    }

    return !hasSuitInHand(hand, leadSuit);
}

export function evaluateTrickWinner<T extends PlayedCardLike>(
    trick: ArrayLike<T>,
    leadSuit: string,
    trumpSuit: string,
    isTrumpRevealed: boolean
): T {
    if (trick.length === 0) {
        throw new Error("Cannot evaluate trick winner: trick is empty");
    }

    const pickHighestOfSuit = (suit: string): T | null => {
        let best: T | null = null;
        for (let i = 0; i < trick.length; i++) {
            const played = trick[i];
            if (!played || played.card.suit !== suit) continue;
            if (!best || played.card.rank > best.card.rank) {
                best = played;
            }
        }
        return best;
    };

    if (isTrumpRevealed && trumpSuit !== "") {
        const trumpWinner = pickHighestOfSuit(trumpSuit);
        if (trumpWinner) {
            return trumpWinner;
        }
    }

    const leadWinner = pickHighestOfSuit(leadSuit);
    if (leadWinner) {
        return leadWinner;
    }

    return trick[0]!;
}
