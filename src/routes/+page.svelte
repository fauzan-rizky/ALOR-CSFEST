<script>
	import MetricCard from '#lib/components/MetricCard.svelte';
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import { orgStore } from '#lib/stores/orgStore.svelte.js';
	import {
		computeDashboardMetrics,
		formatDeadline,
		getDisplayStatus,
		getLocalTodayISO,
		isTaskOverdue
	} from '#lib/taskStatus.js';

	let selectedFilter = $state('Semua');

	const todayISO = $derived(getLocalTodayISO());
	const metrics = $derived(computeDashboardMetrics(orgStore.members, orgStore.tasks, todayISO));

	const filterOptions = ['Semua', 'Terlambat', 'To Do', 'In Progress', 'Completed'];

	const filteredTasks = $derived.by(() => {
		if (selectedFilter === 'Semua') return orgStore.tasks;
		return orgStore.tasks.filter((task) => getDisplayStatus(task, todayISO) === selectedFilter);
	});

	function getAssigneeName(task) {
		return task.members?.name ?? orgStore.membersById.get(task.member_id)?.name ?? 'Tanpa PJ';
	}

	function getAssigneeDivision(task) {
		return task.members?.division ?? orgStore.membersById.get(task.member_id)?.division ?? '';
	}
</script>

<div class="page-header">
	<div>
		<h1 class="page-title">Dashboard</h1>
		<p class="page-subtitle">Ringkasan progres anggota dan tugas organisasi secara langsung.</p>
	</div>

	<div class="header-actions">
		<button
			type="button"
			class="btn btn-ghost"
			disabled={orgStore.loadingData}
			onclick={() => orgStore.refreshAll()}
		>
			{orgStore.loadingData ? 'Menyegarkan...' : 'Refresh'}
		</button>
		<a href="/tasks" class="btn btn-primary">+ Buat Tugas</a>
	</div>
</div>

<section class="metrics-grid" aria-label="Ringkasan statistik organisasi">
	<MetricCard label="Total Anggota" caption="Anggota" value={metrics.totalMembers} tone="accent" />
	<MetricCard label="Total Tugas" caption="Tugas" value={metrics.totalTasks} tone="neutral" />
	<MetricCard
		label="Tugas Selesai"
		caption="Selesai"
		value={metrics.completedTasks}
		tone="completed"
	/>
	<MetricCard
		label="Tugas Belum Selesai"
		caption="Belum"
		value={metrics.incompleteTasks}
		tone="pending"
	/>
</section>

<section class="card">
	<div class="card-header">
		<div class="overview-heading">
			<h2 class="card-title">Overview Progres Tugas</h2>
			{#if metrics.overdueTasks > 0}
				<span class="overdue-pill tabular-nums">{metrics.overdueTasks} Terlambat</span>
			{/if}
		</div>

		<div class="filter-pills" role="group" aria-label="Filter status tugas">
			{#each filterOptions as option (option)}
				<button
					type="button"
					class="filter-pill"
					class:active={selectedFilter === option}
					onclick={() => (selectedFilter = option)}
				>
					{option}
				</button>
			{/each}
		</div>
	</div>

	{#if orgStore.loadingData && orgStore.tasks.length === 0}
		<div class="empty-state">
			<strong>Memuat daftar tugas...</strong>
			<p>Mengambil data terbaru dari database.</p>
		</div>
	{:else if orgStore.tasks.length === 0}
		<div class="empty-state">
			<strong>Belum ada tugas yang tercatat</strong>
			<p>
				Tambahkan anggota di halaman <a href="/members">Members</a> lalu buat tugas pertama di
				<a href="/tasks">Tasks</a>.
			</p>
		</div>
	{:else if filteredTasks.length === 0}
		<div class="empty-state">
			<strong>Tidak ada tugas dengan status "{selectedFilter}"</strong>
			<p>Pilih filter lain untuk melihat seluruh tugas organisasi.</p>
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
					</tr>
				</thead>
				<tbody>
					{#each filteredTasks as task (task.id)}
						{@const overdue = isTaskOverdue(task, todayISO)}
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
								<span class:overdue-date={overdue}>{formatDeadline(task.deadline)}</span>
							</td>
							<td>
								<StatusBadge {task} {todayISO} />
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<style>
	.header-actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.header-actions a {
		text-decoration: none;
	}

	.metrics-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 14px;
		margin-bottom: 22px;
	}

	.overview-heading {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.overdue-pill {
		font-size: 12px;
		font-weight: 600;
		padding: 2px 9px;
		border-radius: 999px;
		background: var(--status-overdue-bg);
		color: var(--status-overdue-text);
		border: 1px solid var(--status-overdue-border);
	}

	.filter-pills {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
	}

	.filter-pill {
		background: var(--bg-subtle);
		border: 1px solid var(--border);
		color: var(--text-secondary);
		border-radius: 999px;
		padding: 4px 11px;
		font-size: 12.5px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 0.14s ease,
			border-color 0.14s ease,
			color 0.14s ease;
	}

	.filter-pill:hover {
		background: var(--bg-hover);
		color: var(--text-primary);
	}

	.filter-pill.active {
		background: var(--accent-soft);
		border-color: var(--accent-border);
		color: var(--accent);
		font-weight: 600;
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
		color: var(--text-primary);
		font-weight: 500;
	}

	.pj-div {
		font-size: 11.5px;
		padding: 1px 7px;
		border-radius: 999px;
		background: var(--bg-subtle);
		border: 1px solid var(--border);
		color: var(--text-muted);
	}

	.overdue-date {
		color: var(--status-overdue-text);
		font-weight: 600;
	}

	.empty-state a {
		color: var(--accent);
		font-weight: 550;
		text-decoration: none;
	}

	.empty-state a:hover {
		text-decoration: underline;
	}

	@media (max-width: 960px) {
		.metrics-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 520px) {
		.metrics-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
