<script>
	import { PRESET_DIVISIONS, orgStore } from '#lib/stores/orgStore.svelte.js';

	let name = $state('');
	let selectedDivision = $state(PRESET_DIVISIONS[0]);
	let customDivision = $state('');
	let submitting = $state(false);
	let formError = $state('');
	let confirmingDeleteId = $state(null);

	const effectiveDivision = $derived(
		selectedDivision === '__custom__' ? customDivision.trim() : selectedDivision
	);

	async function handleAddMember(event) {
		event.preventDefault();
		formError = '';

		if (!name.trim()) {
			formError = 'Nama anggota tidak boleh kosong.';
			return;
		}
		if (!effectiveDivision) {
			formError = 'Masukkan nama divisi.';
			return;
		}

		submitting = true;
		const res = await orgStore.addMember({
			name,
			division: effectiveDivision
		});
		submitting = false;

		if (res.ok) {
			name = '';
			if (selectedDivision === '__custom__') {
				customDivision = '';
			}
		} else if (res.error) {
			formError = res.error;
		}
	}

	async function confirmDelete(memberId) {
		confirmingDeleteId = null;
		await orgStore.deleteMember(memberId);
	}
</script>

<div class="page-header">
	<div>
		<h1 class="page-title">Members</h1>
		<p class="page-subtitle">Kelola daftar pengurus dan divisi organisasi.</p>
	</div>
	<div class="count-chip tabular-nums">{orgStore.members.length} Anggota</div>
</div>

<section class="card form-card">
	<form class="inline-form" onsubmit={handleAddMember}>
		<div class="field-grow">
			<label class="sr-only" for="member-name">Nama Anggota</label>
			<input
				id="member-name"
				type="text"
				class="input"
				placeholder="Nama lengkap anggota (mis. Raka Pratama)"
				bind:value={name}
				disabled={submitting}
				required
			/>
		</div>

		<div class="field-division">
			<label class="sr-only" for="member-division">Divisi</label>
			<select
				id="member-division"
				class="select"
				bind:value={selectedDivision}
				disabled={submitting}
			>
				{#each PRESET_DIVISIONS as div (div)}
					<option value={div}>{div}</option>
				{/each}
				<option value="__custom__">Lainnya (ketik sendiri)...</option>
			</select>
		</div>

		{#if selectedDivision === '__custom__'}
			<div class="field-custom-div">
				<label class="sr-only" for="member-custom-division">Divisi Kustom</label>
				<input
					id="member-custom-division"
					type="text"
					class="input"
					placeholder="Nama divisi..."
					bind:value={customDivision}
					disabled={submitting}
					required
				/>
			</div>
		{/if}

		<button type="submit" class="btn btn-primary" disabled={submitting}>
			{submitting ? 'Menambah...' : '+ Tambah'}
		</button>
	</form>

	{#if formError}
		<p class="form-error">{formError}</p>
	{/if}
</section>

<section class="card">
	<div class="card-header">
		<h2 class="card-title">Daftar Anggota</h2>
	</div>

	{#if orgStore.loadingData && orgStore.members.length === 0}
		<div class="empty-state">
			<strong>Memuat daftar anggota...</strong>
			<p>Mengambil data terbaru dari database.</p>
		</div>
	{:else if orgStore.members.length === 0}
		<div class="empty-state">
			<strong>Belum ada anggota</strong>
			<p>Gunakan form di atas untuk menambahkan pengurus pertama.</p>
		</div>
	{:else}
		<div class="table-wrap">
			<table class="table">
				<thead>
					<tr>
						<th>Nama</th>
						<th>Divisi</th>
						<th>Tugas Aktif / Total</th>
						<th class="col-action">Aksi</th>
					</tr>
				</thead>
				<tbody>
					{#each orgStore.members as member (member.id)}
						{@const isDeleting = orgStore.pendingMemberIds.has(member.id)}
						{@const assignedCount = orgStore.taskCountByMember.get(member.id) ?? 0}
						<tr>
							<td class="member-name">{member.name}</td>
							<td>
								<span class="division-badge">{member.division}</span>
							</td>
							<td class="tabular-nums muted-cell">{assignedCount} tugas</td>
							<td class="col-action">
								{#if confirmingDeleteId === member.id}
									<div class="confirm-group">
										{#if assignedCount > 0}
											<span class="confirm-hint">+{assignedCount} tugas ikut terhapus</span>
										{/if}
										<button
											type="button"
											class="btn btn-danger-soft"
											disabled={isDeleting}
											onclick={() => confirmDelete(member.id)}
										>
											{isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
										</button>
										<button
											type="button"
											class="btn btn-ghost cancel-btn"
											disabled={isDeleting}
											onclick={() => (confirmingDeleteId = null)}
										>
											Batal
										</button>
									</div>
								{:else}
									<button
										type="button"
										class="btn btn-danger-soft"
										disabled={isDeleting}
										onclick={() => (confirmingDeleteId = member.id)}
									>
										{isDeleting ? 'Menghapus...' : 'Hapus'}
									</button>
								{/if}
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

	.inline-form {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	.field-grow {
		flex: 2 1 240px;
	}

	.field-division {
		flex: 1 1 180px;
	}

	.field-custom-div {
		flex: 1 1 160px;
	}

	.form-error {
		margin: 10px 0 0;
		font-size: 13px;
		color: #b91c1c;
	}

	.member-name {
		font-weight: 550;
		color: var(--text-primary);
	}

	.division-badge {
		display: inline-block;
		padding: 3px 10px;
		border-radius: 999px;
		font-size: 12px;
		font-weight: 550;
		background: var(--accent-soft);
		color: var(--accent);
		border: 1px solid var(--accent-border);
	}

	.muted-cell {
		color: var(--text-muted);
	}

	.col-action {
		text-align: right;
		white-space: nowrap;
	}

	.confirm-group {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
		justify-content: flex-end;
	}

	.confirm-hint {
		font-size: 12px;
		color: #b91c1c;
		margin-right: 4px;
	}

	.cancel-btn {
		height: 30px;
		padding: 0 10px;
		font-size: 12.5px;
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
