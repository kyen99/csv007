import type {
	AgentSkillInstallResult,
	AgentSkillTarget,
	AppSettings,
	LoadedCsv,
	OpenFileDialogResult,
	RpcResult,
	SaveFileResult,
	SetCellResult,
} from "@shared/rpc";
import { appRpc } from "./electroview";

export function getOpenDocument(): Promise<RpcResult<LoadedCsv | null>> {
	return appRpc.request.getOpenDocument({});
}

export function openFileDialog(): Promise<RpcResult<OpenFileDialogResult>> {
	return appRpc.request.openFileDialog({});
}

export function loadFile(file: string): Promise<RpcResult<LoadedCsv>> {
	return appRpc.request.loadFile({ file });
}

export function setCell(
	row: number,
	column: string,
	value: string,
): Promise<RpcResult<SetCellResult>> {
	return appRpc.request.setCell({ row, column, value });
}

export function saveFile(): Promise<RpcResult<SaveFileResult>> {
	return appRpc.request.saveFile({});
}

export function closeFile(): Promise<RpcResult<Record<string, never>>> {
	return appRpc.request.closeFile({});
}

export function listAgentSkillTargets(): Promise<
	RpcResult<AgentSkillTarget[]>
> {
	return appRpc.request.listAgentSkillTargets({});
}

export function installAgentSkills(
	agentIds: string[],
): Promise<RpcResult<AgentSkillInstallResult>> {
	return appRpc.request.installAgentSkills({ agentIds });
}

export function getAppSettings(): Promise<RpcResult<AppSettings>> {
	return appRpc.request.getAppSettings({});
}

export function setAutoUpdate(
	enabled: boolean,
): Promise<RpcResult<AppSettings>> {
	return appRpc.request.setAutoUpdate({ enabled });
}

export function checkForUpdates(): Promise<RpcResult<AppSettings>> {
	return appRpc.request.checkForUpdates({});
}

export function applyUpdate(): Promise<RpcResult<Record<string, never>>> {
	return appRpc.request.applyUpdate({});
}
