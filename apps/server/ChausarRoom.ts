import {Room, Client} from "colyseus";
import {dealCardsPartial, GameState, generateDeck, Player, shuffle} from "@repo/game-core";
import {StateView} from "@colyseus/schema";

export class ChausarRoom extends Room<GameState>{

    maxClients = 4;

    onCreate(options: any) {
        console.log("Room created!");
        this.state = new GameState();

        // Handle the Trump Selection Message
        this.onMessage("selectTrump", (client, message) => {
            const player = this.state.players.get(client.sessionId);

            // Security: Only the caller can select trump during the right stage
            if (player?.isTrumpCaller && this.state.currentStage === "trump_selection") {
                this.state.trumpSuit = message.suit;
                console.log(`Trump selected: ${message.suit} (Hidden)`);
                this.continueDealing();
            }
        });
    }

    onJoin(client: Client) {
        const player = new Player();
        player.sessionId = client.sessionId;
        this.state.players.set(client.sessionId, player);

        client.view = new StateView();
        client.view.add(this.state);
        client.view.add(player.hand);

        if(this.state.players.size === this.maxClients) {
            this.initMatch();
        }
    }

    initMatch() {
        // setup dealer and trump caller
        const playerIds = Array.from(this.state.players.keys());
        this.state.dealerIndex = Math.floor(Math.random() * playerIds.length);

        const dealerId = playerIds[this.state.dealerIndex];
        const trumpCallerIndex = (this.state.dealerIndex + 1) % playerIds.length;
        const trumpCallerId = playerIds[trumpCallerIndex];

        this.state.players.get(dealerId).isDealer = true;
        this.state.players.get(trumpCallerId).isTrumpCaller = true;
        this.state.players.get(trumpCallerId).isTurn = true;

        // generating deck
        const cards = generateDeck();
        shuffle(cards);
        this.state.deck.push(...cards);

        // deal the first set of cards (trump selection)
        dealCardsPartial(this.state.deck, this.state.players, 5, trumpCallerIndex);
        this.state.currentStage = "trump_selection";

    }

    continueDealing() {
        this.state.currentStage = "dealing_rest";
        const trumpCallerIndex = (this.state.dealerIndex + 1 ) % this.state.players.size;

        dealCardsPartial(this.state.deck, this.state.players, 4, trumpCallerIndex);
        dealCardsPartial(this.state.deck, this.state.players, 4, trumpCallerIndex);

        this.state.currentStage = "playing";
    }

}