import { isTransientHttpError } from "../../adapters/http";

const MAX_CAUSE_DEPTH = 5;

/**
 * Whether a failure comes from a temporary upstream problem (maintenance, overload, network),
 * possibly wrapped by an adapter.
 *
 * @param error - The failure.
 * @returns Whether waiting and trying again can succeed.
 */
export const isTransientFailure = (error: unknown): boolean => {
	let current = error;

	for (let depth = 0; depth < MAX_CAUSE_DEPTH; depth += 1) {
		if (isTransientHttpError(current)) {
			return true;
		}

		if (!(current instanceof Error) || current.cause === undefined) {
			return false;
		}

		current = current.cause;
	}

	return false;
};

type RetryOptions = {
	/** Pause before the next attempt, longer after each failure. */
	delayMs: (attempt: number) => number;
	maxAttempts: number;
	onRetry?: (error: unknown, attempt: number, delayMs: number) => void;
	sleep?: (durationMs: number) => Promise<void>;
};

const defaultSleep = async (durationMs: number) => {
	return new Promise<void>((resolve) => {
		setTimeout(resolve, durationMs);
	});
};

/**
 * Run a task again after a pause while it fails for a temporary upstream reason. The per-request
 * retries of the HTTP client only cover a few seconds, which is shorter than an API maintenance.
 *
 * @param task - The task to run; it must be safe to restart.
 * @param options - Attempts and pauses.
 * @param options.delayMs - Pause before the next attempt, from the number of attempts made.
 * @param options.maxAttempts - Total number of attempts.
 * @param options.onRetry - Called before each pause.
 * @param options.sleep - Waits for a duration.
 * @returns The task result.
 */
export const retryTransient = async <Result>(
	task: () => Promise<Result>,
	{ delayMs, maxAttempts, onRetry, sleep = defaultSleep }: RetryOptions,
): Promise<Result> => {
	for (let attempt = 1; ; attempt += 1) {
		try {
			return await task();
		} catch (error) {
			if (attempt >= maxAttempts || !isTransientFailure(error)) {
				throw error;
			}

			const pause = delayMs(attempt);

			onRetry?.(error, attempt, pause);
			await sleep(pause);
		}
	}
};
