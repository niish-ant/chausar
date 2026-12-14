import { useState, useEffect, useCallback } from "react";
import * as Colyseus from "colyseus.js";
import { GameState, Player, Card } from "@repo/game-core";

// Use environment variable for production, fallback to localhost for dev
const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "ws://localhost:2567";

export function useChausarGame() {
    const [client] = useState(() => new Colyseus.Client(SERVER_URL));
    const [room, setRoom] = useState<Colyseus.Room<GameState> | null>(null);
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
    const [connectionStatus, setConnectionStatus] = useState<"initial" | "connecting" | "connected" | "error">("initial");

    const joinGame = useCallback(async (playerName: string) => {
        setConnectionStatus("connecting");
        try {
            // Passing playerName to server (Server needs to update onJoin to accept options)
            const r = await client.joinOrCreate<GameState>("chausar_room", { playerName });

            setRoom(r);
            setGameState(r.state);

            // Initial Sync
            const me = r.state.players.get(r.sessionId);
            if (me) setCurrentPlayer(me);

            // Listen for changes
            r.onStateChange((state) => {
                setGameState(state);
                const me = state.players.get(r.sessionId);
                if (me) setCurrentPlayer(me);
            });

            setConnectionStatus("connected");
        } catch (e) {
            console.error(e);
            setConnectionStatus("error");
        }
    }, [client]);

    const playCard = (cardIndex: number) => {
        room?.send("playCard", { cardIndex });
    };

    const selectTrump = (suit: string) => {
        room?.send("selectTrump", { suit });
    };

    return {
        joinGame,
        gameState,
        currentPlayer,
        connectionStatus,
        playCard,
        selectTrump,
        sessionId: room?.sessionId
    };
}