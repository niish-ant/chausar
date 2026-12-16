import { Room, Client } from "colyseus";
import {
    canPlayCard,
    canRevealTrump,
    Card,
    dealCardsPartial,
    evaluateTrickWinner,
    GameState,
    generateDeck,
    PlayedCard,
    Player,
    shuffle,
    TRUMP_VIEW_TAG,
} from "@repo/game-core";
import { StateView } from "@colyseus/schema";

interface JoinOptions {
    playerName?: string;
}

interface SelectTrumpMessage {
    cardIndex?: number;
}

interface PlayCardMessage {
    cardIndex?: number;
}

const TRICK_RESOLUTION_DELAY_MS = 1500;
const TOTAL_TRICKS_PER_ROUND = 13;

export class ChausarRoom extends Room<GameState> {

    maxClients = 4;
    private isResolvingTrick = false;
    private trickTimer: ReturnType<typeof this.clock.setTimeout> | null = null;

    onCreate(_options: unknown) {
        console.log("Room created!");
        this.state = new GameState();

        // Handle the Trump Selection Message (picker chooses 1 of their 5 cards)
        this.onMessage("selectTrump", (client, message: SelectTrumpMessage) => {
            const player = this.state.players.get(client.sessionId);
            const cardIndex = message?.cardIndex;

            // Security: Only the caller can select a card from their 5-card hand during trump_selection
            if (
                !player?.isTrumpCaller ||
                this.state.currentStage !== "trump_selection" ||
                typeof cardIndex !== "number" ||
                !Number.isInteger(cardIndex) ||
                cardIndex < 0 ||
                cardIndex >= player.hand.length
            ) {
                return;
            }

            const [chosenCard] = player.hand.splice(cardIndex, 1);
            if (!chosenCard) {
                return;
            }

            player.cardCount = player.hand.length;
            this.state.trumpSuit = chosenCard.suit;
            this.state.trumpCardName = chosenCard.name;
            this.state.trumpCardRank = chosenCard.rank;

            // Keep trumpSuit and chosen trumpCard private to the trump caller until revealed
            if (client.view && !client.view.hasTag(this.state, TRUMP_VIEW_TAG)) {
                client.view.add(this.state, TRUMP_VIEW_TAG);
            }
            console.log(`Trump card selected: ${chosenCard.name} of ${chosenCard.suit} (Hidden)`);
            this.continueDealing();
        });

        this.onMessage("revealTrump", (client) => {
            if (this.state.currentStage !== "playing" || this.isResolvingTrick) {
                return;
            }

            const player = this.state.players.get(client.sessionId);
            if (!player || !player.isTurn || player.seatIndex !== this.state.currentTurnIndex) {
                return;
            }

            if (!canRevealTrump(player.hand, this.state.leadSuit, this.state.isTrumpRevealed, true)) {
                return;
            }

            this.revealHiddenTrump();
        });

        this.onMessage("playCard", (client, message: PlayCardMessage) => {
            if (this.state.currentStage !== "playing" || this.isResolvingTrick) {
                return;
            }

            const player = this.state.players.get(client.sessionId);
            if (!player || !player.isTurn || player.seatIndex !== this.state.currentTurnIndex) {
                return;
            }

            const cardIndex = message?.cardIndex;
            if (
                typeof cardIndex !== "number" ||
                !Number.isInteger(cardIndex) ||
                cardIndex < 0 ||
                cardIndex >= player.hand.length
            ) {
                return;
            }

            if (!canPlayCard(player.hand, cardIndex, this.state.leadSuit)) {
                return;
            }

            const [removedCard] = player.hand.splice(cardIndex, 1);
            if (!removedCard) {
                return;
            }
            player.cardCount = player.hand.length;

            const cardCopy = new Card();
            cardCopy.suit = removedCard.suit;
            cardCopy.name = removedCard.name;
            cardCopy.rank = removedCard.rank;

            const played = new PlayedCard();
            played.playerId = player.sessionId;
            played.seatIndex = player.seatIndex;
            played.card = cardCopy;

            if (this.state.currentTrick.length === 0) {
                this.state.leadSuit = cardCopy.suit;
            }
            this.state.currentTrick.push(played);

            if (this.state.currentTrick.length < this.maxClients) {
                this.setTurnSeat((this.state.currentTurnIndex + 1) % this.maxClients);
                return;
            }

            this.resolveTrickAfterDelay();
        });

        this.onMessage("playAgain", (client) => {
            if (this.state.currentStage !== "round_over") {
                return;
            }
            if (!this.state.players.has(client.sessionId)) {
                return;
            }
            if (this.state.players.size !== this.maxClients) {
                return;
            }

            this.clearTrickTimer();
            const nextDealer = (this.state.dealerIndex + 1) % this.maxClients;
            this.initMatch(nextDealer);
        });
    }

    onJoin(client: Client, options?: JoinOptions) {
        const seatIndex = this.allocateSeatIndex();
        const rawName = typeof options?.playerName === "string" ? options.playerName.trim() : "";

        const player = new Player();
        player.sessionId = client.sessionId;
        player.seatIndex = seatIndex;
        player.teamId = seatIndex % 2;
        player.name = rawName.length > 0 ? rawName : `Player ${seatIndex + 1}`;
        player.cardCount = 0;
        player.tricksWon = 0;
        this.state.players.set(client.sessionId, player);

        client.view = new StateView();
        // Only grant access to this client's own hand (never add root state with default tag)
        client.view.add(player.hand);
        if (this.state.isTrumpRevealed) {
            client.view.add(this.state, TRUMP_VIEW_TAG);
        }

        if (this.state.players.size === this.maxClients) {
            this.initMatch();
        }
    }

    onLeave(client: Client) {
        this.clearTrickTimer();
        this.isResolvingTrick = false;
        this.state.players.delete(client.sessionId);

        if (this.state.currentStage !== "waiting" && this.state.players.size < this.maxClients) {
            this.resetToWaiting();
        }
    }

    onDispose() {
        this.clearTrickTimer();
    }

    initMatch(dealerSeat?: number) {
        if (this.state.players.size !== this.maxClients) {
            return;
        }

        this.clearTrickTimer();
        this.isResolvingTrick = false;

        this.state.dealerIndex =
            dealerSeat !== undefined ? dealerSeat % this.maxClients : Math.floor(Math.random() * this.maxClients);
        const trumpCallerIndex = (this.state.dealerIndex + 1) % this.maxClients;

        for (const player of this.state.players.values()) {
            player.hand.clear();
            player.cardCount = 0;
            player.tricksWon = 0;
            player.isDealer = player.seatIndex === this.state.dealerIndex;
            player.isTrumpCaller = player.seatIndex === trumpCallerIndex;
            player.isTurn = player.seatIndex === trumpCallerIndex;
        }

        this.state.deck.clear();
        this.state.discardPile.clear();
        this.state.currentTrick.clear();
        this.state.leadSuit = "";
        this.state.lastTrickWinnerId = "";
        this.state.team0Tricks = 0;
        this.state.team1Tricks = 0;
        this.state.winningTeam = -1;
        this.state.trumpSuit = "";
        this.state.trumpCardName = "";
        this.state.trumpCardRank = 0;
        this.state.isTrumpRevealed = false;
        this.state.currentTurnIndex = trumpCallerIndex;

        this.revokeTrumpViewFromAll();

        // generating deck
        const cards = generateDeck();
        shuffle(cards);
        this.state.deck.push(...cards);

        // deal the first set of cards (trump selection)
        dealCardsPartial(this.state.deck, this.state.players, 5, trumpCallerIndex);
        this.syncAllCardCounts();
        this.syncHandViews();
        this.state.currentStage = "trump_selection";
    }

    continueDealing() {
        this.state.currentStage = "dealing_rest";
        const trumpCallerIndex = (this.state.dealerIndex + 1) % this.state.players.size;

        dealCardsPartial(this.state.deck, this.state.players, 4, trumpCallerIndex);
        dealCardsPartial(this.state.deck, this.state.players, 4, trumpCallerIndex);

        this.syncAllCardCounts();
        this.syncHandViews();
        this.setTurnSeat(trumpCallerIndex);
        this.state.currentStage = "playing";
    }

    private resolveTrickAfterDelay() {
        this.isResolvingTrick = true;
        this.clearPlayerTurns();

        this.trickTimer = this.clock.setTimeout(() => {
            this.trickTimer = null;

            if (
                this.state.currentStage !== "playing" ||
                this.state.currentTrick.length < this.maxClients ||
                this.state.players.size < this.maxClients
            ) {
                this.isResolvingTrick = false;
                return;
            }

            const winnerPlayed = evaluateTrickWinner(
                Array.from(this.state.currentTrick),
                this.state.leadSuit,
                this.state.trumpSuit,
                this.state.isTrumpRevealed
            );

            const winnerPlayer = this.state.players.get(winnerPlayed.playerId);
            if (winnerPlayer) {
                winnerPlayer.tricksWon += 1;
                if (winnerPlayer.teamId === 0) {
                    this.state.team0Tricks += 1;
                } else {
                    this.state.team1Tricks += 1;
                }
            }

            this.state.lastTrickWinnerId = winnerPlayed.playerId;

            for (const playedItem of this.state.currentTrick) {
                const discardCard = new Card();
                discardCard.suit = playedItem.card.suit;
                discardCard.name = playedItem.card.name;
                discardCard.rank = playedItem.card.rank;
                this.state.discardPile.push(discardCard);
            }

            this.state.currentTrick.clear();
            this.state.leadSuit = "";

            const totalTricks = this.state.team0Tricks + this.state.team1Tricks;
            if (totalTricks >= TOTAL_TRICKS_PER_ROUND) {
                this.state.winningTeam = this.state.team0Tricks > this.state.team1Tricks ? 0 : 1;
                this.state.currentStage = "round_over";
                this.isResolvingTrick = false;
                return;
            }

            // If trump was never revealed before trick 13, the trump selector has 0 playable cards left
            // in hand and must reveal and pick up their locked trump card to play the final trick.
            if (!this.state.isTrumpRevealed) {
                const caller = Array.from(this.state.players.values()).find((p) => p.isTrumpCaller);
                if (caller && caller.hand.length === 0 && this.state.trumpSuit !== "") {
                    this.revealHiddenTrump();
                }
            }

            this.setTurnSeat(winnerPlayed.seatIndex);
            this.isResolvingTrick = false;
        }, TRICK_RESOLUTION_DELAY_MS);
    }

    private revealHiddenTrump() {
        if (this.state.isTrumpRevealed) {
            return;
        }

        this.state.isTrumpRevealed = true;
        this.grantTrumpViewToAll();

        const caller = Array.from(this.state.players.values()).find((p) => p.isTrumpCaller);
        if (caller && this.state.trumpSuit && this.state.trumpCardName) {
            const restored = new Card();
            restored.suit = this.state.trumpSuit;
            restored.name = this.state.trumpCardName;
            restored.rank = this.state.trumpCardRank;
            caller.hand.push(restored);
            caller.cardCount = caller.hand.length;
            this.syncHandViews();
        }
    }

    private allocateSeatIndex(): number {
        const usedSeats = new Set<number>();
        for (const p of this.state.players.values()) {
            usedSeats.add(p.seatIndex);
        }
        for (let seat = 0; seat < this.maxClients; seat++) {
            if (!usedSeats.has(seat)) {
                return seat;
            }
        }
        return this.state.players.size;
    }

    private setTurnSeat(seatIndex: number) {
        this.state.currentTurnIndex = seatIndex;
        for (const player of this.state.players.values()) {
            player.isTurn = player.seatIndex === seatIndex;
        }
    }

    private clearPlayerTurns() {
        for (const player of this.state.players.values()) {
            player.isTurn = false;
        }
    }

    private syncAllCardCounts() {
        for (const player of this.state.players.values()) {
            player.cardCount = player.hand.length;
        }
    }

    private syncHandViews() {
        for (const client of this.clients) {
            const player = this.state.players.get(client.sessionId);
            if (!player || !client.view) continue;
            client.view.add(player.hand);
            for (const card of player.hand) {
                if (!client.view.has(card)) {
                    client.view.add(card);
                }
            }
        }
    }

    private grantTrumpViewToAll() {
        for (const client of this.clients) {
            if (client.view && !client.view.hasTag(this.state, TRUMP_VIEW_TAG)) {
                client.view.add(this.state, TRUMP_VIEW_TAG);
            }
        }
    }

    private revokeTrumpViewFromAll() {
        for (const client of this.clients) {
            if (client.view?.hasTag(this.state, TRUMP_VIEW_TAG)) {
                client.view.remove(this.state, TRUMP_VIEW_TAG);
            }
        }
    }

    private clearTrickTimer() {
        if (this.trickTimer) {
            this.trickTimer.clear();
            this.trickTimer = null;
        }
    }

    private resetToWaiting() {
        for (const player of this.state.players.values()) {
            player.hand.clear();
            player.cardCount = 0;
            player.tricksWon = 0;
            player.isDealer = false;
            player.isTrumpCaller = false;
            player.isTurn = false;
        }
        this.state.deck.clear();
        this.state.discardPile.clear();
        this.state.currentTrick.clear();
        this.state.leadSuit = "";
        this.state.lastTrickWinnerId = "";
        this.state.team0Tricks = 0;
        this.state.team1Tricks = 0;
        this.state.winningTeam = -1;
        this.state.trumpSuit = "";
        this.state.trumpCardName = "";
        this.state.trumpCardRank = 0;
        this.state.isTrumpRevealed = false;
        this.state.currentTurnIndex = 0;
        this.state.currentStage = "waiting";
        this.revokeTrumpViewFromAll();
    }

}
