# Repo-Ready Change Brief

## Change Name

SLA auto-escalation visibility for overdue tickets.

## Source Work Item

Jira item: **SCRUM-6 — Staff reviews and updates tickets**
Related item: **Configure ticket workflow**

## Purpose

This change makes overdue support tickets more visible to support staff and managers. It continues the HelpDesk Lite delivery logic by reducing hidden delays and improving workflow visibility.

## Expected Behavior

A ticket should be treated as escalated or delayed when:

* It has a due date.
* The due date has passed.
* The ticket status is not **Resolved**, **Closed**, or **Duplicate**.

Support staff and managers should be able to clearly identify escalated tickets from the ticket list, ticket details, and dashboard metrics.

## Likely Affected Files / Modules

### Backend

* `backend/src/routes/tickets.js`
* `backend/src/routes/dashboard.js`
* `backend/src/constants.js`
* `backend/prisma/schema.prisma`
* `backend/prisma/seed.js`

### Frontend

* `frontend/src/pages/SupportDashboard.jsx`
* `frontend/src/pages/AdminDashboard.jsx`
* `frontend/src/pages/TicketDetails.jsx`
* `frontend/src/components/badges/StatusBadge.jsx`

## Evidence

The change will be considered supported by evidence if:

* Backend starts successfully.
* Frontend starts successfully.
* Frontend build passes.
* Seeded tickets still load correctly.
* Overdue unresolved tickets appear as escalated.
* Resolved, Closed, and Duplicate tickets are not escalated.
* Support and manager dashboards show delayed/escalated ticket visibility.
