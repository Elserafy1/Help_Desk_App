# Commit Sequence

## Planned Commit 1
`feat(tickets): add SLA breach detection helper`

Adds reusable backend logic to detect overdue unresolved tickets.

## Planned Commit 2
`feat(tickets): expose escalation state in ticket responses`

Updates ticket API responses so the frontend can display whether a ticket is escalated or delayed.

## Planned Commit 3
`feat(dashboard): include escalated ticket count`

Adds escalated ticket count to support and manager dashboard metrics.

## Planned Commit 4
`feat(ui): show SLA escalation badge on tickets`

Adds a visible badge or label in ticket list/details for SLA-breached tickets.

## Planned Commit 5
`test(manual): verify SLA escalation scenarios`

Documents manual verification for overdue open tickets, resolved tickets, duplicate tickets, and dashboard count behavior.

## Why This Commit Sequence Helps
The commits tell a readable story. They move from backend rule, to API visibility, to dashboard reporting, to UI display, then verification. This makes the change easier for another engineer to review.