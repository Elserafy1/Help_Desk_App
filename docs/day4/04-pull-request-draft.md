# Pull Request Draft

## PR Title
Add SLA auto-escalation visibility for overdue tickets

## Purpose
This PR adds SLA breach visibility to HelpDesk Lite. The change helps support staff and managers identify tickets that passed their due date while still unresolved. This supports the project goal of reducing delays and improving workflow visibility.

## Summary of Changes
- Added SLA breach detection for tickets with due dates.
- Exposed escalation/delayed state in ticket responses.
- Added escalated ticket count to support and manager dashboards.
- Added UI badge for escalated tickets.
- Confirmed that Resolved, Closed, and Duplicate tickets are not escalated.

## Evidence / Checks
- Backend runs successfully using `npm run dev`.
- Frontend runs successfully using `npm run dev`.
- Frontend build passes using `npm run build`.
- Seeded tickets still load correctly.
- Open overdue tickets appear as escalated.
- Resolved, Closed, and Duplicate tickets are excluded from escalation.
- Dashboard count matches ticket list behavior.

## Reviewer Focus
Please focus review on:
- Whether the SLA breach condition is correct.
- Whether closed/resolved/duplicate tickets are excluded.
- Whether the dashboard metric matches the ticket list.
- Whether the escalation badge is clear and not confusing.

## Known Risks
- SLA logic is currently based on due date only.
- No email or external notification is included.
- Advanced SLA rules by priority are not included.

## Intentionally Left Out
- Email notifications.
- Slack/Teams alerts.
- Advanced SLA policy configuration.
- Production cron job.
- Large UI redesign.

These are intentionally excluded to keep this PR bounded and reviewable.