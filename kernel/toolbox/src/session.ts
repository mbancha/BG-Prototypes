import { makeRng, type RngState } from "./rng";

export interface SoloSetup {
  seed: number;
  lineup: readonly { kind: "human" | "bot" }[];
}

export interface Decision<A> {
  /** The seat that owes this decision, including during setup or an interrupt. */
  seat: number;
  actions: readonly A[];
  /** Set only for automatic bookkeeping or when no meaningful choice exists. */
  forced?: A;
}

export interface GameRules<C extends SoloSetup, S, A, O> {
  id: string;
  version: number;
  /** Validate input and return all resolved settings, or throw a useful error. */
  setup(input: unknown): C;
  create(config: C): S;
  /** Validate the action, then mutate the supplied draft on success. */
  apply(state: S, action: A): string | null;
  /** Return null once the game has ended. */
  decision(state: S): Decision<A> | null;
  observe(state: S, seat: number): O;
  bot(observation: O, actions: readonly A[], rng: RngState): A;
}

export interface SessionRecord<C, A> {
  game: string;
  version: number;
  config: C;
  actions: A[];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function sameData(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length && left.every((value, index) => sameData(value, right[index]));
  }
  if (isObject(left) && isObject(right)) {
    const keys = Object.keys(left);
    return keys.length === Object.keys(right).length &&
      keys.every((key) => Object.hasOwn(right, key) && sameData(left[key], right[key]));
  }
  return false;
}

/** A running game's history. Keep state, setup and actions as plain JSON data. */
export class GameSession<C extends SoloSetup, S, A, O> {
  private current: S;
  private history: { before: S; action: A; humanChoice: boolean }[] = [];
  private changes = 0;

  private constructor(private rules: GameRules<C, S, A, O>, private resolved: C) {
    this.current = rules.create(structuredClone(resolved));
  }

  static start<C extends SoloSetup, S, A, O>(rules: GameRules<C, S, A, O>, input: unknown): GameSession<C, S, A, O> {
    const config = rules.setup(input);
    if (!Number.isInteger(config.seed) || config.seed < 0 || config.seed > 0xffffffff) {
      throw new Error("Seed must be an integer from 0 to 4294967295.");
    }
    if (!Array.isArray(config.lineup) || config.lineup.length === 0 ||
        !Array.from(config.lineup).every((seat) => seat?.kind === "human" || seat?.kind === "bot")) {
      throw new Error("Setup must resolve a human or bot for every seat.");
    }
    return new GameSession(rules, structuredClone(config));
  }

  static restore<C extends SoloSetup, S, A, O>(rules: GameRules<C, S, A, O>, data: unknown): GameSession<C, S, A, O> {
    if (!isObject(data) || data.game !== rules.id || data.version !== rules.version || !Array.isArray(data.actions)) {
      throw new Error("This session is incompatible with the current game.");
    }
    const session = GameSession.start(rules, data.config);
    if (!sameData(session.resolved, data.config)) throw new Error("The saved setup is incomplete or invalid.");
    for (const [index, action] of data.actions.entries()) {
      const error = session.submit(action);
      if (error !== null) throw new Error(`Replay diverged at action ${index + 1}: ${error}`);
    }
    return session;
  }

  /** Treat the live state as read-only outside the rules. Render a seat's observation. */
  get state(): S { return this.current; }
  get config(): C { return structuredClone(this.resolved); }
  get actions(): readonly A[] { return this.history.map(({ action }) => structuredClone(action)); }
  get revision(): number { return this.changes; }

  decision(): Decision<A> | null {
    const decision = this.rules.decision(this.current);
    if (decision === null) return null;
    if (!Number.isInteger(decision.seat) || !this.resolved.lineup[decision.seat]) {
      throw new Error("The decision names an invalid seat.");
    }
    return decision;
  }

  /** Call only for the current actor. Bots and humans take the same validated path. */
  submit(action: A): string | null {
    const decision = this.decision();
    if (decision === null) return "The game has ended.";
    const forced = decision.forced;
    if (forced !== undefined ? !sameData(forced, action) : !decision.actions.some((legal) => sameData(legal, action))) {
      return "This action is not legal for the current decision.";
    }
    const draft = structuredClone(this.current);
    const error = this.rules.apply(draft, structuredClone(action));
    if (error !== null) return error;
    this.history.push({
      before: this.current,
      action: structuredClone(action),
      humanChoice: forced === undefined && this.resolved.lineup[decision.seat].kind === "human",
    });
    this.current = draft;
    this.changes++;
    return null;
  }

  /** Restore the last human choice, including its subsequent automated actions. */
  undo(): boolean {
    const index = this.history.findLastIndex((entry) => entry.humanChoice);
    if (index < 0) return false;
    this.current = this.history[index].before;
    this.history.length = index;
    this.changes++;
    return true;
  }

  automatedAction(allBots = false): A | undefined {
    const decision = this.decision();
    if (decision === null) return undefined;
    if (decision.forced !== undefined) return structuredClone(decision.forced);
    const { seat, actions } = decision;
    if (!allBots && this.resolved.lineup[seat].kind === "human") return undefined;
    if (actions.length === 0) throw new Error(`Seat ${seat} has a decision with no legal actions.`);

    // Step and seat depend only on accepted history, so undo and replay rewind tie-breaking.
    const botSeed = this.resolved.seed ^ Math.imul(this.history.length + 1, 0x9e3779b1) ^
      Math.imul(seat + 1, 0x85ebca77);
    const observation = this.rules.observe(this.current, seat);
    return this.rules.bot(structuredClone(observation), structuredClone(actions), makeRng(botSeed));
  }

  export(): SessionRecord<C, A> {
    return {
      game: this.rules.id,
      version: this.rules.version,
      config: this.config,
      actions: [...this.actions],
    };
  }
}

export function readSave<C extends SoloSetup, S, A, O>(
  storage: Pick<Storage, "getItem">,
  key: string,
  rules: GameRules<C, S, A, O>,
): GameSession<C, S, A, O> | null {
  try {
    const saved = storage.getItem(key);
    return saved === null ? null : GameSession.restore(rules, JSON.parse(saved));
  } catch {
    return null;
  }
}

export function writeSave<C extends SoloSetup, S, A, O>(
  storage: Pick<Storage, "setItem">,
  key: string,
  session: GameSession<C, S, A, O>,
): void {
  storage.setItem(key, JSON.stringify(session.export()));
}

/** Include this in the designer's export with game-specific counters and public notes. */
export function playtestExport<C extends SoloSetup, S, A, O, T>(
  session: GameSession<C, S, A, O>,
  telemetry: T,
): { session: SessionRecord<C, A>; telemetry: T } {
  return { session: session.export(), telemetry: structuredClone(telemetry) };
}

/** Run the same validated setup and decisions with bots standing in for humans. */
export function simulate<C extends SoloSetup, S, A, O>(
  rules: GameRules<C, S, A, O>,
  input: unknown,
  maxSteps = 5000,
): GameSession<C, S, A, O> {
  if (!Number.isSafeInteger(maxSteps) || maxSteps < 0) throw new Error("Invalid simulation step limit.");
  const session = GameSession.start(rules, input);
  for (let step = 0; session.decision() !== null; step++) {
    if (step >= maxSteps) throw new Error(`Game stalled after ${maxSteps} actions (seed ${session.config.seed}).`);
    const action = session.automatedAction(true);
    if (action === undefined) throw new Error(`Missing automated action at step ${step + 1}.`);
    const error = session.submit(action);
    if (error !== null) throw new Error(`Automated action ${step + 1} rejected: ${error}`);
  }
  return session;
}
