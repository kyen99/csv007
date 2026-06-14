import { access, copyFile, mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

const SKILL_NAME = "csv007";

export type AgentSkillTarget = {
	id: string;
	label: string;
	path: string;
	detected: boolean;
	installed: boolean;
};

/** Known global agent skill locations (vercel skills / open standard). */
const AGENT_SKILL_TARGETS: { id: string; label: string; dir: string }[] = [
	{ id: "agents", label: "Agents (open standard)", dir: ".agents/skills" },
	{ id: "cursor", label: "Cursor", dir: ".cursor/skills" },
	{ id: "codex", label: "Codex", dir: ".codex/skills" },
	{ id: "claude", label: "Claude Code", dir: ".claude/skills" },
	{ id: "copilot", label: "GitHub Copilot", dir: ".copilot/skills" },
	{ id: "continue", label: "Continue", dir: ".continue/skills" },
	{ id: "opencode", label: "OpenCode", dir: ".config/opencode/skills" },
	{ id: "amp", label: "Amp / Replit", dir: ".config/agents/skills" },
	{ id: "crush", label: "Crush", dir: ".config/crush/skills" },
	{ id: "devin", label: "Devin", dir: ".config/devin/skills" },
	{ id: "goose", label: "Goose", dir: ".config/goose/skills" },
	{ id: "gemini", label: "Gemini CLI", dir: ".gemini/skills" },
	{
		id: "antigravity",
		label: "Antigravity",
		dir: ".gemini/antigravity/skills",
	},
	{ id: "openhands", label: "OpenHands", dir: ".openhands/skills" },
	{ id: "factory", label: "Factory / Droid", dir: ".factory/skills" },
	{ id: "kiro", label: "Kiro", dir: ".kiro/skills" },
	{ id: "roo", label: "Roo Code", dir: ".roo/skills" },
	{ id: "windsurf", label: "Windsurf", dir: ".codeium/windsurf/skills" },
	{ id: "qoder", label: "Qoder", dir: ".qoder/skills" },
	{ id: "trae", label: "Trae", dir: ".trae/skills" },
	{ id: "iflow", label: "iFlow", dir: ".iflow/skills" },
	{ id: "kilocode", label: "Kilo Code", dir: ".kilocode/skills" },
	{ id: "deepagents", label: "Deep Agents", dir: ".deepagents/agent/skills" },
	{ id: "pi", label: "Pi", dir: ".pi/agent/skills" },
	{ id: "tabnine", label: "Tabnine", dir: ".tabnine/agent/skills" },
];

async function pathExists(target: string): Promise<boolean> {
	try {
		await access(target);
		return true;
	} catch {
		return false;
	}
}

async function agentDetected(
	home: string,
	skillsDir: string,
): Promise<boolean> {
	const agentRoot = path.dirname(skillsDir);
	return pathExists(path.join(home, agentRoot));
}

function skillDir(home: string, skillsRoot: string): string {
	return path.join(home, skillsRoot, SKILL_NAME);
}

export async function listAgentSkillTargets(
	home = homedir(),
): Promise<AgentSkillTarget[]> {
	const targets: AgentSkillTarget[] = [];

	for (const agent of AGENT_SKILL_TARGETS) {
		const targetPath = skillDir(home, agent.dir);
		targets.push({
			id: agent.id,
			label: agent.label,
			path: targetPath,
			detected: await agentDetected(home, agent.dir),
			installed: await pathExists(path.join(targetPath, "SKILL.md")),
		});
	}

	return targets;
}

export async function resolveSkillSourceDir(
	candidates: string[],
): Promise<string | null> {
	for (const candidate of candidates) {
		const skillFile = path.join(candidate, "SKILL.md");
		if (await pathExists(skillFile)) {
			return candidate;
		}
	}
	return null;
}

export async function installAgentSkills(
	sourceDir: string,
	agentIds: string[],
	home = homedir(),
): Promise<{ installed: string[]; errors: { id: string; message: string }[] }> {
	const sourceFile = path.join(sourceDir, "SKILL.md");
	if (!(await pathExists(sourceFile))) {
		return {
			installed: [],
			errors: [{ id: "*", message: "Bundled skill file not found" }],
		};
	}

	const byId = new Map(AGENT_SKILL_TARGETS.map((agent) => [agent.id, agent]));
	const installed: string[] = [];
	const errors: { id: string; message: string }[] = [];

	for (const id of agentIds) {
		const agent = byId.get(id);
		if (!agent) {
			errors.push({ id, message: "Unknown agent" });
			continue;
		}

		const targetDir = skillDir(home, agent.dir);
		try {
			await mkdir(targetDir, { recursive: true });
			await copyFile(sourceFile, path.join(targetDir, "SKILL.md"));
			installed.push(targetDir);
		} catch (error) {
			errors.push({
				id,
				message: error instanceof Error ? error.message : "Install failed",
			});
		}
	}

	return { installed, errors };
}
