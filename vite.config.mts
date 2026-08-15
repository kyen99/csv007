import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { electrobunViteAliases } from "./.hutch/devkit/api/config/electrobun-vite.ts";

export default defineConfig({
	plugins: [react()],
	root: "src/mainview",
	resolve: {
		alias: [
			...electrobunViteAliases(resolve(import.meta.dirname, ".hutch/devkit")),
			{
				find: "@",
				replacement: resolve(import.meta.dirname, "./src/mainview"),
			},
			{
				find: "@shared",
				replacement: resolve(import.meta.dirname, "./src/shared"),
			},
		],
	},
	build: {
		outDir: "../../dist",
		emptyOutDir: true,
	},
	server: {
		port: 5173,
		strictPort: true,
	},
});
