/**
 * Pretend phone calls: whether the other end picks up and when.
 * `random` is injectable (a function returning [0, 1), like Math.random) so the
 * numbers can be tested.
 */

/** A call that isn't answered rings this long, then times out. */
export const RING_TIMEOUT_SECONDS = 30;

/** Calls are usually answered after about this many seconds. */
const TYPICAL_ANSWER_SECONDS = 10;
const ANSWER_SPREAD_SECONDS = 3;
const MIN_ANSWER_SECONDS = 2;
/** Always well inside the ring timeout. */
const MAX_ANSWER_SECONDS = 20;

/** Whether a contact with this chance (0-1) answers this call. */
export function willAnswer(chance: number, random: () => number = Math.random): boolean {
    return random() < chance;
}

/**
 * How many seconds it takes to answer: normally distributed around 10 seconds
 * (most calls land within 7-13), so every call differs a little, with the
 * odd quick pick-up or slow one.
 */
export function sampleAnswerDelay(random: () => number = Math.random): number {
    // Box-Muller transform; `1 - random()` keeps the logarithm away from 0.
    const u1 = 1 - random();
    const u2 = random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);

    const seconds = Math.round(TYPICAL_ANSWER_SECONDS + z * ANSWER_SPREAD_SECONDS);
    return Math.min(Math.max(seconds, MIN_ANSWER_SECONDS), MAX_ANSWER_SECONDS);
}
