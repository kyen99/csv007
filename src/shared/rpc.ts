import type { RPCSchema } from "electrobun/bun";
import type {
	AgentSkillInstallResult,
	AgentSkillTarget,
	LoadedCsv,
	OpenFileDialogResult,
	RpcResult,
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
	OpenFileDialogResult,
	RpcError,
	RpcResult,
	RpcSuccess,
	SetCellResult,
} from "./types";
