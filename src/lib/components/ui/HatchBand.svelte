<script lang="ts">
import Frame from "./Frame.svelte";
import FrameMarks from "./FrameMarks.svelte";
</script>

<Frame class="hatch-band">
	<FrameMarks edge="top" />
	<div class="band hatch" aria-hidden="true"></div>
</Frame>

<style>
.band {
	height: var(--band-height);
	border-bottom: var(--hairline);
}
</style>
