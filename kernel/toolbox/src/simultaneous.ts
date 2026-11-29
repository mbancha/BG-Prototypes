import type { Seat } from "./types";

/** Internal rules state for a simultaneous decision. Project a view for each seat. */
export interface SealedDecisions<C> {
  seats: Seat[];
  entries: { seat: Seat; choice: C }[];
}

export function beginSealed<C>(seats: readonly Seat[]): SealedDecisions<C> {
  if (new Set(seats).size !== seats.length || seats.some((seat) => !Number.isInteger(seat) || seat < 0)) {
    throw new Error("A simultaneous decision needs distinct, valid seats.");
  }
  return { seats: [...seats], entries: [] };
}

export function awaitingChoices<C>(state: SealedDecisions<C>): Seat[] {
  return state.seats.filter((seat) => !state.entries.some((entry) => entry.seat === seat));
}

/** The game validates choice legality before calling this function. */
export function commitChoice<C>(state: SealedDecisions<C>, seat: Seat, choice: C): string | null {
  if (!state.seats.includes(seat)) return "This seat cannot submit a choice.";
  if (state.entries.some((entry) => entry.seat === seat)) return "This seat already submitted a choice.";
  state.entries.push({ seat, choice: structuredClone(choice) });
  return null;
}

export function ownChoice<C>(state: SealedDecisions<C>, seat: Seat): C | undefined {
  return structuredClone(state.entries.find((entry) => entry.seat === seat)?.choice);
}

/** Reveal together in seat order after the last seat has committed. */
export function revealChoices<C>(state: SealedDecisions<C>): { seat: Seat; choice: C }[] | null {
  if (state.entries.length !== state.seats.length) return null;
  return state.seats.map((seat) => {
    const entry = state.entries.find((candidate) => candidate.seat === seat)!;
    return structuredClone(entry);
  });
}
