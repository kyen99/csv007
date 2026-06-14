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

export function SettingsPage({ onBack }: SettingsPageProps) {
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

			setTargets(targetsResult.data);
			setSelected(
				new Set(
					targetsResult.data
						.filter((target) => !target.installed)
						.map((target) => target.id),
				),
			);
		}

		void load();
		return () => {
			cancelled = true;
		};
	}, []);

	async function loadTargets() {
		setLoading(true);
		const result = await listAgentSkillTargets();
		setLoading(false);

		if (!result.ok) {
			setMessage(result.error.message);
			return;
		}

		setTargets(result.data);
		setSelected(
			new Set(
				result.data
					.filter((target) => !target.installed)
					.map((target) => target.id),
			),
		);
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
		<div className="flex min-h-screen flex-col">
			<div className="flex items-center justify-between border-b px-4 py-3">
				<div>
					<h1 className="text-lg font-semibold">Settings</h1>
					<p className="text-sm text-muted-foreground">
						App preferences and agent skill installation.
					</p>
				</div>
				<Button variant="outline" onClick={onBack}>
					Back
				</Button>
			</div>

			<div className="flex-1 space-y-6 p-4">
				<section className="space-y-3 rounded-md border p-4">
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

				<section className="space-y-4">
					<div>
						<h2 className="font-medium">Agent skill</h2>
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
							{installing ? "Installing…" : "Install skill"}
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

				{message ? (
					<p className="text-sm text-muted-foreground">{message}</p>
				) : null}
			</div>
		</div>
	);
}
