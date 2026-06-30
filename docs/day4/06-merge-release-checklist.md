# Merge and Release Checklist

## Before PR Merge
The PR should not be merged until:
- The branch contains only the SLA auto-escalation visibility change.
- The branch name is clear and connected to the Jira item.
- Commit messages are meaningful.
- PR description includes purpose, summary, evidence, risks, and reviewer focus.
- Backend starts successfully.
- Frontend starts successfully.
- Frontend build passes.
- Manual test scenarios pass.
- Reviewer comments are answered.
- Required changes are completed.
- No unrelated files or features are included.

## Before Deployment
Before deployment, the team should confirm:
- Environment variables are still valid.
- Database changes are safe.
- Seed data does not overwrite important data.
- Ticket APIs work correctly.
- Dashboard APIs work correctly.
- No sensitive data is exposed.
- Role-based access still works.

## Before Release / Production Use
Before release, the team should confirm:
- Support staff understand what “escalated” means.
- Managers know where to see escalated ticket counts.
- SLA rules are accepted by stakeholders.
- The behavior is documented.
- There is a rollback plan if the escalation logic causes confusion.
- Notification behavior is clearly marked as future scope.

## Separation of Movement Points
Approval, merge, deployment, and release are not the same.

- Approval means the reviewer accepts the code.
- Merge means the change enters the main branch.
- Deployment means the change is placed in an environment.
- Release means users can depend on the behavior.