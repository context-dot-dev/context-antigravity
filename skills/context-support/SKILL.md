---
name: context-support
description: Check Context.dev credit usage, diagnose API failures and prepare or submit approved feedback.
---

# Diagnose a Context.dev request

Use `usage` for plan and credit questions. For a failed request, use `logs` with the exact request ID alone. If the user wants recent failures, start with `{"errors_only":true,"limit":5}`. Report the status and next step. Avoid disclosing unrelated account details. Stop on USAGE_EXCEEDED.

For a draft, write the report in chat. For submission, show the user the message and any references first. Remove secrets and private payloads. Use `feedback` only after approval. If the tool returns `approval_required`, present the preview and obtain confirmation before resubmitting identical arguments with its `preview_id` within five minutes. Only a returned `feedback_id` confirms submission.
