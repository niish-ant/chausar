import {Server } from "colyseus";
import {createServer} from "http";
import express from "express";
import {ChausarRoom} from "./ChausarRoom";
import {WebSocketTransport} from "@colyseus/ws-transport";

const app = express();
const server = createServer(app);
const gameServer = new Server({
    transport: new WebSocketTransport({
        server,
    })
});

// Define chausar room
gameServer.define("chausar_room", ChausarRoom);

gameServer.listen(2567);
console.log("Listening on ws://localhost:2567");