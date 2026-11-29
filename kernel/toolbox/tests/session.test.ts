import { afterEach, describe, expect, test, vi } from "vitest";
import { makeRng, nextInt, type RngState } from "../src/rng";
import {
  GameSession,
  playtestExport,
  readSave,
  simulate,
  writeSave,
  type GameRules,
  type SoloSetup,
} from "../src/session";
import { awaitingChoices, beginSealed, commitChoice, ownChoice, revealChoices } from "../src/simultaneous";
import { SoloScheduler } from "../src/solo";

interface Setup extends SoloSetup { target: number }
interface State { step: number; score: number; secret: string; rng: RngState }
interface Action { value: number }
interface Observation { step: number }
const moves = [{ value: 1 }, { value: 2 }];

function fixture(secret = "north"): GameRules<Setup, State, Action, Observation> {
  return {
    id: "session-fixture",
    version: 1,
    setup(input) {
      const settings = input as Partial<Setup>;
      if (settings === null || typeof settings !== "object") throw new Error("Setup required");
      const target = settings.target ?? 5;
      if (![5, 8].includes(target)) throw new Error("Invalid target");
      return { seed: settings.seed ?? 971, lineup: [{ kind: "human" }, { kind: "bot" }, { kind: "bot" }], target };
    },
    create(config) {
      return { step: 0, score: config.target, rng: makeRng(config.seed), secret };
    },
    apply(s, action) {
      s.step++;
      s.score += action.value + nextInt(s.rng, 3);
      return action.value === 9 ? "Rules rejected the move" : null;
    },
    decision(s) {
      // Seat 2 reacts on seat 0's turn, then seat 0 has no available reaction.
      const seat = [0, 2, 0, 1, 0][s.step];
      if (seat === undefined) return null;
      if (s.step === 2) return { seat, actions: [], forced: { value: 0 } };
      return { seat, actions: s.step === 4 ? [...moves, { value: 9 }, { value: 0 }] : moves };
    },
    observe(state) { return { step: state.step }; },
    bot(_observation, legal, rng) { return legal[nextInt(rng, legal.length)]; },
  };
}

describe("solo session", () => {
  test("resolves the same validated settings for play, simulation, and replay", () => {
    const rules = fixture();
    const defaults = GameSession.start(rules, {});
    expect(defaults.config).toEqual({
      seed: 971,
      target: 5,
      lineup: [{ kind: "human" }, { kind: "bot" }, { kind: "bot" }],
    });
    expect(defaults.state.score).toBe(5);
    expect(GameSession.start(rules, { target: 8 }).state.score).toBe(8);
    expect(() => GameSession.start(rules, { seed: -1 })).toThrow("Seed");
    expect(() => simulate(rules, { target: 6 })).toThrow("Invalid target");
    const full = simulate(rules, { target: 8, seed: 0 }, 5);
    expect(full.decision()).toBeNull();
    expect(full.actions).toHaveLength(5);
    expect(full.state.rng.calls).toBe(5);
    expect(() => simulate(rules, {}, 3)).toThrow("stalled after 3 actions");
    const payload = JSON.parse(JSON.stringify(playtestExport(full, { label: "trial" })));
    expect(payload.telemetry).toEqual({ label: "trial" });
    expect(GameSession.restore(rules, payload.session).state).toEqual(full.state);
  });

  test("undo rolls back bots, forced passes and both streams of randomness", () => {
    const session = GameSession.start(fixture(), {});
    const before = session.state;
    expect(session.automatedAction()).toBeUndefined();
    expect(session.submit(moves[0])).toBeNull();
    expect(session.decision()?.seat).toBe(2);
    const choice = session.automatedAction()!;
    expect(session.submit(choice)).toBeNull();
    expect(session.automatedAction()).toEqual({ value: 0 });
    expect(session.submit({ value: 0 })).toBeNull();
    expect(session.submit(session.automatedAction()!)).toBeNull();
    const reached = session.state;
    expect(session.decision()?.seat).toBe(0);
    expect(session.automatedAction()).toBeUndefined(); // Voluntary pass is a choice.
    expect(session.undo()).toBe(true);
    expect(session.actions).toEqual([]);
    expect(session.state).toEqual(before);
    expect(session.submit(moves[0])).toBeNull();
    expect(session.automatedAction()).toEqual(choice);
    for (let step = 0; step < 3; step++) expect(session.submit(session.automatedAction()!)).toBeNull();
    expect(session.state).toEqual(reached);
  });

  test("rejects invalid actions without retaining draft mutations", () => {
    const session = GameSession.start(fixture(), {});
    expect(session.submit({ value: 9 })).toMatch(/not legal/);
    expect(session.submit(moves[0])).toBeNull();
    for (let step = 0; step < 3; step++) expect(session.submit(session.automatedAction()!)).toBeNull();
    const before = session.export();
    const state = structuredClone(session.state);
    expect(session.submit({ value: 9 })).toBe("Rules rejected the move");
    expect(session.state).toEqual(state);
    expect(session.export()).toEqual(before);
  });

  test("an unseen state change leaves policy inputs and the seeded choice unchanged", () => {
    const positions = ["north", "south"].map((secret) => {
      const rules = fixture(secret);
      const bot = vi.fn(rules.bot);
      const session = GameSession.start({ ...rules, bot }, {});
      expect(session.submit(moves[0])).toBeNull();
      const rngBefore = structuredClone(session.state.rng);
      const choice = session.automatedAction();
      expect(session.state.rng).toEqual(rngBefore);
      expect(bot).toHaveBeenCalledWith({ step: 1 }, moves, expect.anything());
      return choice;
    });
    expect(positions[0]).toEqual(positions[1]);
  });

  test("opening setup leaves a save intact and restore rejects incompatible data", () => {
    const rules = fixture();
    const session = GameSession.start(rules, { target: 8, seed: 553 });
    const storage = new Map<string, string>();
    const adapter = { setItem: storage.set.bind(storage), getItem: (key: string) => storage.get(key) ?? null };
    expect(readSave(adapter, "game", rules)).toBeNull();
    expect(session.submit(moves[1])).toBeNull();
    writeSave(adapter, "game", session);
    const original = storage.get("game");
    GameSession.start(rules, { target: 5, seed: 1 }); // Editing or previewing setup has no storage side effect.
    expect(storage.get("game")).toBe(original);
    const resumed = readSave(adapter, "game", rules)!;
    expect(resumed.export()).toEqual(session.export());
    expect(resumed.state).toEqual(session.state);
    expect(resumed.automatedAction()).toEqual(session.automatedAction());
    expect(readSave(adapter, "game", { ...rules, version: 2 })).toBeNull();
    for (const corrupt of [{...session.export(), config: {}}, {...session.export(), actions: [{ value: 49 }]}]) {
      storage.set("game", JSON.stringify(corrupt));
      expect(readSave(adapter, "game", rules)).toBeNull();
    }
    storage.set("game", "{");
    expect(readSave(adapter, "game", rules)).toBeNull();
  });
});

describe("automatic scheduling", () => {
  afterEach(() => vi.useRealTimers());

  test("drives interrupts and forced passes, leaving control at the next human choice", () => {
    vi.useFakeTimers();
    const session = GameSession.start(fixture(), {});
    const scheduler = new SoloScheduler();
    const seen: number[] = [];
    const accept = (action: Action, actor: number) => {
      seen.push(actor);
      expect(session.submit(action)).toBeNull();
      scheduler.sync(session, accept, 25);
    };
    scheduler.sync(session, accept, 25);
    vi.runAllTimers();
    expect(seen).toEqual([]);
    expect(session.submit(moves[0])).toBeNull();

    scheduler.sync(session, accept, null);
    vi.runAllTimers();
    expect(seen).toEqual([]);

    scheduler.sync(session, accept, 25);
    vi.runAllTimers();
    expect(seen).toEqual([2, 0, 1]);
    expect(session.decision()?.seat).toBe(0);
  });

  test("cancellation, undo and the end of a game clear obsolete work", () => {
    vi.useFakeTimers();
    const session = GameSession.start(fixture(), {});
    const scheduler = new SoloScheduler();
    const accept = vi.fn();
    expect(session.submit(moves[0])).toBeNull();
    scheduler.sync(session, accept, 12);
    scheduler.cancel();
    vi.runAllTimers();
    expect(accept).not.toHaveBeenCalled();

    scheduler.sync(session, accept, 12);
    expect(session.undo()).toBe(true);
    vi.runAllTimers();
    expect(accept).not.toHaveBeenCalled();

    expect(session.submit(moves[0])).toBeNull();
    scheduler.sync(session, accept, 12);
    for (let step = 0; step < 4; step++) expect(session.submit(session.automatedAction(true)!)).toBeNull();
    scheduler.sync(session, accept, 12);
    vi.runAllTimers();
    expect(accept).not.toHaveBeenCalled();
  });
});

test("sealed choices can be read by their owner and are revealed together in seat order", () => {
  const sealed = beginSealed<{ bid: number }>([0, 2]);
  expect(commitChoice(sealed, 1, { bid: 3 })).toMatch(/cannot submit/);
  const bid = { bid: 2 };
  expect(commitChoice(sealed, 2, bid)).toBeNull();
  bid.bid = 50;
  expect(ownChoice(sealed, 2)).toEqual({ bid: 2 });
  expect(ownChoice(sealed, 0)).toBeUndefined();
  expect(revealChoices(sealed)).toBeNull();
  expect(awaitingChoices(sealed)).toEqual([0]);
  expect(commitChoice(sealed, 2, { bid: 3 })).toMatch(/already submitted/);
  expect(commitChoice(sealed, 0, { bid: 1 })).toBeNull();
  expect(revealChoices(sealed)).toEqual([{ seat: 0, choice: { bid: 1 } }, { seat: 2, choice: { bid: 2 } }]);
});
