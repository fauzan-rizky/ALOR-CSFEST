import { isSupabaseConfigured, supabase } from '#lib/supabase.js';

function getErrorMessage(err, fallback) {
	if (!err) return fallback;
	if (typeof err === 'string') return err;
	if (typeof err === 'object' && 'message' in err && typeof err.message === 'string' && err.message) {
		const code = 'code' in err && typeof err.code === 'string' ? err.code : '';
		if (
			code === 'PGRST205' ||
			code === '42P01' ||
			err.message.includes('schema cache') ||
			err.message.includes('does not exist')
		) {
			return `Tabel belum ada di Supabase (${err.message}). Jalankan isi file supabase/schema.sql di Supabase SQL Editor dulu.`;
		}
		return code ? `[${code}] ${err.message}` : err.message;
	}
	return fallback;
}

export const PRESET_DIVISIONS = [
	'Pubdok',
	'Humas',
	'Bendahara',
	'Sekretaris',
	'Acara',
	'Perlengkapan',
	'Kaderisasi',
	'Ketua / Inti'
];

class OrgStore {
	session = $state(null);
	authReady = $state(false);
	authBusy = $state(false);
	authError = $state('');

	members = $state([]);
	tasks = $state([]);
	loadingData = $state(false);
	dataError = $state('');
	actionNotice = $state('');
	pendingTaskIds = $state(new Set());
	pendingMemberIds = $state(new Set());

	#authUnsubscribe = null;
	#initialized = false;

	get userEmail() {
		return this.session?.user?.email ?? '';
	}

	get membersById() {
		const map = new Map();
		for (const member of this.members) {
			map.set(member.id, member);
		}
		return map;
	}

	get taskCountByMember() {
		const counts = new Map();
		for (const task of this.tasks) {
			counts.set(task.member_id, (counts.get(task.member_id) ?? 0) + 1);
		}
		return counts;
	}

	init() {
		if (this.#initialized) return;
		this.#initialized = true;

		if (!isSupabaseConfigured) {
			this.authReady = true;
			return;
		}

		this.#bootstrapAuth();
	}

	async #bootstrapAuth() {
		try {
			const { data, error } = await supabase.auth.getSession();
			if (error) {
				this.authError = error.message;
			}
			this.session = data?.session ?? null;
			if (this.session) {
				await this.refreshAll();
			}
		} catch (err) {
			this.authError = getErrorMessage(err, 'Gagal memeriksa sesi login.');
		} finally {
			this.authReady = true;
		}

		const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
			const previousUserId = this.session?.user?.id ?? null;
			const nextUserId = nextSession?.user?.id ?? null;
			this.session = nextSession;

			if (nextSession && nextUserId !== previousUserId) {
				await this.refreshAll();
			} else if (!nextSession) {
				this.members = [];
				this.tasks = [];
				this.dataError = '';
			}
		});

		this.#authUnsubscribe = () => listener.subscription.unsubscribe();
	}

	destroy() {
		this.#authUnsubscribe?.();
		this.#authUnsubscribe = null;
		this.#initialized = false;
	}

	clearNotice() {
		this.actionNotice = '';
	}

	clearDataError() {
		this.dataError = '';
	}

	async signIn(email, password) {
		if (!isSupabaseConfigured) {
			this.authError = 'Konfigurasi Supabase (.env) belum diatur.';
			return false;
		}

		this.authBusy = true;
		this.authError = '';

		try {
			const { data, error } = await supabase.auth.signInWithPassword({
				email: email.trim(),
				password
			});
			if (error) {
				this.authError = error.message;
				return false;
			}
			this.session = data.session;
			if (data.session) {
				await this.refreshAll();
			}
			return true;
		} catch (err) {
			this.authError = getErrorMessage(err, 'Terjadi kesalahan saat masuk.');
			return false;
		} finally {
			this.authBusy = false;
		}
	}

	async signOut() {
		this.authBusy = true;
		this.authError = '';
		try {
			const { error } = await supabase.auth.signOut();
			if (error) {
				this.dataError = error.message;
				return;
			}
			this.session = null;
			this.members = [];
			this.tasks = [];
			this.actionNotice = '';
		} finally {
			this.authBusy = false;
		}
	}

	async refreshAll() {
		if (!this.session || !isSupabaseConfigured) return;

		this.loadingData = true;
		this.dataError = '';

		try {
			const [membersRes, tasksRes] = await Promise.all([
				supabase
					.from('members')
					.select('id, name, division, created_at')
					.order('created_at', { ascending: false }),
				supabase
					.from('tasks')
					.select('id, title, member_id, deadline, status, created_at, members(id, name, division)')
					.order('deadline', { ascending: true })
					.order('created_at', { ascending: false })
			]);

			if (membersRes.error) throw membersRes.error;
			if (tasksRes.error) throw tasksRes.error;

			this.members = membersRes.data ?? [];
			this.tasks = tasksRes.data ?? [];
		} catch (err) {
			this.dataError = getErrorMessage(err, 'Gagal memuat data organisasi dari Supabase.');
		} finally {
			this.loadingData = false;
		}
	}

	async addMember({ name, division }) {
		const cleanName = name.trim();
		const cleanDivision = division.trim();
		if (!cleanName || !cleanDivision) {
			return { ok: false, error: 'Nama dan divisi wajib diisi.' };
		}

		this.dataError = '';
		this.actionNotice = '';

		try {
			const { data, error } = await supabase
				.from('members')
				.insert({ name: cleanName, division: cleanDivision })
				.select('id, name, division, created_at')
				.single();

			if (error) throw error;

			this.members = [data, ...this.members];
			this.actionNotice = `Anggota "${data.name}" ditambahkan.`;
			return { ok: true, data };
		} catch (err) {
			const message = getErrorMessage(err, 'Gagal menambahkan anggota.');
			this.dataError = message;
			return { ok: false, error: message };
		}
	}

	async deleteMember(memberId) {
		const target = this.members.find((m) => m.id === memberId);
		const nextPending = new Set(this.pendingMemberIds);
		nextPending.add(memberId);
		this.pendingMemberIds = nextPending;
		this.dataError = '';
		this.actionNotice = '';

		try {
			const { error } = await supabase.from('members').delete().eq('id', memberId);
			if (error) throw error;

			this.members = this.members.filter((m) => m.id !== memberId);
			this.tasks = this.tasks.filter((t) => t.member_id !== memberId);
			this.actionNotice = target
				? `Anggota "${target.name}" berhasil dihapus.`
				: 'Anggota berhasil dihapus.';
			return { ok: true };
		} catch (err) {
			const message = getErrorMessage(err, 'Gagal menghapus anggota.');
			this.dataError = message;
			return { ok: false, error: message };
		} finally {
			const cleaned = new Set(this.pendingMemberIds);
			cleaned.delete(memberId);
			this.pendingMemberIds = cleaned;
		}
	}

	async createTask({ title, member_id, deadline }) {
		const cleanTitle = title.trim();
		if (!cleanTitle || !member_id || !deadline) {
			return { ok: false, error: 'Judul tugas, PJ, dan deadline wajib diisi.' };
		}

		this.dataError = '';
		this.actionNotice = '';

		try {
			const { data, error } = await supabase
				.from('tasks')
				.insert({
					title: cleanTitle,
					member_id,
					deadline,
					status: 'To Do'
				})
				.select('id, title, member_id, deadline, status, created_at, members(id, name, division)')
				.single();

			if (error) throw error;

			const nextTasks = [...this.tasks, data].sort((a, b) =>
				String(a.deadline).localeCompare(String(b.deadline))
			);
			this.tasks = nextTasks;
			this.actionNotice = `Tugas "${data.title}" berhasil dibuat.`;
			return { ok: true, data };
		} catch (err) {
			const message = getErrorMessage(err, 'Gagal membuat tugas.');
			this.dataError = message;
			return { ok: false, error: message };
		}
	}

	async updateTaskStatus(taskId, nextStatus) {
		const idx = this.tasks.findIndex((t) => t.id === taskId);
		if (idx === -1) return { ok: false, error: 'Tugas tidak ditemukan.' };

		const previousStatus = this.tasks[idx].status;
		if (previousStatus === nextStatus) return { ok: true };

		// Optimistic update so inline dropdown & Dashboard metrics respond immediately
		this.tasks = this.tasks.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t));

		const nextPending = new Set(this.pendingTaskIds);
		nextPending.add(taskId);
		this.pendingTaskIds = nextPending;
		this.dataError = '';

		try {
			const { error } = await supabase
				.from('tasks')
				.update({ status: nextStatus })
				.eq('id', taskId);

			if (error) throw error;
			return { ok: true };
		} catch (err) {
			// Rollback optimistic update on failure
			this.tasks = this.tasks.map((t) =>
				t.id === taskId ? { ...t, status: previousStatus } : t
			);
			const message = getErrorMessage(err, 'Gagal memperbarui status tugas.');
			this.dataError = message;
			return { ok: false, error: message };
		} finally {
			const cleaned = new Set(this.pendingTaskIds);
			cleaned.delete(taskId);
			this.pendingTaskIds = cleaned;
		}
	}

	async deleteTask(taskId) {
		const nextPending = new Set(this.pendingTaskIds);
		nextPending.add(taskId);
		this.pendingTaskIds = nextPending;
		this.dataError = '';

		try {
			const { error } = await supabase.from('tasks').delete().eq('id', taskId);
			if (error) throw error;

			this.tasks = this.tasks.filter((t) => t.id !== taskId);
			return { ok: true };
		} catch (err) {
			const message = getErrorMessage(err, 'Gagal menghapus tugas.');
			this.dataError = message;
			return { ok: false, error: message };
		} finally {
			const cleaned = new Set(this.pendingTaskIds);
			cleaned.delete(taskId);
			this.pendingTaskIds = cleaned;
		}
	}
}

export const orgStore = new OrgStore();
