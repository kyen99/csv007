import EventEmitter from "node:events";

type PendingOpenUrlEvent = {
	target: EventEmitter;
	args: unknown[];
};

const originalEmit = EventEmitter.prototype.emit;
const pendingOpenUrlEvents: PendingOpenUrlEvent[] = [];

// Electrobun installs its native URL callback while its SDK module is being
// imported. On a cold Finder launch, that callback can emit before application
// code gets a chance to subscribe. Capture only that short import-time gap.
EventEmitter.prototype.emit = function emitWithOpenUrlBuffer(
	eventName: string | symbol,
	...args: unknown[]
): boolean {
	if (eventName === "open-url" && this.listenerCount(eventName) === 0) {
		pendingOpenUrlEvents.push({ target: this, args });
	}
	return originalEmit.call(this, eventName, ...args);
};

export function registerOpenUrlHandler(
	emitter: EventEmitter,
	handler: (...args: unknown[]) => void,
): void {
	emitter.on("open-url", handler);
	EventEmitter.prototype.emit = originalEmit;

	for (const pending of pendingOpenUrlEvents) {
		if (pending.target === emitter) {
			originalEmit.call(emitter, "open-url", ...pending.args);
		}
	}
	pendingOpenUrlEvents.length = 0;
}
