import "@testing-library/jest-dom/vitest";

Element.prototype.animate ??= function animate() {
	const animation = {
		onfinish: null as (() => void) | null,
		cancel() {},
		finished: Promise.resolve(),
	};
	queueMicrotask(() => animation.onfinish?.());
	return animation as unknown as Animation;
};

Element.prototype.getAnimations ??= () => [];
