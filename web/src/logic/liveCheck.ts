export const LIVE_PROBE_MS = 15_000;

// After a failed probe the next ones wait 1, 2, 4, then 8 ticks: 15 seconds up to 2 minutes.
const MAX_SKIPPED_TICKS = 8;

export interface LiveCheckOptions {
    /** Reads the change fingerprint. */
    probe: () => Promise<string>;
    /** True while a refresh runs; a check then does nothing. */
    busy: () => boolean;
    /**
     * Called when the fingerprint moved away from the baseline, with both. The next check waits for
     * the promise it returns, if any.
     */
    onChange: (now: string, baseline: string) => void | Promise<void>;
}

/**
 * Live mode's change check: a cheap probe whose result is compared with the one read as the last
 * refresh started. Without a baseline (live mode was just turned on) the first probe becomes it.
 * A probe that fails, a query GitHub gave up on included, backs the next ones off, so a check that
 * keeps failing does not ask GitHub again every tick.
 */
export class LiveCheck {
    #baseline: string | null = null;
    #inFlight = false;
    #failures = 0;
    #skip = 0;
    readonly #options: LiveCheckOptions;

    constructor(options: LiveCheckOptions) {
        this.#options = options;
    }

    setBaseline(fingerprint: string | null): void {
        this.#baseline = fingerprint;
    }

    async check(): Promise<void> {
        if (this.#inFlight || this.#options.busy()) return;
        if (this.#skip > 0) {
            this.#skip--;
            return;
        }
        this.#inFlight = true;
        try {
            const fingerprint = await this.#options.probe();
            this.#failures = 0;
            if (this.#baseline === null) this.#baseline = fingerprint;
            else if (fingerprint !== this.#baseline && !this.#options.busy()) {
                await this.#options.onChange(fingerprint, this.#baseline);
            }
        } catch (error) {
            console.warn("Live change check failed:", error);
            this.#skip = Math.min(2 ** this.#failures, MAX_SKIPPED_TICKS);
            this.#failures++;
        } finally {
            this.#inFlight = false;
        }
    }
}
