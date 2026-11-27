<script>
	import { page } from '$app/state';
	import { orgStore } from '#lib/stores/orgStore.svelte.js';

	let { mobileOpen = false, onClose = () => {} } = $props();

	const navItems = [
		{ href: '/', label: 'Dashboard', icon: 'dashboard' },
		{ href: '/members', label: 'Members', icon: 'members' },
		{ href: '/tasks', label: 'Tasks', icon: 'tasks' }
	];

	function isActive(href) {
		const pathname = page.url.pathname;
		if (href === '/') return pathname === '/';
		return pathname.startsWith(href);
	}
</script>

{#if mobileOpen}
	<button
		type="button"
		class="backdrop"
		aria-label="Tutup menu navigasi"
		onclick={onClose}
	></button>
{/if}

<aside class="sidebar" class:open={mobileOpen}>
	<div class="brand">
		<div class="brand-mark" aria-hidden="true">OM</div>
		<div>
			<div class="brand-title">OrgManager</div>
			<div class="brand-sub">Student Organization</div>
		</div>
	</div>

	<nav class="nav" aria-label="Navigasi utama">
		<div class="nav-section-label">Workspace</div>
		{#each navItems as item (item.href)}
			{@const active = isActive(item.href)}
			<a
				href={item.href}
				class="nav-link"
				class:active
				aria-current={active ? 'page' : undefined}
				onclick={onClose}
			>
				<span class="nav-icon" aria-hidden="true">
					{#if item.icon === 'dashboard'}
						<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75">
							<rect x="3" y="3" width="6" height="6" rx="1.5" />
							<rect x="11" y="3" width="6" height="6" rx="1.5" />
							<rect x="3" y="11" width="6" height="6" rx="1.5" />
							<rect x="11" y="11" width="6" height="6" rx="1.5" />
						</svg>
					{:else if item.icon === 'members'}
						<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75">
							<circle cx="8" cy="6.5" r="2.75" />
							<path d="M3 16c0-2.5 2.2-4.25 5-4.25s5 1.75 5 4.25" stroke-linecap="round" />
							<path d="M14.2 5.2a2.4 2.4 0 0 1 0 4.6" stroke-linecap="round" />
							<path d="M15.5 12.2c1.4.5 2.5 1.7 2.5 3.8" stroke-linecap="round" />
						</svg>
					{:else}
						<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75">
							<path d="M4.5 6.5h11M4.5 10.5h11M4.5 14.5h6.5" stroke-linecap="round" />
							<path d="M13.5 14.5l1.5 1.5 2.5-3" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					{/if}
				</span>
				<span>{item.label}</span>
			</a>
		{/each}
	</nav>

	<div class="sidebar-footer">
		<div class="user-card">
			<div class="user-avatar" aria-hidden="true">
				{orgStore.userEmail ? orgStore.userEmail[0].toUpperCase() : 'A'}
			</div>
			<div class="user-meta">
				<div class="user-role">Admin</div>
				<div class="user-email" title={orgStore.userEmail}>{orgStore.userEmail || '—'}</div>
			</div>
		</div>

		<button
			type="button"
			class="btn btn-ghost logout-btn"
			disabled={orgStore.authBusy}
			onclick={() => orgStore.signOut()}
		>
			<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" class="logout-icon">
				<path d="M8 4H5a1.5 1.5 0 0 0-1.5 1.5v9A1.5 1.5 0 0 0 5 16h3" stroke-linecap="round" />
				<path d="M12.5 13.5 16 10l-3.5-3.5M16 10H7.5" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
			<span>{orgStore.authBusy ? 'Keluar...' : 'Keluar'}</span>
		</button>
	</div>
</aside>

<style>
	.backdrop {
		display: none;
	}

	.sidebar {
		width: 248px;
		flex-shrink: 0;
		background: var(--bg-surface);
		border-right: 1px solid var(--border);
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		position: sticky;
		top: 0;
		height: 100vh;
		padding: 20px 14px 16px;
		z-index: 30;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 11px;
		padding: 4px 8px 18px;
		border-bottom: 1px solid var(--border);
		margin-bottom: 16px;
	}

	.brand-mark {
		width: 34px;
		height: 34px;
		border-radius: 9px;
		background: var(--accent);
		color: #ffffff;
		font-weight: 700;
		font-size: 13px;
		letter-spacing: 0.02em;
		display: grid;
		place-items: center;
		flex-shrink: 0;
	}

	.brand-title {
		font-size: 15.5px;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--text-primary);
		line-height: 1.2;
	}

	.brand-sub {
		font-size: 11.5px;
		color: var(--text-muted);
	}

	.nav {
		display: flex;
		flex-direction: column;
		gap: 4px;
		flex: 1;
	}

	.nav-section-label {
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-muted);
		padding: 0 10px 6px;
	}

	.nav-link {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 9px 10px;
		border-radius: 8px;
		text-decoration: none;
		font-size: 13.5px;
		font-weight: 500;
		color: var(--text-secondary);
		transition:
			background-color 0.14s ease,
			color 0.14s ease;
	}

	.nav-link:hover {
		background: var(--bg-hover);
		color: var(--text-primary);
	}

	.nav-link.active {
		background: var(--accent-soft);
		color: var(--accent);
		font-weight: 600;
	}

	.nav-icon {
		width: 18px;
		height: 18px;
		display: grid;
		place-items: center;
		flex-shrink: 0;
	}

	.nav-icon svg {
		width: 18px;
		height: 18px;
	}

	.sidebar-footer {
		border-top: 1px solid var(--border);
		padding-top: 14px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.user-card {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 6px 8px;
	}

	.user-avatar {
		width: 30px;
		height: 30px;
		border-radius: 999px;
		background: var(--bg-hover);
		border: 1px solid var(--border);
		color: var(--text-primary);
		font-size: 12.5px;
		font-weight: 650;
		display: grid;
		place-items: center;
		flex-shrink: 0;
	}

	.user-meta {
		min-width: 0;
	}

	.user-role {
		font-size: 11.5px;
		font-weight: 600;
		color: var(--text-primary);
		line-height: 1.2;
	}

	.user-email {
		font-size: 12px;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.logout-btn {
		width: 100%;
		justify-content: flex-start;
		padding: 0 10px;
		height: 36px;
		font-size: 13px;
	}

	.logout-icon {
		width: 16px;
		height: 16px;
	}

	@media (max-width: 820px) {
		.backdrop {
			display: block;
			position: fixed;
			inset: 0;
			background: rgba(17, 24, 39, 0.35);
			border: none;
			z-index: 25;
		}

		.sidebar {
			position: fixed;
			left: 0;
			top: 0;
			transform: translateX(-100%);
			transition: transform 0.2s ease;
			box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
		}

		.sidebar.open {
			transform: translateX(0);
		}
	}
</style>
