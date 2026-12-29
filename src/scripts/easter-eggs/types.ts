/**
 * Contract that every Easter Egg module implements.
 *
 * Think of this like a Java interface or a C++ abstract base class:
 * each easter egg is completely self-contained and registers its own
 * triggers inside `init()`, returning a cleanup function to detach listeners.
 */
export interface EasterEgg {
  /** Unique identifier (used for diagnostics and tracking) */
  readonly id: string;
  /** Short human-readable summary of the easter egg */
  readonly description: string;
  /** Activates listeners/behaviors and returns a cleanup callback */
  init(): () => void;
}
