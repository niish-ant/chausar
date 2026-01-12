import { Room, Server } from "colyseus";
import { createServer } from "http";
import express from "express";
import { Card } from "@repo/game-core";

const app = express();
const gameServer = new Server({
    server: createServer(app),
});

// Define a simple room
gameServer.define("card_room", class extends Room {
    onCreate() {
        console.log("Room created!");
        const initialCard: Card = { suit: 'hearts', rank: 1 }; // Using our shared type
    }
});

gameServer.listen(2567);
console.log("Listening on ws://localhost:2567");