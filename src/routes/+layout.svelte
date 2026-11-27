<script>
	import { onMount } from 'svelte';
	import favicon from '#lib/assets/favicon.svg';
	import '#lib/styles/app.css';
	import LoginView from '#lib/components/LoginView.svelte';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import { orgStore } from '#lib/stores/orgStore.svelte.js';

	let { children } = $props();
	let mobileMenuOpen = $state(false);

	onMount(() => {
		orgStore.init();
		return () => orgStore.destroy();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if !orgStore.authReady}
	<div class="boot-screen">
		<div class="boot-spinner" aria-hidden="true"></div>
		<span>Memuat OrgManager...</span>
	</div>
{:else if !orgStore.session}
	<LoginView />
{:else}
	<div class="app-shell">
		<Sidebar mobileOpen={mobileMenuOpen} onClose={() => (mobileMenuOpen = false)} />

		<div class="main-column">
			<header class="mobile-topbar">
				<button
					type="button"
					class="btn btn-ghost menu-trigger"
					aria-label="Buka menu navigasi"
					onclick={() => (mobileMenuOpen = true)}
				>
					<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" width="18" height="18">
						<path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" stroke-linecap="round" />
					</svg>
				</button>
				<span class="mobile-brand">OrgManager</span>
			</header>

			<main class="main-content">
				{#if orgStore.dataError}
					<div class="alert alert-error" role="alert">
						<span>{orgStore.dataError}</span>
						<button
							type="button"
							class="alert-dismiss"
							aria-label="Tutup pesan error"
							onclick={() => orgStore.clearDataError()}
						>
							×
						</button>
					</div>
				{/if}

				{#if orgStore.actionNotice}
					<div class="alert alert-success" role="status">
						<span>{orgStore.actionNotice}</span>
						<button
							type="button"
							class="alert-dismiss"
							aria-label="Tutup notifikasi"
							onclick={() => orgStore.clearNotice()}
						>
							×
						</button>
					</div>
				{/if}

				{@render children()}
			</main>
		</div>
	</div>
{/if}

<style>
	.boot-screen {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		color: var(--text-secondary);
		font-size: 14px;
	}

	.boot-spinner {
		width: 18px;
		height: 18px;
		border: 2px solid var(--border-strong);
		border-top-color: var(--accent);
		border-radius: 999px;
		animation: spin 0.7s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.app-shell {
		display: flex;
		min-height: 100vh;
	}

	.main-column {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.mobile-topbar {
		display: none;
	}

	.main-content {
		width: 100%;
		max-width: 1120px;
		margin: 0 auto;
		padding: 30px 32px 48px;
	}

	@media (max-width: 820px) {
		.mobile-topbar {
			display: flex;
			align-items: center;
			gap: 12px;
			padding: 12px 16px;
			background: var(--bg-surface);
			border-bottom: 1px solid var(--border);
			position: sticky;
			top: 0;
			z-index: 20;
		}

		.menu-trigger {
			width: 36px;
			height: 36px;
			padding: 0;
		}

		.mobile-brand {
			font-weight: 700;
			font-size: 15.5px;
			letter-spacing: -0.02em;
		}

		.main-content {
			padding: 20px 16px 36px;
		}
	}
</style>
