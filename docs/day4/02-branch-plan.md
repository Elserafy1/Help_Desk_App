# Branch Plan

## Branch Name
`feature/scrum-6-sla-auto-escalation`

## Why This Branch Name Works
The branch name is specific because it clearly describes the behavior being added: SLA auto-escalation. It is also traceable because it includes the Jira item `SCRUM-6`, which connects the code work to the tracked HelpDesk Lite workflow item.

## Scope Included in This Branch
This branch should include:
- SLA breach detection logic.
- Escalation or delayed visibility in ticket responses.
- Dashboard metric update for delayed/escalated tickets.
- A small UI badge or label showing escalated tickets.

## Scope Not Included in This Branch
This branch should not include:
- Email notifications.
- Slack or Teams alerts.
- Authentication changes.
- Role system changes.
- Major UI redesign.
- FAQ redesign.
- Unrelated bug fixes.
- Production deployment changes.

Keeping the branch bounded makes the change easier to review and safer to merge.