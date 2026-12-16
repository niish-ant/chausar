"use client";

import React from "react";
import { GameRoom } from "../components/GameRoom";
import { Lobby } from "../components/Lobby";
import { useChausarGame } from "../hooks/useChausarGame";

export default function Home() {
    const {
        joinGame,
        leaveGame,
        snapshot,
        connectionStatus,
        errorMessage,
        playCard,
        selectTrump,
        revealTrump,
        playAgain,
        sessionId,
    } = useChausarGame();

    if (connectionStatus !== "connected" || !snapshot || snapshot.currentStage === "waiting") {
        return (
            <Lobby
                connectionStatus={connectionStatus}
                errorMessage={errorMessage}
                snapshot={snapshot}
                sessionId={sessionId}
                onJoin={joinGame}
                onLeave={leaveGame}
            />
        );
    }

    return (
        <GameRoom
            snapshot={snapshot}
            onSelectTrump={selectTrump}
            onRevealTrump={revealTrump}
            onPlayCard={playCard}
            onPlayAgain={playAgain}
            onLeave={leaveGame}
        />
    );
}
