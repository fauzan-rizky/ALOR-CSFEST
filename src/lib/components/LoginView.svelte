<script>
	import { isSupabaseConfigured } from '#lib/supabase.js';
	import { orgStore } from '#lib/stores/orgStore.svelte.js';

	let email = $state('');
	let password = $state('');
	let localError = $state('');

	async function handleSubmit(event) {
		event.preventDefault();
		localError = '';

		if (!email.trim() || !password) {
			localError = 'Masukkan email dan kata sandi.';
			return;
		}

		await orgStore.signIn(email, password);
	}
</script>

<div class="login-shell">
	<div class="login-card card">
		<div class="login-brand">
			<div class="brand-mark" aria-hidden="true">OM</div>
			<div>
				<h1>OrgManager</h1>
				<p>Mini Student Organization Manager</p>
			</div>
		</div>

		{#if !isSupabaseConfigured}
			<div class="config-warning">
				<strong>Konfigurasi Supabase belum diisi</strong>
				<p>
					Salin <code>.env.example</code> menjadi <code>.env</code> lalu isi
					<code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code>.
				</p>
			</div>
		{/if}

		{#if localError || orgStore.authError}
			<div class="alert alert-error" role="alert">
				<span>{localError || orgStore.authError}</span>
			</div>
		{/if}

		<form class="login-form" onsubmit={handleSubmit}>
			<div class="field">
				<label for="login-email">Email Pengurus</label>
				<input
					id="login-email"
					type="email"
					class="input"
					placeholder="admin@organisasi.ac.id"
					autocomplete="email"
					bind:value={email}
					disabled={orgStore.authBusy}
					required
				/>
			</div>

			<div class="field">
				<label for="login-password">Kata Sandi</label>
				<input
					id="login-password"
					type="password"
					class="input"
					placeholder="••••••••"
					autocomplete="current-password"
					bind:value={password}
					disabled={orgStore.authBusy}
					required
				/>
			</div>

			<button
				type="submit"
				class="btn btn-primary submit-btn"
				disabled={orgStore.authBusy || !isSupabaseConfigured}
			>
				{orgStore.authBusy ? 'Memverifikasi...' : 'Masuk ke Workspace'}
			</button>
		</form>
	</div>
</div>

<style>
	.login-shell {
		min-height: 100vh;
		display: grid;
		place-items: center;
		padding: 24px 16px;
		background:
			radial-gradient(circle at 20% 10%, rgba(79, 70, 229, 0.06), transparent 40%),
			var(--bg-app);
	}

	.login-card {
		width: 100%;
		max-width: 400px;
		padding: 28px;
		box-shadow: var(--shadow-sm);
	}

	.login-brand {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 22px;
	}

	.brand-mark {
		width: 40px;
		height: 40px;
		border-radius: 10px;
		background: var(--accent);
		color: #ffffff;
		font-weight: 700;
		font-size: 14px;
		display: grid;
		place-items: center;
		flex-shrink: 0;
	}

	.login-brand h1 {
		margin: 0;
		font-size: 19px;
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.login-brand p {
		margin: 2px 0 0;
		font-size: 13px;
		color: var(--text-muted);
	}

	.config-warning {
		background: #fffbeb;
		border: 1px solid #fde68a;
		color: #92400e;
		border-radius: var(--radius-md);
		padding: 12px 14px;
		font-size: 13px;
		margin-bottom: 16px;
	}

	.config-warning strong {
		display: block;
		margin-bottom: 4px;
	}

	.config-warning p {
		margin: 0;
	}

	.config-warning code {
		background: rgba(146, 64, 14, 0.1);
		padding: 1px 5px;
		border-radius: 4px;
		font-size: 12px;
	}

	.login-form {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.field label {
		font-size: 13px;
		font-weight: 550;
		color: var(--text-secondary);
	}

	.submit-btn {
		margin-top: 6px;
		width: 100%;
		height: 40px;
	}
</style>
