import { Schema, type, ArraySchema, MapSchema } from "@colyseus/schema";

export class Card extends Schema {
    @type("string") suit: string = "";
    @type("string") name: string = "";
    @type("number") rank: number = 0;
}

export class Player extends Schema {
    @type("string") sessionId: string = "";
    @type([ Card ]) hand = new ArraySchema<Card>(); // The player's private cards
    @type("boolean") isTurn: boolean = false;
}

export class GameState extends Schema {
    @type([ Card ]) deck = new ArraySchema<Card>();
    @type([ Card ]) discardPile = new ArraySchema<Card>();
    @type({ map: Player }) players = new MapSchema<Player>();
    @type("number") currentTurnIndex: number = 0;
}