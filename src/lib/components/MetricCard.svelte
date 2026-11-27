<script>
	let { label, caption = '', value = 0, tone = 'neutral' } = $props();
</script>

<div class="metric-card tone-{tone}">
	<div class="metric-top">
		<span class="metric-label">{label}</span>
		{#if caption}
			<span class="metric-caption">{caption}</span>
		{/if}
	</div>
	<div class="metric-value tabular-nums">{value}</div>
</div>

<style>
	.metric-card {
		background: var(--bg-surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		padding: 18px 20px;
		box-shadow: var(--shadow-xs);
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.metric-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	.metric-label {
		font-size: 13px;
		font-weight: 550;
		color: var(--text-secondary);
	}

	.metric-caption {
		font-size: 11.5px;
		font-weight: 550;
		padding: 2px 8px;
		border-radius: 999px;
		background: var(--bg-subtle);
		color: var(--text-muted);
		border: 1px solid var(--border);
	}

	.tone-completed .metric-caption {
		background: var(--status-completed-bg);
		color: var(--status-completed-text);
		border-color: var(--status-completed-border);
	}

	.tone-pending .metric-caption {
		background: var(--status-progress-bg);
		color: var(--status-progress-text);
		border-color: var(--status-progress-border);
	}

	.tone-accent .metric-caption {
		background: var(--accent-soft);
		color: var(--accent);
		border-color: var(--accent-border);
	}

	.metric-value {
		font-size: 30px;
		font-weight: 700;
		line-height: 1.1;
		letter-spacing: -0.025em;
		color: var(--text-primary);
	}
</style>
