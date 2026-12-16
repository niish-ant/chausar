import { useState, useEffect, useCallback, useRef } from "react";
import * as Colyseus from "colyseus.js";
import { GameState, Player } from "@repo/game-core";

// Use environment variable for production, fallback to localhost for dev
const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "ws://localhost:2567";
const ROOM_NAME = "chausar_room";

export type SeatPosition = "bottom" | "right" | "top" | "left";

export interface CardSnapshot {
    suit: string;
    name: string;
    rank: number;
}

export interface PlayerSnapshot {
    sessionId: string;
    name: string;
    seatIndex: number;
    teamId: number;
    cardCount: number;
    tricksWon: number;
    isTurn: boolean;
    isDealer: boolean;
    isTrumpCaller: boolean;
}

export interface TrickCardSnapshot {
    playerId: string;
    seatIndex: number;
    position: SeatPosition;
    card: CardSnapshot;
}

export interface SeatViews {
    bottom: PlayerSnapshot | null;
    right: PlayerSnapshot | null;
    top: PlayerSnapshot | null;
    left: PlayerSnapshot | null;
}

export interface GameSnapshot {
    currentStage: GameState["currentStage"];
    leadSuit: string;
    trumpSuit: string;
    trumpCard: CardSnapshot | null;
    isTrumpRevealed: boolean;
    lastTrickWinnerId: string;
    team0Tricks: number;
    team1Tricks: number;
    winningTeam: number;
    currentTurnIndex: number;
    dealerIndex: number;
    mySeatIndex: number;
    hand: CardSnapshot[];
    players: PlayerSnapshot[];
    seats: SeatViews;
    currentTrick: TrickCardSnapshot[];
}

function getRelativePosition(seatIndex: number, mySeatIndex: number): SeatPosition {
    const offset = (((seatIndex - mySeatIndex) % 4) + 4) % 4;
    if (offset === 1) return "right";
    if (offset === 2) return "top";
    if (offset === 3) return "left";
    return "bottom";
}

function toPlayerSnapshot(player: Player): PlayerSnapshot {
    return {
        sessionId: player.sessionId,
        name: player.name,
        seatIndex: player.seatIndex,
        teamId: player.teamId,
        cardCount: player.cardCount,
        tricksWon: player.tricksWon,
        isTurn: player.isTurn,
        isDealer: player.isDealer,
        isTrumpCaller: player.isTrumpCaller,
    };
}

function buildGameSnapshot(state: GameState, sessionId: string): GameSnapshot {
    const players: PlayerSnapshot[] = [];
    state.players?.forEach((p) => {
        players.push(toPlayerSnapshot(p));
    });
    players.sort((a, b) => a.seatIndex - b.seatIndex);

    const me = state.players?.get(sessionId);
    const mySeatIndex = me?.seatIndex ?? 0;

    const findBySeat = (seat: number): PlayerSnapshot | null =>
        players.find((p) => p.seatIndex === seat) ?? null;

    const seats: SeatViews = {
        bottom: findBySeat(mySeatIndex),
        right: findBySeat((mySeatIndex + 1) % 4),
        top: findBySeat((mySeatIndex + 2) % 4),
        left: findBySeat((mySeatIndex + 3) % 4),
    };

    const hand: CardSnapshot[] = Array.from(me?.hand ?? []).map((c) => ({
        suit: c.suit,
        name: c.name,
        rank: c.rank,
    }));

    const currentTrick: TrickCardSnapshot[] = Array.from(state.currentTrick ?? []).map((played) => ({
        playerId: played.playerId,
        seatIndex: played.seatIndex,
        position: getRelativePosition(played.seatIndex, mySeatIndex),
        card: {
            suit: played.card?.suit ?? "",
            name: played.card?.name ?? "",
            rank: played.card?.rank ?? 0,
        },
    }));

    const trumpSuit = state.trumpSuit ?? "";
    const trumpCardName = state.trumpCardName ?? "";
    const trumpCardRank = state.trumpCardRank ?? 0;
    const trumpCard: CardSnapshot | null =
        trumpSuit && trumpCardName
            ? { suit: trumpSuit, name: trumpCardName, rank: trumpCardRank }
            : null;

    return {
        currentStage: state.currentStage,
        leadSuit: state.leadSuit ?? "",
        trumpSuit,
        trumpCard,
        isTrumpRevealed: Boolean(state.isTrumpRevealed),
        lastTrickWinnerId: state.lastTrickWinnerId ?? "",
        team0Tricks: state.team0Tricks ?? 0,
        team1Tricks: state.team1Tricks ?? 0,
        winningTeam: state.winningTeam ?? -1,
        currentTurnIndex: state.currentTurnIndex ?? 0,
        dealerIndex: state.dealerIndex ?? 0,
        mySeatIndex,
        hand,
        players,
        seats,
        currentTrick,
    };
}

export function useChausarGame() {
    const [client] = useState(() => new Colyseus.Client(SERVER_URL));
    const roomRef = useRef<Colyseus.Room<GameState> | null>(null);
    const [room, setRoom] = useState<Colyseus.Room<GameState> | null>(null);
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
    const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
    const [connectionStatus, setConnectionStatus] = useState<"initial" | "connecting" | "connected" | "error">("initial");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const syncFromRoom = useCallback((activeRoom: Colyseus.Room<GameState>, state?: GameState | null) => {
        if (!state?.players) {
            return;
        }
        setGameState(state);
        setCurrentPlayer(state.players.get(activeRoom.sessionId) ?? null);
        setSnapshot(buildGameSnapshot(state, activeRoom.sessionId));
    }, []);

    useEffect(() => {
        return () => {
            roomRef.current?.leave();
            roomRef.current = null;
        };
    }, []);

    const joinGame = useCallback(async (playerName: string) => {
        setConnectionStatus("connecting");
        setErrorMessage(null);

        try {
            if (roomRef.current) {
                await roomRef.current.leave();
                roomRef.current = null;
            }

            const r = await client.joinOrCreate<GameState>(ROOM_NAME, { playerName });
            roomRef.current = r;
            setRoom(r);

            r.onStateChange((state) => {
                syncFromRoom(r, state);
            });

            if (r.state?.players) {
                syncFromRoom(r, r.state);
            }

            r.onError((_code, message) => {
                setErrorMessage(message || "Connection error occurred.");
                setConnectionStatus("error");
            });

            r.onLeave(() => {
                if (roomRef.current === r) {
                    roomRef.current = null;
                    setRoom(null);
                    setGameState(null);
                    setCurrentPlayer(null);
                    setSnapshot(null);
                    setConnectionStatus("initial");
                }
            });

            setConnectionStatus("connected");
        } catch (e) {
            console.error(e);
            setErrorMessage(e instanceof Error ? e.message : "Failed to connect to game server.");
            setConnectionStatus("error");
        }
    }, [client, syncFromRoom]);

    const leaveGame = useCallback(async () => {
        const active = roomRef.current;
        roomRef.current = null;
        if (active) {
            await active.leave();
        }
        setRoom(null);
        setGameState(null);
        setCurrentPlayer(null);
        setSnapshot(null);
        setConnectionStatus("initial");
    }, []);

    const playCard = useCallback((cardIndex: number) => {
        roomRef.current?.send("playCard", { cardIndex });
    }, []);

    const selectTrump = useCallback((cardIndex: number) => {
        roomRef.current?.send("selectTrump", { cardIndex });
    }, []);

    const revealTrump = useCallback(() => {
        roomRef.current?.send("revealTrump");
    }, []);

    const playAgain = useCallback(() => {
        roomRef.current?.send("playAgain");
    }, []);

    return {
        joinGame,
        leaveGame,
        gameState,
        currentPlayer,
        snapshot,
        connectionStatus,
        errorMessage,
        playCard,
        selectTrump,
        revealTrump,
        playAgain,
        sessionId: room?.sessionId,
    };
}
