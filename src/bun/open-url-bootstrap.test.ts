import { expect, test } from "bun:test";
import EventEmitter from "node:events";
import { registerOpenUrlHandler } from "./open-url-bootstrap";

test("replays an open-url event emitted before the application subscribes", () => {
	const emitter = new EventEmitter();
	const received: string[] = [];

	emitter.emit("open-url", { data: { url: "file:///tmp/cold.csv" } });

	registerOpenUrlHandler(emitter, (event) => {
		const openUrlEvent = event as { data: { url: string } };
		received.push(openUrlEvent.data.url);
	});

	emitter.emit("open-url", { data: { url: "file:///tmp/warm.csv" } });

	expect(received).toEqual(["file:///tmp/cold.csv", "file:///tmp/warm.csv"]);
});
