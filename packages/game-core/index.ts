export interface Card {
    suit: 'spades' | 'hearts' | 'diamonds' | 'clubs';
    rank: number;
}

export interface GameState {
    roomName: string;
    players: string[];
}