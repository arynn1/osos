<script lang="ts">
interface Props {
	edge?: "top" | "bottom";
}

let { edge = "top" }: Props = $props();
</script>

<span class="mark" data-edge={edge} data-side="start" aria-hidden="true"></span>
<span class="mark" data-edge={edge} data-side="end" aria-hidden="true"></span>

<style>
.mark {
	position: absolute;
	z-index: var(--z-raised);
	display: none;
	width: 0.6875rem;
	height: 0.6875rem;
	pointer-events: none;
	translate: -50% -50%;
	background:
		linear-gradient(var(--color-text-muted), var(--color-text-muted)) center /
		1px 100% no-repeat,
		linear-gradient(var(--color-text-muted), var(--color-text-muted)) center /
		100% 1px no-repeat;
}

.mark[data-edge="top"] {
	top: 0;
}

.mark[data-edge="bottom"] {
	top: 100%;
}

.mark[data-side="start"] {
	left: -0.5px;
}

.mark[data-side="end"] {
	left: calc(100% + 0.5px);
}

@media (min-width: 82rem) {
	.mark {
		display: block;
	}
}
</style>
