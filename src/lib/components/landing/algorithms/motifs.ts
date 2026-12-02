// Chip scenes that sum up each algorithm on its landing card.

export type Transfer = "run" | "preempt" | "cycle";

export interface MotifChip {
	id: string;
	caption: string;
	ticks?: number;
	ran?: number;
}

export interface Motif {
	running: MotifChip;
	queue: readonly MotifChip[];
	transfer: Transfer;
	note?: string;
}

export const MOTIFS: Readonly<Record<string, Motif>> = {
	fcfs: {
		running: { id: "P1", caption: "t = 0" },
		queue: [
			{ id: "P2", caption: "t = 1" },
			{ id: "P3", caption: "t = 2" },
			{ id: "P4", caption: "t = 3" },
			{ id: "P5", caption: "t = 4" },
		],
		transfer: "run",
	},
	sjf: {
		running: { id: "P3", caption: "1 tick" },
		queue: [
			{ id: "P4", caption: "2", ticks: 2 },
			{ id: "P2", caption: "3", ticks: 3 },
			{ id: "P5", caption: "3", ticks: 3 },
			{ id: "P1", caption: "5", ticks: 5 },
		],
		transfer: "run",
	},
	srtf: {
		running: { id: "P3", caption: "1 left" },
		queue: [
			{ id: "P2", caption: "2 left", ticks: 3, ran: 1 },
			{ id: "P1", caption: "4 left", ticks: 5, ran: 1 },
		],
		transfer: "preempt",
	},
	priority: {
		running: { id: "P2", caption: "#1" },
		queue: [
			{ id: "P4", caption: "#2" },
			{ id: "P1", caption: "#3" },
			{ id: "P3", caption: "#4" },
			{ id: "P5", caption: "#5" },
		],
		transfer: "run",
	},
	"round-robin": {
		running: { id: "P1", caption: "2 of 5" },
		queue: [
			{ id: "P2", caption: "3" },
			{ id: "P3", caption: "1" },
			{ id: "P4", caption: "2" },
			{ id: "P5", caption: "3" },
		],
		transfer: "cycle",
		note: "q = 2",
	},
};
