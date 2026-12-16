import { Schema, type, ArraySchema, MapSchema, view } from "@colyseus/schema";

export const TRUMP_VIEW_TAG = 1;

export class Card extends Schema {
    @type("string") suit: string = "";
    @type("string") name: string = "";
    @type("number") rank: number = 0;
}

export class PlayedCard extends Schema {
    @type("string") playerId: string = "";
    @type("number") seatIndex: number = 0;
    @type(Card) card = new Card();
}

export class Player extends Schema {
    @type("string") sessionId: string = "";
    @type("string") name: string = "";
    @type("number") seatIndex: number = 0;
    @type("number") teamId: number = 0;
    @type("number") cardCount: number = 0;
    @type("number") tricksWon: number = 0;
    @view() @type([ Card ]) hand = new ArraySchema<Card>(); // The player's private cards
    @type("boolean") isTurn: boolean = false;
    @type("boolean") isDealer: boolean = false;
    @type("boolean") isTrumpCaller: boolean = false;
}

export class GameState extends Schema {
    @type({ map: Player }) players = new MapSchema<Player>();
    @type([ Card ]) deck = new ArraySchema<Card>();
    @type([ Card ]) discardPile = new ArraySchema<Card>();
    @type([ PlayedCard ]) currentTrick = new ArraySchema<PlayedCard>();
    @type("string") leadSuit: string = "";
    @type("string") lastTrickWinnerId: string = "";
    @type("number") team0Tricks: number = 0;
    @type("number") team1Tricks: number = 0;
    @type("number") winningTeam: number = -1;
    @type("number") currentTurnIndex: number = 0;
    @type("number") dealerIndex: number = 0;
    @type("string") currentStage: "waiting" | "trump_selection" | "dealing_rest" | "playing" | "round_over" = "waiting";

    // trump related state
    @view(TRUMP_VIEW_TAG) @type("string") trumpSuit: string = "";
    @view(TRUMP_VIEW_TAG) @type("string") trumpCardName: string = "";
    @view(TRUMP_VIEW_TAG) @type("number") trumpCardRank: number = 0;
    @type("boolean") isTrumpRevealed: boolean = false;
}