<script>
	import { getStatusBadge } from '#lib/taskStatus.js';

	let { task, todayISO = undefined } = $props();

	const badge = $derived(getStatusBadge(task, todayISO));
</script>

<span class="status-pill status-{badge.variant}">
	<span class="dot" aria-hidden="true"></span>
	<span>{badge.label}</span>
</span>

<style>
	.status-pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 3px 10px;
		border-radius: 999px;
		font-size: 12px;
		font-weight: 600;
		line-height: 1.4;
		border: 1px solid transparent;
		white-space: nowrap;
	}

	.dot {
		width: 6px;
		height: 6px;
		border-radius: 999px;
		flex-shrink: 0;
	}

	.status-todo {
		background: var(--status-todo-bg);
		color: var(--status-todo-text);
		border-color: var(--status-todo-border);
	}
	.status-todo .dot {
		background: var(--status-todo-dot);
	}

	.status-in-progress {
		background: var(--status-progress-bg);
		color: var(--status-progress-text);
		border-color: var(--status-progress-border);
	}
	.status-in-progress .dot {
		background: var(--status-progress-dot);
	}

	.status-completed {
		background: var(--status-completed-bg);
		color: var(--status-completed-text);
		border-color: var(--status-completed-border);
	}
	.status-completed .dot {
		background: var(--status-completed-dot);
	}

	.status-overdue {
		background: var(--status-overdue-bg);
		color: var(--status-overdue-text);
		border-color: var(--status-overdue-border);
	}
	.status-overdue .dot {
		background: var(--status-overdue-dot);
	}
</style>
