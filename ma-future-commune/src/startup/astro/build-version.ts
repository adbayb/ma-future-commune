import { execFileSync } from "node:child_process";

/**
 * Resolve the commit the site is built from: the CI commit, else the local checkout.
 *
 * @param environment - Process environment.
 * @param readGitCommit - Reads the current local commit hash.
 * @returns The full commit hash, or `unknown` when it cannot be determined.
 */
export const resolveBuildVersion = (
	environment: Readonly<Record<string, string | undefined>>,
	readGitCommit: () => string,
) => {
	const ciCommit = environment.GITHUB_SHA?.trim();

	if (ciCommit !== undefined && ciCommit !== "") {
		return ciCommit;
	}

	try {
		return readGitCommit().trim() || "unknown";
	} catch {
		return "unknown";
	}
};

const SHORT_HASH_LENGTH = 7;

/**
 * Shorten a commit hash the way `git` does by default.
 *
 * @param commit - Full commit hash, or `unknown`.
 * @returns The first characters of the hash (`unknown` is kept as is).
 */
export const toShortHash = (commit: string) => {
	return commit === "unknown" ? commit : commit.slice(0, SHORT_HASH_LENGTH);
};

/**
 * Short commit hash of this build, exposed in a `<meta name="version">` tag to identify the
 * deployed version.
 */
export const BUILD_VERSION = toShortHash(
	resolveBuildVersion(process.env, () => {
		return execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: "pipe" });
	}),
);
