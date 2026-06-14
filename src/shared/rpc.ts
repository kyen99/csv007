import type { RPCSchema } from "electrobun/bun";
import type {
	AgentSkillInstallResult,
	AgentSkillTarget,
	AppSettings,
	LoadedCsv,
	OpenFileDialogResult,
	RpcResult,
	SaveFileResult,
	SetCellResult,
} from "./types";

export type CsvRpcType = {
	bun: RPCSchema<{
		requests: {
			openFileDialog: {
				params: Record<string, never>;
				response: RpcResult<OpenFileDialogResult>;
			};
			loadFile: {
				params: { file: string };
				response: RpcResult<LoadedCsv>;
			};
			setCell: {
				params: { row: number; column: string; value: string };
				response: RpcResult<SetCellResult>;
			};
			saveFile: {
				params: Record<string, never>;
				response: RpcResult<SaveFileResult>;
			};
			closeFile: {
				params: Record<string, never>;
				response: RpcResult<Record<string, never>>;
			};
			getOpenDocument: {
				params: Record<string, never>;
				response: RpcResult<LoadedCsv | null>;
			};
			listAgentSkillTargets: {
				params: Record<string, never>;
				response: RpcResult<AgentSkillTarget[]>;
			};
			installAgentSkills: {
				params: { agentIds: string[] };
				response: RpcResult<AgentSkillInstallResult>;
			};
			getAppSettings: {
				params: Record<string, never>;
				response: RpcResult<AppSettings>;
			};
			setAutoUpdate: {
				params: { enabled: boolean };
				response: RpcResult<AppSettings>;
			};
			checkForUpdates: {
				params: Record<string, never>;
				response: RpcResult<AppSettings>;
			};
			applyUpdate: {
				params: Record<string, never>;
				response: RpcResult<Record<string, never>>;
			};
		};
	}>;
	webview: RPCSchema<{
		messages: {
			documentUpdated: LoadedCsv;
			documentOpened: LoadedCsv;
			documentClosed: Record<string, never>;
			openSettings: Record<string, never>;
		};
	}>;
};

export type {
	AgentSkillInstallResult,
	AgentSkillTarget,
	AppSettings,
	LoadedCsv,
	OpenFileDialogResult,
	RpcError,
	RpcResult,
	RpcSuccess,
	SaveFileResult,
	SetCellResult,
} from "./types";
