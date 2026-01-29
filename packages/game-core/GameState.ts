import { Schema, type, ArraySchema, MapSchema, view } from "@colyseus/schema";

export class Card extends Schema {
    @type("string") suit: string = "";
    @type("string") name: string = "";
    @type("number") rank: number = 0;
}

export class Player extends Schema {
    @type("string") sessionId: string = "";
    @view() @type([ Card ]) hand = new ArraySchema<Card>(); // The player's private cards
    @type("boolean") isTurn: boolean = false;
    @type("boolean") isDealer: boolean = false;
    @type("boolean") isTrumpCaller: boolean = false;
}

export class GameState extends Schema {
    @type({ map: Player }) players = new MapSchema<Player>();
    @type([ Card ]) deck = new ArraySchema<Card>();
    @type([ Card ]) discardPile = new ArraySchema<Card>();
    @type("number") currentTurnIndex: number = 0;
    @type("number") dealerIndex: number = 0;
    @type("string") currentStage: "waiting" | "trump_selection" | "dealing_rest" | "playing" = "waiting";

    // trump related state
    @view() @type("string") trumpSuit: string = "";
    @type("boolean") isTrumpRevealed: boolean = false;
}