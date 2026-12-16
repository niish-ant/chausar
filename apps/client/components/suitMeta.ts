export type SuitKey = "hearts" | "diamonds" | "clubs" | "spades";

export interface SuitMeta {
    key: SuitKey;
    label: string;
    symbol: string;
    isRed: boolean;
    textColorClass: string;
    badgeBgClass: string;
}

export const SUIT_META: Record<SuitKey, SuitMeta> = {
    hearts: {
        key: "hearts",
        label: "Hearts",
        symbol: "♥",
        isRed: true,
        textColorClass: "text-rose-600",
        badgeBgClass: "bg-rose-500/15 text-rose-200 border-rose-400/30",
    },
    diamonds: {
        key: "diamonds",
        label: "Diamonds",
        symbol: "♦",
        isRed: true,
        textColorClass: "text-rose-600",
        badgeBgClass: "bg-rose-500/15 text-rose-200 border-rose-400/30",
    },
    clubs: {
        key: "clubs",
        label: "Clubs",
        symbol: "♣",
        isRed: false,
        textColorClass: "text-slate-900",
        badgeBgClass: "bg-slate-200/15 text-slate-100 border-slate-300/30",
    },
    spades: {
        key: "spades",
        label: "Spades",
        symbol: "♠",
        isRed: false,
        textColorClass: "text-slate-900",
        badgeBgClass: "bg-slate-200/15 text-slate-100 border-slate-300/30",
    },
};

export const ALL_SUITS: SuitMeta[] = [
    SUIT_META.hearts,
    SUIT_META.diamonds,
    SUIT_META.clubs,
    SUIT_META.spades,
];

export function getSuitMeta(suit: string): SuitMeta | null {
    if (suit in SUIT_META) {
        return SUIT_META[suit as SuitKey];
    }
    return null;
}

export function getTeamLabel(teamId: number): string {
    return teamId === 0 ? "Team A" : "Team B";
}
