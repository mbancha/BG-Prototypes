import type { GameSession, SoloSetup } from "./session";

/** Schedule one automatic action. Synchronize again after every accepted action. */
export class SoloScheduler {
  private timer: ReturnType<typeof setTimeout> | undefined;

  cancel(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  sync<C extends SoloSetup, S, A, O>(
    session: GameSession<C, S, A, O>,
    onAction: (action: A, actor: number) => void,
    delayMs: number | null,
  ): void {
    this.cancel();
    const decision = session.decision();
    if (decision === null) return;
    const forced = decision.forced !== undefined;
    if (!forced && delayMs === null) return;
    const action = session.automatedAction();
    if (action === undefined) return;
    const revision = session.revision;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (session.revision === revision) onAction(action, decision.seat);
    }, forced ? 0 : delayMs ?? 0);
  }
}
