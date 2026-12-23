import { describe, expect, it, vi } from "vitest";
import { LiveCheck } from "./liveCheck.ts";

function setup(reads: string[], busy = () => false) {
    const onChange = vi.fn();
    const probe = vi.fn(async () => {
        const next = reads.shift();
        if (next === undefined) throw new Error("offline");
        return next;
    });
    return { check: new LiveCheck({ probe, busy, onChange }), probe, onChange };
}

describe("LiveCheck", () => {
    it("refreshes only when the fingerprint moves away from the baseline", async () => {
        const { check, onChange } = setup(["a", "b"]);
        check.setBaseline("a");
        await check.check();
        expect(onChange).not.toHaveBeenCalled();
        await check.check();
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith("b", "a");
    });

    it("does not check again until the change is dealt with", async () => {
        const { check, probe, onChange } = setup(["b", "b"]);
        check.setBaseline("a");
        let finish = () => {};
        onChange.mockReturnValueOnce(new Promise<void>((resolve) => (finish = resolve)));
        const first = check.check();
        await vi.waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
        await check.check();
        expect(probe).toHaveBeenCalledTimes(1);
        finish();
        await first;
        await check.check();
        expect(probe).toHaveBeenCalledTimes(2);
    });

    it("takes its first read as the baseline when it has none", async () => {
        const { check, onChange } = setup(["a", "a", "b"]);
        await check.check();
        await check.check();
        expect(onChange).not.toHaveBeenCalled();
        await check.check();
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it("does not check while a refresh runs, nor twice at once", async () => {
        let busy = true;
        const { check, probe } = setup(["a", "b"], () => busy);
        await check.check();
        expect(probe).not.toHaveBeenCalled();
        busy = false;
        await Promise.all([check.check(), check.check()]);
        expect(probe).toHaveBeenCalledTimes(1);
    });

    it("leaves a refresh that started during the probe alone", async () => {
        let busy = false;
        const onChange = vi.fn();
        const check = new LiveCheck({
            probe: async () => {
                busy = true;
                return "b";
            },
            busy: () => busy,
            onChange,
        });
        check.setBaseline("a");
        await check.check();
        expect(onChange).not.toHaveBeenCalled();
    });

    it("backs off after failed probes, 1, 2, 4 then 8 ticks, and checks every tick again once one answers", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        let answer: string | null = null;
        const probe = vi.fn(async () => {
            if (answer === null) throw new Error("GitHub gave up");
            return answer;
        });
        const check = new LiveCheck({ probe, busy: () => false, onChange: vi.fn() });
        const probedAt: number[] = [];
        for (let tick = 0; tick < 40; tick++) {
            const before = probe.mock.calls.length;
            if (tick === 30) answer = "a";
            await check.check();
            if (probe.mock.calls.length > before) probedAt.push(tick);
        }
        // Fails at 0, 2, 5, 10, 19, 28; answers at 37, then every tick.
        expect(probedAt).toEqual([0, 2, 5, 10, 19, 28, 37, 38, 39]);
        warn.mockRestore();
    });

    it("logs a failed probe and keeps going", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const { check, onChange } = setup([]);
        check.setBaseline("a");
        await check.check();
        expect(onChange).not.toHaveBeenCalled();
        expect(warn).toHaveBeenCalledWith("Live change check failed:", expect.any(Error));
        warn.mockRestore();
    });
});
