import type { AgentSkillTarget, AppSettings } from "@shared/rpc";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	applyUpdate,
	checkForUpdates,
	getAppSettings,
	installAgentSkills,
	listAgentSkillTargets,
	setAutoUpdate,
} from "@/lib/rpc";

type SettingsPageProps = {
	onBack: () => void;
};

type SettingsSection = "updates" | "agent-skills";

const SECTIONS: { id: SettingsSection; label: string }[] = [
	{ id: "updates", label: "Updates" },
	{ id: "agent-skills", label: "Agent Skills" },
];

function sortAgentTargets(targets: AgentSkillTarget[]): AgentSkillTarget[] {
	return [...targets].sort((a, b) => {
		if (a.detected !== b.detected) {
			return a.detected ? -1 : 1;
		}
		return a.label.localeCompare(b.label);
	});
}

function defaultSelectedAgents(targets: AgentSkillTarget[]): Set<string> {
	return new Set(
		targets.filter((target) => target.detected).map((target) => target.id),
	);
}

export function SettingsPage({ onBack }: SettingsPageProps) {
	const [section, setSection] = useState<SettingsSection>("updates");
	const [targets, setTargets] = useState<AgentSkillTarget[]>([]);
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [settings, setSettings] = useState<AppSettings | null>(null);
	const [loading, setLoading] = useState(true);
	const [installing, setInstalling] = useState(false);
	const [checkingUpdates, setCheckingUpdates] = useState(false);
	const [applyingUpdate, setApplyingUpdate] = useState(false);
	const [message, setMessage] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;

		async function load() {
			setLoading(true);
			const [settingsResult, targetsResult] = await Promise.all([
				getAppSettings(),
				listAgentSkillTargets(),
			]);
			if (cancelled) return;

			setLoading(false);
			if (!settingsResult.ok) {
				setMessage(settingsResult.error.message);
				return;
			}
			setSettings(settingsResult.data);

			if (!targetsResult.ok) {
				setMessage(targetsResult.error.message);
				return;
			}

			setTargets(sortAgentTargets(targetsResult.data));
			setSelected(defaultSelectedAgents(targetsResult.data));
		}

		void load();
		return () => {
			cancelled = true;
		};
	}, []);

	function selectSection(next: SettingsSection) {
		setSection(next);
		setMessage(null);
	}

	async function loadTargets() {
		setLoading(true);
		const result = await listAgentSkillTargets();
		setLoading(false);

		if (!result.ok) {
			setMessage(result.error.message);
			return;
		}

		setTargets(sortAgentTargets(result.data));
		setSelected(defaultSelectedAgents(result.data));
	}

	function toggleAgent(id: string) {
		setSelected((current) => {
			const next = new Set(current);
			if (next.has(id)) {
				next.delete(id);
			} else {
				next.add(id);
			}
			return next;
		});
	}

	async function handleAutoUpdateChange(enabled: boolean) {
		const result = await setAutoUpdate(enabled);
		if (!result.ok) {
			setMessage(result.error.message);
			return;
		}
		setSettings(result.data);
	}

	async function handleCheckForUpdates() {
		setCheckingUpdates(true);
		setMessage(null);
		const result = await checkForUpdates();
		setCheckingUpdates(false);

		if (!result.ok) {
			setMessage(result.error.message);
			return;
		}

		setSettings(result.data);
		if (result.data.updateReady) {
			setMessage(`Update ${result.data.availableVersion} is ready to install.`);
		} else if (result.data.updateAvailable) {
			setMessage(`Downloading update ${result.data.availableVersion}…`);
		} else {
			setMessage("You're up to date.");
		}
	}

	async function handleApplyUpdate() {
		setApplyingUpdate(true);
		setMessage(null);
		const result = await applyUpdate();
		setApplyingUpdate(false);

		if (!result.ok) {
			setMessage(result.error.message);
		}
	}

	async function handleInstall() {
		const agentIds = [...selected];
		if (agentIds.length === 0) {
			setMessage("Select at least one agent.");
			return;
		}

		setInstalling(true);
		setMessage(null);
		const result = await installAgentSkills(agentIds);
		setInstalling(false);

		if (!result.ok) {
			setMessage(result.error.message);
			return;
		}

		const { installed, errors } = result.data;
		const parts: string[] = [];
		if (installed.length > 0) {
			parts.push(`Installed to ${installed.length} location(s).`);
		}
		if (errors.length > 0) {
			parts.push(errors.map((entry) => entry.message).join(" "));
		}
		setMessage(parts.join(" ") || "Nothing to install.");
		await loadTargets();
	}

	return (
		<div className="flex h-full flex-col">
			<div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
				<h1 className="text-lg font-semibold">Settings</h1>
				<Button variant="outline" onClick={onBack}>
					Back
				</Button>
			</div>

			<div className="flex min-h-0 flex-1 overflow-hidden">
				<nav className="w-48 shrink-0 overflow-y-auto border-r p-3">
					<ul className="space-y-1">
						{SECTIONS.map((item) => (
							<li key={item.id}>
								<button
									type="button"
									onClick={() => selectSection(item.id)}
									className={`w-full rounded-md px-3 py-2 text-left text-sm ${
										section === item.id
											? "bg-muted font-medium"
											: "text-muted-foreground hover:bg-muted/60"
									}`}
								>
									{item.label}
								</button>
							</li>
						))}
					</ul>
				</nav>

				<div className="min-h-0 min-w-0 flex-1 overflow-y-scroll p-4">
					{section === "updates" ? (
						<section className="space-y-4">
							<div>
								<h2 className="font-medium">Updates</h2>
								<p className="text-sm text-muted-foreground">
									Version {settings?.version ?? "…"}
								</p>
							</div>

							<label className="flex items-start gap-3">
								<input
									type="checkbox"
									className="mt-1"
									checked={settings?.autoUpdate ?? true}
									disabled={loading || !settings}
									onChange={(event) =>
										void handleAutoUpdateChange(event.target.checked)
									}
								/>
								<span className="text-sm">
									Automatically check for updates on launch
								</span>
							</label>

							<div className="flex flex-wrap items-center gap-3">
								<Button
									variant="outline"
									disabled={loading || checkingUpdates}
									onClick={() => void handleCheckForUpdates()}
								>
									{checkingUpdates ? "Checking…" : "Check now"}
								</Button>
								{settings?.updateReady ? (
									<Button
										disabled={applyingUpdate}
										onClick={() => void handleApplyUpdate()}
									>
										{applyingUpdate
											? "Installing…"
											: `Install ${settings.availableVersion ?? "update"}`}
									</Button>
								) : null}
							</div>

							{settings?.updateAvailable && !settings.updateReady ? (
								<p className="text-sm text-muted-foreground">
									Downloading update {settings.availableVersion}…
								</p>
							) : null}
						</section>
					) : null}

					{section === "agent-skills" ? (
						<section className="space-y-4">
							<div>
								<h2 className="font-medium">Agent Skills</h2>
								<p className="text-sm text-muted-foreground">
									Install the csv007 skill for your coding tools.
								</p>
							</div>

							{loading ? (
								<p className="text-sm text-muted-foreground">Loading agents…</p>
							) : (
								<ul className="space-y-2">
									{targets.map((target) => (
										<li
											key={target.id}
											className="flex items-start gap-3 rounded-md border px-3 py-2"
										>
											<input
												id={`agent-${target.id}`}
												type="checkbox"
												className="mt-1"
												checked={selected.has(target.id)}
												onChange={() => toggleAgent(target.id)}
											/>
											<label
												htmlFor={`agent-${target.id}`}
												className="flex-1 cursor-pointer"
											>
												<div className="font-medium">{target.label}</div>
												<div className="text-xs text-muted-foreground">
													{target.path}
												</div>
												<div className="mt-1 flex gap-2 text-xs">
													{target.detected ? (
														<span className="text-green-600">Detected</span>
													) : (
														<span className="text-muted-foreground">
															Not detected
														</span>
													)}
													{target.installed ? (
														<span className="text-green-600">Installed</span>
													) : (
														<span className="text-muted-foreground">
															Not installed
														</span>
													)}
												</div>
											</label>
										</li>
									))}
								</ul>
							)}

							<div className="flex items-center gap-3">
								<Button
									disabled={installing || loading}
									onClick={() => void handleInstall()}
								>
									{installing ? "Installing…" : "Install skills"}
								</Button>
								<Button
									variant="outline"
									disabled={loading}
									onClick={() => void loadTargets()}
								>
									Refresh
								</Button>
							</div>
						</section>
					) : null}

					{message ? (
						<p className="mt-4 text-sm text-muted-foreground">{message}</p>
					) : null}
				</div>
			</div>
		</div>
	);
}
