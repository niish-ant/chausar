import {Card} from "./GameState";
import {ArraySchema} from "@colyseus/schema";

const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'] as const;
const CARD_MAP = [
    {name : "2", rank : 2},
    {name : "3", rank : 3},
    {name : "4", rank : 4},
    {name : "5", rank : 5},
    {name : "6", rank : 6},
    {name : "7", rank : 7},
    {name : "8", rank : 8},
    {name : "9", rank : 9},
    {name : "10", rank : 10},
    {name : "J", rank : 11},
    {name : "Q", rank : 12},
    {name : "K", rank : 13},
    {name : "A", rank : 14},
];

// generate deck
export function generateDeck(): Card[] {
    const deck: Card[] = [];
    for(const suit of SUITS) {
        const cards: Card[] = CARD_MAP.map(card => {
            const cardObj = new Card();
            cardObj.suit = suit;
            cardObj.name = card.name;
            cardObj.rank = card.rank;
            return cardObj;
        })
        deck.push(...cards);
    }
    return deck;
}

/**
 * Shuffles a deck using the Fisher-Yates algorithm
 * This ensures every permutation is equally likely.
 */
export function shuffle(deck: Card[] | ArraySchema<Card>) {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j]!, deck[i]!];
    }
}
