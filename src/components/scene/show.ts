/**
 * Timing of one run through a scene. A run can be skipped (tap on the stage) and
 * cancelled (leaving the page). After cancel() nothing it waits for ever resolves,
 * so the code after an `await` simply never runs.
 */

const never = () => new Promise<void>(() => {});

export class Show {
  private skipping = false;
  private cancelled = false;
  private timers = new Map<ReturnType<typeof setTimeout>, () => void>();
  private animations: Animation[] = [];

  /** `still`: the visitor asked for reduced motion. */
  constructor(readonly still: boolean) {}

  /** No movement wanted, because of the setting or a tap. */
  get quick() {
    return this.still || this.skipping;
  }

  wait(ms: number): Promise<void> {
    if (this.cancelled) return never();
    if (this.skipping) return Promise.resolve();
    return new Promise((resolve) => {
      const timer = setTimeout(
        () => {
          this.timers.delete(timer);
          resolve();
        },
        this.still ? ms * 0.7 : ms,
      );
      this.timers.set(timer, resolve);
    });
  }

  move(el: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions): Promise<void> {
    if (this.cancelled) return never();
    if (this.quick || !el) return Promise.resolve();
    const animation = el.animate(frames, { fill: "both", ...options });
    this.animations.push(animation);
    const after = () => (this.cancelled ? never() : undefined);
    return animation.finished.then(after, after);
  }

  skip() {
    this.skipping = true;
    this.timers.forEach((resolve, timer) => {
      clearTimeout(timer);
      resolve();
    });
    this.timers.clear();
    this.animations.forEach((a) => a.finish());
  }

  cancel() {
    this.cancelled = true;
    this.timers.forEach((_, timer) => clearTimeout(timer));
    this.timers.clear();
    this.animations.forEach((a) => a.cancel());
  }
}
