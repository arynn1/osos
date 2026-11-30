import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import TimelineChart from "#lib/components/gantt/TimelineChart.svelte";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";

describe("TimelineChart", () => {
	it("describes every run and idle period for assistive tech", () => {
		render(TimelineChart, {
			props: {
				schedule: fcfs([
					{ id: "P1", arrival: 1, burst: 2 },
					{ id: "P2", arrival: 3, burst: 1 },
				]),
			},
		});

		expect(
			screen.getByRole("img", {
				name: "Idle from 0 to 1, P1 from 1 to 3, P2 from 3 to 4",
			}),
		).toBeInTheDocument();
	});

	it("labels each boundary time once", () => {
		const { container } = render(TimelineChart, {
			props: {
				schedule: fcfs([
					{ id: "P1", arrival: 0, burst: 2 },
					{ id: "P2", arrival: 0, burst: 3 },
				]),
			},
		});

		expect(
			[...container.querySelectorAll(".tick")].map((tick) => tick.textContent),
		).toEqual(["0", "2", "5"]);
	});
});
