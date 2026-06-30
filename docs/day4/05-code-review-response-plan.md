# Code Review Response Plan

## Reviewer Comment 1 — Question
“Why are Resolved and Closed tickets excluded from escalation even if their due date has passed?”

## Response
Resolved and Closed tickets are excluded because escalation is meant to highlight active support risk. If the ticket is already resolved or closed, it no longer needs escalation. I can add a short code comment to make this rule clearer.

---

## Reviewer Comment 2 — Suggestion
“Can we rename the field from `isLate` to `isEscalated` to match the workflow language?”

## Response
That makes sense. `isEscalated` is clearer and closer to the product language. I will update the backend response and frontend usage so the naming stays consistent.

---

## Reviewer Comment 3 — Required Change
“The dashboard count does not match the ticket list when an overdue duplicate ticket exists.”

## Response
Thanks for catching that. I will update the dashboard query to use the same escalation condition as the ticket list and exclude Duplicate tickets. I will also re-test the duplicate scenario before requesting another review.

---

## Reviewer Comment 4 — Suggestion
“Should this also notify the manager by email?”

## Response
That is a useful future improvement, but I would keep it outside this PR. This change is intentionally focused on visibility inside the app. Email notification adds extra configuration and delivery risk, so it should be handled in a separate branch.