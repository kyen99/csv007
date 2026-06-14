import path from "node:path";
import { PATHS } from "electrobun/bun";
import {
	installAgentSkills,
	listAgentSkillTargets,
	resolveSkillSourceDir,
} from "../core/skill-install";
import type {
	AgentSkillInstallResult,
	AgentSkillTarget,
} from "../shared/types";

export function skillSourceCandidates(): string[] {
	return [
		path.join(PATHS.RESOURCES_FOLDER, "app/skills/csv007"),
		path.resolve(import.meta.dir, "../../../skills/csv007"),
		path.resolve(process.cwd(), "skills/csv007"),
	];
}

export async function getBundledSkillSourceDir(): Promise<string | null> {
	return resolveSkillSourceDir(skillSourceCandidates());
}

export async function getAgentSkillTargets(): Promise<AgentSkillTarget[]> {
	return listAgentSkillTargets();
}

export async function installSelectedAgentSkills(
	agentIds: string[],
): Promise<AgentSkillInstallResult> {
	const sourceDir = await getBundledSkillSourceDir();
	if (!sourceDir) {
		return {
			installed: [],
			errors: [{ id: "*", message: "Bundled skill file not found" }],
		};
	}

	const { installed, errors } = await installAgentSkills(sourceDir, agentIds);
	return { installed, errors };
}
