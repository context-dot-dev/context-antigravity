---
name: context-jobs
description: Inspect or manage Context.dev batch jobs, recurring website monitors and webhook deliveries.
---

# Manage jobs and deliveries

Start with the relevant read operation. Use returned IDs and cursors. If multiple targets match, ask which one the user means. For a draft, describe the plan and stop.

## One-time work

Use `batch` with `list`, `get` or `results`. For a new job, agree on the inputs, page cap, output formats, estimated scope and any webhook or browser steps. Use `manage_batch` with `submit` and one input source. Generate a unique `idempotency_key` per submission. Record the returned batch ID. Use `cancel` or `delete` only after approval for that exact ID.

## Recurring work

Use `monitor` to check limits and usage, find existing monitors and inspect runs or changes. For `manage_monitor`, summarize the target, frequency, detection settings, ongoing costs and destination before approval. Use `update` to pause or resume. A manual `run` can cost credits. Explain the effect of `rotate_secret` on receivers before requesting approval. Never expose secrets.

## Delivery failures

Use `webhooks` with `list` and the relevant type and source ID. Inspect `get` and `attempts` before suggesting a replay. Explain the risk of duplicate processing. Only after explicit approval of the delivery and destination, use `retry_webhook` with a unique `idempotency_key`.

Set `confirm` only where supported and after approval. A changed payload needs new approval. On an ambiguous result, inspect status before any further action. Reuse the original key and identical body for an approved retry of the same operation. Report the ID and actual state, distinguishing queued work from completed work.
