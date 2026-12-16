import {Card, Player} from "./GameState.js";
import {ArraySchema, MapSchema} from "@colyseus/schema";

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

/**
 * Deals a specific number of cards to each player starting from a specific index.
 */
export function dealCardsPartial(
    deck: ArraySchema<Card>,
    players: MapSchema<Player>,
    countPerPlayer: number,
    startIndex: number
) {
    const orderedPlayers = Array.from(players.values()).sort((a, b) => a.seatIndex - b.seatIndex);
    const playerCount = orderedPlayers.length;

    for(let i = 0; i < playerCount; i++) {
        const targetIndex = (startIndex + i) % playerCount;
        const player = orderedPlayers[targetIndex];

        if(player) {
            for(let j = 0; j < countPerPlayer; j++) {
                const card = deck.pop();
                if (card) {
                    player.hand.push(card);
                }
            }
            player.cardCount = player.hand.length;
        }
    }
}