<script lang="ts">
import ArrowRight from "@lucide/svelte/icons/arrow-right";
import ArrowUp from "@lucide/svelte/icons/arrow-up";
import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
import { ALGORITHMS } from "#lib/algorithms/registry.ts";
import Aurora from "#lib/components/ui/aurora/Aurora.svelte";
import Frame from "#lib/components/ui/Frame.svelte";
import FrameMarks from "#lib/components/ui/FrameMarks.svelte";
import GitHubMark from "#lib/components/ui/GitHubMark.svelte";
import {
	type Contributor,
	loadContributors,
	REPOSITORY,
} from "#lib/site/github.ts";

let contributors = $state<Contributor[]>([]);

const sessionCache = (): Storage | undefined => {
	try {
		return window.sessionStorage;
	} catch {
		return undefined;
	}
};

$effect(() => {
	let isCurrent = true;
	loadContributors(fetch, sessionCache()).then((list) => {
		if (isCurrent) contributors = list;
	});
	return () => {
		isCurrent = false;
	};
});
</script>

<footer class="site-footer">
	<Frame class="footer-frame">
		<FrameMarks edge="top" />
		<div class="band hatch" aria-hidden="true"></div>

		<div class="closing">
			<Aurora />
			<div class="copy">
				<p class="eyebrow tone-accent">03 / Why it matters</p>
				<h2 class="title">Time, well shared.</h2>
				<p class="body">
					Every app you open competes for the same processor. CPU scheduling
					decides who runs next, for how long, and who waits, thousands of times
					a second. Get it right and everything feels instant. Get it wrong and
					the fastest machine feels slow.
				</p>
			</div>
		</div>

		<nav class="links" aria-label="Algorithms">
			<ul class="strip">
				{#each ALGORITHMS as algorithm (algorithm.slug)}
					<li>
						<a class="cell" href="/{algorithm.slug}">
							<span>{algorithm.shortName}</span>
							<ArrowRight class="arrow" size={14} aria-hidden="true" />
						</a>
					</li>
				{/each}
				<li>
					<a class="cell" href="/compare">
						<span>Compare</span>
						<ArrowRight class="arrow" size={14} aria-hidden="true" />
					</a>
				</li>
				<li>
					<a class="cell" href="#top">
						<span>Back to top</span>
						<ArrowUp class="arrow" size={14} aria-hidden="true" />
					</a>
				</li>
			</ul>
		</nav>

		<div class="bottom">
			<a
				class="repo"
				href={REPOSITORY.url}
				target="_blank"
				rel="noopener noreferrer"
			>
				<GitHubMark />
				<span class="eyebrow">{REPOSITORY.slug}</span>
				<ArrowUpRight class="arrow" size={14} aria-hidden="true" />
			</a>

			{#if contributors.length > 0}
				<ul class="contributors" aria-label="Contributors">
					{#each contributors as contributor (contributor.login)}
						<li class="contributor">
							<a
								class="avatar"
								href={contributor.profile}
								target="_blank"
								rel="noopener noreferrer"
								title={contributor.login}
							>
								<img
									src={contributor.avatar}
									alt={contributor.login}
									width="24"
									height="24"
									loading="lazy"
									decoding="async"
								>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</Frame>
</footer>

<style>
.site-footer {
	border-top: var(--hairline);
}

.band {
	height: var(--band-height);
	border-bottom: var(--hairline);
}

.closing {
	position: relative;
	overflow: hidden;
}

.copy {
	position: relative;
	z-index: 1;
	display: grid;
	gap: var(--space-6);
	padding: var(--space-16) var(--gutter) 16rem;
}

.title {
	font-size: var(--text-display);
	line-height: var(--leading-display);
	letter-spacing: var(--tracking-display);
}

.body {
	max-width: 44rem;
	font-size: var(--text-lg);
	color: var(--color-text-muted);
}

@media (min-width: 1024px) {
	.closing {
		min-height: 30rem;
	}

	.copy {
		padding-block-end: var(--space-12);
	}
}

.strip {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	border-top: var(--hairline);
}

.strip li {
	border-bottom: var(--hairline);
}

.strip li:nth-child(odd) {
	border-right: var(--hairline);
}

.strip li:last-child {
	grid-column: 1 / -1;
	border-right: 0;
}

.cell {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--space-3);
	min-height: 3.5rem;
	padding-inline: var(--gutter);
	font-size: var(--text-sm);
	font-weight: var(--weight-medium);
	color: var(--color-text-muted);
	transition:
		background-color var(--duration-fast) var(--ease-out),
		color var(--duration-fast) var(--ease-out);
}

.cell span {
	white-space: nowrap;
}

.cell :global(.arrow) {
	transition: transform var(--duration-fast) var(--ease-out);
}

.cell:focus-visible {
	outline-offset: -2px;
}

@media (hover: hover) {
	.cell:hover {
		color: var(--color-text);
		background: var(--color-tint);
	}

	.cell:hover :global(.arrow) {
		color: var(--color-accent);
		transform: translateX(2px);
	}

	.cell[href="#top"]:hover :global(.arrow) {
		transform: translateY(-2px);
	}
}

@media (min-width: 1024px) {
	.strip {
		grid-template-columns: repeat(7, minmax(0, 1fr));
	}

	.cell {
		padding-inline: var(--space-6);
	}

	.strip li,
	.strip li:nth-child(odd) {
		border-right: var(--hairline);
	}

	.strip li:last-child {
		grid-column: auto;
		border-right: 0;
	}
}

.bottom {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--space-4) var(--space-6);
	padding: var(--space-5) var(--gutter);
}

.repo {
	display: inline-flex;
	align-items: center;
	gap: var(--space-2);
	min-height: var(--control-height);
	color: var(--color-text-muted);
	transition: color var(--duration-fast) var(--ease-out);
}

.repo :global(.arrow) {
	transition: transform var(--duration-fast) var(--ease-out);
}

.contributors {
	display: flex;
	padding-inline-start: var(--space-2);
}

.contributor {
	animation: fade-in var(--duration-normal) var(--ease-out) both;
}

.contributor + .contributor {
	margin-inline-start: -0.1875rem;
}

.avatar {
	position: relative;
	display: block;
	border-radius: 50%;
	transition: transform var(--duration-fast) var(--ease-out);
}

.avatar img {
	width: 1.5rem;
	height: 1.5rem;
	border-radius: 50%;
	object-fit: cover;
	background: var(--color-surface-raised);
	box-shadow:
		0 0 0 1px var(--color-line-strong),
		0 0 0 3px var(--color-bg);
}

.avatar:focus-visible {
	z-index: 1;
}

@media (hover: hover) {
	.repo:hover {
		color: var(--color-text);
	}

	.repo:hover :global(.arrow) {
		color: var(--color-accent);
		transform: translate(2px, -2px);
	}

	.avatar:hover {
		z-index: 1;
		transform: translateY(-2px);
	}

	.avatar:hover img {
		box-shadow:
			0 0 0 1px var(--color-accent),
			0 0 0 3px var(--color-bg);
	}
}

@keyframes fade-in {
	from {
		opacity: 0;
	}
}
</style>
