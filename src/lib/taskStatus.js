export const TASK_STATUSES = ['To Do', 'In Progress', 'Completed'];

export const OVERDUE_STATUS = 'Terlambat';

export const STATUS_META = {
	'To Do': {
		label: 'To Do',
		variant: 'todo'
	},
	'In Progress': {
		label: 'In Progress',
		variant: 'in-progress'
	},
	Completed: {
		label: 'Completed',
		variant: 'completed'
	},
	[OVERDUE_STATUS]: {
		label: 'Terlambat',
		variant: 'overdue'
	}
};

/**
 * Returns local calendar date in YYYY-MM-DD format so deadline comparisons
 * match the user's local day without UTC timezone off-by-one shifts.
 * @param {Date} [now]
 * @returns {string}
 */
export function getLocalTodayISO(now = new Date()) {
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

/**
 * Checks whether a task is overdue: deadline < today AND status !== 'Completed'.
 * @param {{ deadline?: string | null, status?: string | null }} task
 * @param {string} [todayISO]
 * @returns {boolean}
 */
export function isTaskOverdue(task, todayISO = getLocalTodayISO()) {
	if (!task?.deadline) return false;
	if (task.status === 'Completed') return false;
	const deadlineDate = String(task.deadline).slice(0, 10);
	return deadlineDate < todayISO;
}

/**
 * Computes the effective display status for badges, returning 'Terlambat'
 * whenever an uncompleted task has passed its deadline.
 * @param {{ deadline?: string | null, status?: string | null }} task
 * @param {string} [todayISO]
 * @returns {'To Do' | 'In Progress' | 'Completed' | 'Terlambat'}
 */
export function getDisplayStatus(task, todayISO = getLocalTodayISO()) {
	if (isTaskOverdue(task, todayISO)) {
		return OVERDUE_STATUS;
	}
	if (task?.status && task.status in STATUS_META) {
		return task.status;
	}
	return 'To Do';
}

/**
 * Returns badge styling metadata for a task's effective status.
 * @param {{ deadline?: string | null, status?: string | null }} task
 * @param {string} [todayISO]
 */
export function getStatusBadge(task, todayISO = getLocalTodayISO()) {
	const displayStatus = getDisplayStatus(task, todayISO);
	return STATUS_META[displayStatus];
}

/**
 * Computes live dashboard summary counts from members and tasks arrays.
 * @param {Array<unknown>} members
 * @param {Array<{ status?: string, deadline?: string }>} tasks
 * @param {string} [todayISO]
 */
export function computeDashboardMetrics(members = [], tasks = [], todayISO = getLocalTodayISO()) {
	let completedTasks = 0;
	let overdueTasks = 0;

	for (const task of tasks) {
		if (task.status === 'Completed') {
			completedTasks += 1;
		} else if (isTaskOverdue(task, todayISO)) {
			overdueTasks += 1;
		}
	}

	const totalTasks = tasks.length;
	const incompleteTasks = totalTasks - completedTasks;

	return {
		totalMembers: members.length,
		totalTasks,
		completedTasks,
		incompleteTasks,
		overdueTasks
	};
}

/**
 * Formats a YYYY-MM-DD date string into a crisp readable label (e.g., "27 Nov 2026").
 * @param {string | null | undefined} dateStr
 * @returns {string}
 */
export function formatDeadline(dateStr) {
	if (!dateStr) return '—';
	const [year, month, day] = String(dateStr).slice(0, 10).split('-').map(Number);
	if (!year || !month || !day) return String(dateStr);
	const localDate = new Date(year, month - 1, day);
	return new Intl.DateTimeFormat('id-ID', {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	}).format(localDate);
}
