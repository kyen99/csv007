import type { ElectrobunConfig } from "electrobun";

export default {
	app: {
		name: "csv007",
		identifier: "dev.csv007.app",
		version: "1.0.0",
		fileAssociations: [
			{
				ext: ["csv"],
				name: "CSV Document",
				role: "Editor",
			},
		],
	},
	build: {
		copy: {
			"dist/index.html": "views/mainview/index.html",
			"dist/assets": "views/mainview/assets",
			"skills/csv007": "app/skills/csv007",
		},
		watchIgnore: ["dist/**"],
		mac: {
			bundleCEF: false,
			icons: "icon.iconset",
		},
		linux: {
			bundleCEF: false,
		},
		win: {
			bundleCEF: false,
		},
	},
	release: {
		baseUrl: "https://github.com/kyen99/csv007/releases/latest/download",
	},
} satisfies ElectrobunConfig;
