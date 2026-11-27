import assert from 'node:assert/strict';
import {
	computeDashboardMetrics,
	formatDeadline,
	getDisplayStatus,
	getLocalTodayISO,
	getStatusBadge,
	isTaskOverdue
} from './taskStatus.js';

Deno.test('getLocalTodayISO formats local YYYY-MM-DD accurately', () => {
	const sample = new Date(2026, 10, 7, 23, 55, 0);
	assert.equal(getLocalTodayISO(sample), '2026-11-07');
});

Deno.test('isTaskOverdue respects deadline < today and status !== Completed', () => {
	const today = '2026-11-27';

	assert.equal(isTaskOverdue({ deadline: '2026-11-26', status: 'To Do' }, today), true);
	assert.equal(isTaskOverdue({ deadline: '2026-11-26', status: 'In Progress' }, today), true);
	assert.equal(isTaskOverdue({ deadline: '2026-11-26', status: 'Completed' }, today), false);
	assert.equal(isTaskOverdue({ deadline: '2026-11-27', status: 'To Do' }, today), false);
	assert.equal(isTaskOverdue({ deadline: '2026-11-28', status: 'In Progress' }, today), false);
});

Deno.test('getDisplayStatus and getStatusBadge map overdue tasks to Terlambat', () => {
	const today = '2026-11-27';

	assert.equal(getDisplayStatus({ deadline: '2026-11-20', status: 'To Do' }, today), 'Terlambat');
	assert.deepEqual(getStatusBadge({ deadline: '2026-11-20', status: 'In Progress' }, today), {
		label: 'Terlambat',
		variant: 'overdue'
	});
	assert.deepEqual(getStatusBadge({ deadline: '2026-11-20', status: 'Completed' }, today), {
		label: 'Completed',
		variant: 'completed'
	});
	assert.deepEqual(getStatusBadge({ deadline: '2026-11-29', status: 'To Do' }, today), {
		label: 'To Do',
		variant: 'todo'
	});
	assert.deepEqual(getStatusBadge({ deadline: '2026-11-29', status: 'In Progress' }, today), {
		label: 'In Progress',
		variant: 'in-progress'
	});
});

Deno.test('computeDashboardMetrics computes totals, completed, incomplete, and overdue', () => {
	const today = '2026-11-27';
	const members = [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }];
	const tasks = [
		{ id: 't1', status: 'Completed', deadline: '2026-11-20' },
		{ id: 't2', status: 'To Do', deadline: '2026-11-25' },
		{ id: 't3', status: 'In Progress', deadline: '2026-11-28' },
		{ id: 't4', status: 'To Do', deadline: '2026-11-27' }
	];

	assert.deepEqual(computeDashboardMetrics(members, tasks, today), {
		totalMembers: 3,
		totalTasks: 4,
		completedTasks: 1,
		incompleteTasks: 3,
		overdueTasks: 1
	});
});

Deno.test('formatDeadline formats ISO date cleanly without timezone shift', () => {
	const formatted = formatDeadline('2026-11-27');
	assert.match(formatted, /27/);
	assert.match(formatted, /2026/);
	assert.equal(formatDeadline(null), '—');
});
