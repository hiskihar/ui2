import { sampleAnswerDelay, willAnswer } from './call-sim';

/** A repeatable pseudo-random sequence (mulberry32). */
function seeded(seed: number): () => number {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

describe('call simulation', () => {
    it('answers about as often as the chance says', () => {
        const random = seeded(1);
        const answered = Array.from({ length: 10000 }, () => willAnswer(0.99, random)).filter(Boolean).length;
        expect(answered / 10000).toBeGreaterThan(0.98);
        expect(answered / 10000).toBeLessThan(1);

        const half = Array.from({ length: 10000 }, () => willAnswer(0.3, random)).filter(Boolean).length;
        expect(half / 10000).toBeGreaterThan(0.27);
        expect(half / 10000).toBeLessThan(0.33);
    });

    it('never answers with chance 0 and always with chance 1', () => {
        expect(willAnswer(0, () => 0)).toBe(false);
        expect(willAnswer(1, () => 0.999999)).toBe(true);
    });

    it('answers mostly around 10 seconds, but not always the same', () => {
        const random = seeded(2);
        const delays = Array.from({ length: 5000 }, () => sampleAnswerDelay(random));

        const mean = delays.reduce((a, b) => a + b, 0) / delays.length;
        expect(mean).toBeGreaterThan(9.5);
        expect(mean).toBeLessThan(10.5);
        expect(delays.filter(d => d >= 6 && d <= 14).length / delays.length).toBeGreaterThan(0.8);
        expect(new Set(delays).size).toBeGreaterThan(8);
    });

    it('keeps the delay within bounds, well inside the ring timeout', () => {
        for (const extreme of [0, 0.000001, 0.5, 0.999999]) {
            const delay = sampleAnswerDelay(() => extreme);
            expect(delay).toBeGreaterThanOrEqual(2);
            expect(delay).toBeLessThanOrEqual(45);
        }
    });
});
