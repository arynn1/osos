// Plain-language description of what happens at one tick of a schedule.
import { snapshotAt } from "./snapshot.ts";
import type { Schedule } from "./types.ts";

const list = (names: readonly string[]): string =>
	names.length <= 1
		? (names[0] ?? "")
		: `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

const ticks = (count: number): string =>
	`${count} ${count === 1 ? "tick" : "ticks"}`;

const ranBy = (
	segments: Schedule["segments"],
	process: string,
	at: number,
): number =>
	segments.reduce(
		(sum, segment) =>
			segment.kind === "run" && segment.process === process
				? sum +
					Math.min(Math.max(at - segment.start, 0), segment.end - segment.start)
				: sum,
		0,
	);

export function narrate(schedule: Schedule, time: number): string {
	const { segments, results } = schedule;
	if (results.length === 0) return "Add a process to see a schedule.";

	const snapshot = snapshotAt(schedule, time);
	const makespan = segments.at(-1)?.end ?? 0;
	const sentences: string[] = [];

	const finished = results
		.filter(({ completion }) => completion === time)
		.map(({ id }) => id);
	if (finished.length > 0)
		sentences.push(
			`${list(finished)} ${finished.length === 1 ? "finishes" : "finish"}.`,
		);

	const arrived = results
		.filter(({ arrival }) => arrival === time)
		.map(({ id }) => id);
	if (arrived.length > 0)
		sentences.push(
			`${list(arrived)} ${arrived.length === 1 ? "arrives" : "arrive"}.`,
		);

	const starting = segments.find((segment) => segment.start === time);
	const current = segments.find(
		(segment) => segment.start <= time && time < segment.end,
	);

	if (starting?.kind === "run") {
		const record = results.find(({ id }) => id === starting.process);
		if (record && record.start < time) {
			sentences.push(`${starting.process} resumes.`);
		} else {
			const waited = time - (record?.arrival ?? time);
			sentences.push(
				waited === 0
					? `${starting.process} starts right away.`
					: `${starting.process} starts after waiting ${ticks(waited)}.`,
			);
		}
	} else if (starting?.kind === "idle") {
		sentences.push(`The CPU idles until t = ${starting.end}.`);
	} else if (current?.kind === "run") {
		const burst = results.find(({ id }) => id === current.process)?.burst ?? 0;
		const done = ranBy(segments, current.process, time);
		sentences.push(
			`${current.process} keeps running (${done} of ${ticks(burst)} done).`,
		);
	} else if (current?.kind === "idle") {
		sentences.push("The CPU is idle.");
	}

	if (time >= makespan) sentences.push("All processes are done.");
	if (snapshot.ready.length > 0)
		sentences.push(`Waiting: ${snapshot.ready.join(", ")}.`);

	return sentences.join(" ");
}
