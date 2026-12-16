import React from "react";
import { CardSnapshot } from "../hooks/useChausarGame";
import { getSuitMeta } from "./suitMeta";

interface PlayingCardProps {
    card?: CardSnapshot | null;
    faceDown?: boolean;
    size?: "sm" | "md" | "lg";
    selected?: boolean;
    dimmed?: boolean;
    disabled?: boolean;
    title?: string;
    onClick?: () => void;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
    sm: "w-14 h-20 rounded-lg text-xs",
    md: "w-16 h-24 sm:w-20 sm:h-28 rounded-xl text-sm",
    lg: "w-20 h-28 sm:w-24 sm:h-34 rounded-xl text-base",
};

export function PlayingCard({
    card,
    faceDown = false,
    size = "md",
    selected = false,
    dimmed = false,
    disabled = false,
    title,
    onClick,
}: PlayingCardProps) {
    const sizeClass = SIZE_CLASSES[size];

    if (faceDown || !card) {
        return (
            <div
                title={title}
                className={`${sizeClass} relative select-none border-2 border-amber-300/60 bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 shadow-lg flex items-center justify-center overflow-hidden`}
            >
                <div className="absolute inset-1.5 rounded-md border border-amber-400/35 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.18)_0%,transparent_70%)]" />
                <span className="text-amber-300/80 font-semibold tracking-widest text-xs">
                    ♠♥
                </span>
            </div>
        );
    }

    const suitMeta = getSuitMeta(card.suit);
    const colorClass = suitMeta?.textColorClass ?? "text-slate-900";
    const symbol = suitMeta?.symbol ?? "?";

    const interactiveClass = onClick && !disabled
        ? "cursor-pointer hover:-translate-y-2 hover:shadow-xl active:translate-y-0"
        : disabled
        ? "cursor-not-allowed"
        : "cursor-default";

    const stateClass = selected
        ? "-translate-y-4 ring-3 ring-amber-400 shadow-[0_10px_25px_rgba(251,191,36,0.45)] border-amber-400"
        : dimmed
        ? "opacity-45 saturate-50 border-slate-300/60"
        : "border-slate-200 shadow-md";

    const Tag = onClick ? "button" : "div";

    return (
        <Tag
            type={onClick ? "button" : undefined}
            disabled={onClick ? disabled : undefined}
            onClick={onClick && !disabled ? onClick : undefined}
            title={title}
            className={`${sizeClass} ${interactiveClass} ${stateClass} relative select-none bg-amber-50 border transition-all duration-150 flex flex-col justify-between p-1.5 sm:p-2 ${colorClass}`}
        >
            <div className="flex flex-col items-center leading-none self-start font-bold">
                <span>{card.name}</span>
                <span className="text-[0.85em]">{symbol}</span>
            </div>

            <div className="self-center text-2xl sm:text-3xl leading-none">
                {symbol}
            </div>

            <div className="flex flex-col items-center leading-none self-end rotate-180 font-bold">
                <span>{card.name}</span>
                <span className="text-[0.85em]">{symbol}</span>
            </div>
        </Tag>
    );
}
