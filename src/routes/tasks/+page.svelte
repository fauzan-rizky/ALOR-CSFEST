<script>
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import { orgStore } from '#lib/stores/orgStore.svelte.js';
	import {
		TASK_STATUSES,
		formatDeadline,
		getLocalTodayISO,
		isTaskOverdue
	} from '#lib/taskStatus.js';

	let title = $state('');
	let memberId = $state('');
	let deadline = $state(getLocalTodayISO());
	let submitting = $state(false);
	let formError = $state('');

	const todayISO = $derived(getLocalTodayISO());

	// Auto-select the first member once members load if none selected yet
	$effect(() => {
		if (!memberId && orgStore.members.length > 0) {
			memberId = orgStore.members[0].id;
		} else if (memberId && !orgStore.members.some((m) => m.id === memberId)) {
			memberId = orgStore.members[0]?.id ?? '';
		}
	});

	function getAssigneeName(task) {
		return task.members?.name ?? orgStore.membersById.get(task.member_id)?.name ?? 'Tanpa PJ';
	}

	function getAssigneeDivision(task) {
		return task.members?.division ?? orgStore.membersById.get(task.member_id)?.division ?? '';
	}

	async function handleCreateTask(event) {
		event.preventDefault();
		formError = '';

		if (!title.trim()) {
			formError = 'Judul tugas wajib diisi.';
			return;
		}
		if (!memberId) {
			formError = 'Pilih anggota sebagai PJ tugas.';
			return;
		}
		if (!deadline) {
			formError = 'Tentukan tanggal deadline.';
			return;
		}

		submitting = true;
		const res = await orgStore.createTask({
			title,
			member_id: memberId,
			deadline
		});
		submitting = false;

		if (res.ok) {
			title = '';
		} else if (res.error) {
			formError = res.error;
		}
	}

	async function handleStatusChange(taskId, event) {
		const nextStatus = event.currentTarget.value;
		await orgStore.updateTaskStatus(taskId, nextStatus);
	}
</script>

<div class="page-header">
	<div>
		<h1 class="page-title">Tasks</h1>
		<p class="page-subtitle">Tetapkan tugas ke PJ dan perbarui progres secara langsung.</p>
	</div>
	<div class="count-chip tabular-nums">{orgStore.tasks.length} Tugas</div>
</div>

<section class="card form-card">
	{#if orgStore.members.length === 0 && !orgStore.loadingData}
		<div class="no-members-banner">
			<span>Tambahkan minimal satu anggota di halaman <a href="/members">Members</a> sebelum membuat tugas.</span>
		</div>
	{:else}
		<form class="inline-form" onsubmit={handleCreateTask}>
			<div class="field-title">
				<label class="sr-only" for="task-title">Judul Tugas</label>
				<input
					id="task-title"
					type="text"
					class="input"
					placeholder="Judul tugas (mis. Desain poster open recruitment)"
					bind:value={title}
					disabled={submitting}
					required
				/>
			</div>

			<div class="field-pj">
				<label class="sr-only" for="task-pj">PJ (Penanggung Jawab)</label>
				<select id="task-pj" class="select" bind:value={memberId} disabled={submitting} required>
					{#each orgStore.members as member (member.id)}
						<option value={member.id}>{member.name} ({member.division})</option>
					{/each}
				</select>
			</div>

			<div class="field-deadline">
				<label class="sr-only" for="task-deadline">Deadline</label>
				<input
					id="task-deadline"
					type="date"
					class="input tabular-nums"
					bind:value={deadline}
					disabled={submitting}
					required
				/>
			</div>

			<button type="submit" class="btn btn-primary" disabled={submitting}>
				{submitting ? 'Membuat...' : '+ Buat'}
			</button>
		</form>
	{/if}

	{#if formError}
		<p class="form-error">{formError}</p>
	{/if}
</section>

<section class="card">
	<div class="card-header">
		<h2 class="card-title">Daftar Tugas</h2>
		<span class="header-hint">Ubah status langsung dari dropdown untuk sinkronisasi otomatis.</span>
	</div>

	{#if orgStore.loadingData && orgStore.tasks.length === 0}
		<div class="empty-state">
			<strong>Memuat daftar tugas...</strong>
			<p>Mengambil data terbaru dari database.</p>
		</div>
	{:else if orgStore.tasks.length === 0}
		<div class="empty-state">
			<strong>Belum ada tugas</strong>
			<p>Buat tugas pertama menggunakan form di atas.</p>
		</div>
	{:else}
		<div class="table-wrap">
			<table class="table">
				<thead>
					<tr>
						<th>Tugas</th>
						<th>PJ</th>
						<th>Deadline</th>
						<th>Status</th>
						<th class="col-action">Hapus</th>
					</tr>
				</thead>
				<tbody>
					{#each orgStore.tasks as task (task.id)}
						{@const overdue = isTaskOverdue(task, todayISO)}
						{@const updating = orgStore.pendingTaskIds.has(task.id)}
						{@const division = getAssigneeDivision(task)}
						<tr>
							<td class="task-title-cell">{task.title}</td>
							<td>
								<div class="pj-cell">
									<span class="pj-name">{getAssigneeName(task)}</span>
									{#if division}
										<span class="pj-div">{division}</span>
									{/if}
								</div>
							</td>
							<td class="tabular-nums">
								<div class="deadline-cell">
									<span class:overdue-date={overdue}>{formatDeadline(task.deadline)}</span>
									{#if overdue}
										<StatusBadge {task} {todayISO} />
									{/if}
								</div>
							</td>
							<td>
								<div class="status-select-wrap">
									<select
										aria-label="Ubah status untuk {task.title}"
										class="select status-select status-{task.status.toLowerCase().replace(/\s+/g, '-')}"
										value={task.status}
										disabled={updating}
										onchange={(event) => handleStatusChange(task.id, event)}
									>
										{#each TASK_STATUSES as statusOption (statusOption)}
											<option value={statusOption}>{statusOption}</option>
										{/each}
									</select>
									{#if updating}
										<span class="saving-dot" title="Menyimpan..."></span>
									{/if}
								</div>
							</td>
							<td class="col-action">
								<button
									type="button"
									class="btn btn-danger-soft"
									disabled={updating}
									onclick={() => orgStore.deleteTask(task.id)}
								>
									Hapus
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<style>
	.count-chip {
		padding: 6px 12px;
		border-radius: 999px;
		background: var(--bg-surface);
		border: 1px solid var(--border);
		font-size: 13px;
		font-weight: 600;
		color: var(--text-secondary);
	}

	.form-card {
		padding: 16px 20px;
		margin-bottom: 18px;
	}

	.no-members-banner {
		font-size: 13.5px;
		color: var(--text-secondary);
	}

	.no-members-banner a {
		color: var(--accent);
		font-weight: 600;
		text-decoration: none;
	}

	.no-members-banner a:hover {
		text-decoration: underline;
	}

	.inline-form {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	.field-title {
		flex: 2 1 240px;
	}

	.field-pj {
		flex: 1 1 200px;
	}

	.field-deadline {
		flex: 0 1 165px;
	}

	.form-error {
		margin: 10px 0 0;
		font-size: 13px;
		color: #b91c1c;
	}

	.header-hint {
		font-size: 12.5px;
		color: var(--text-muted);
	}

	.task-title-cell {
		font-weight: 550;
		color: var(--text-primary);
	}

	.pj-cell {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.pj-name {
		font-weight: 500;
		color: var(--text-primary);
	}

	.pj-div {
		font-size: 11.5px;
		padding: 1px 7px;
		border-radius: 999px;
		background: var(--bg-subtle);
		border: 1px solid var(--border);
		color: var(--text-muted);
	}

	.deadline-cell {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.overdue-date {
		color: var(--status-overdue-text);
		font-weight: 600;
	}

	.status-select-wrap {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}

	.status-select {
		width: auto;
		min-width: 136px;
		height: 32px;
		padding: 0 10px;
		font-size: 12.5px;
		font-weight: 600;
		border-radius: 999px;
		cursor: pointer;
	}

	.status-to-do {
		background: var(--status-todo-bg);
		color: var(--status-todo-text);
		border-color: var(--status-todo-border);
	}

	.status-in-progress {
		background: var(--status-progress-bg);
		color: var(--status-progress-text);
		border-color: var(--status-progress-border);
	}

	.status-completed {
		background: var(--status-completed-bg);
		color: var(--status-completed-text);
		border-color: var(--status-completed-border);
	}

	.saving-dot {
		width: 7px;
		height: 7px;
		border-radius: 999px;
		background: var(--accent);
		animation: pulse 0.8s ease-in-out infinite;
	}

	@keyframes pulse {
		0%,
		100% {
			opacity: 0.3;
		}
		50% {
			opacity: 1;
		}
	}

	.col-action {
		text-align: right;
		white-space: nowrap;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		border: 0;
	}
</style>
