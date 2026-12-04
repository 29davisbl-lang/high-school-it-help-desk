# high-school-it-help-desk

A web-based IT help desk for high school teachers and technicians, with ticket tracking and repair records.

## Run the local demo

```bash
npm install
npm start
```

Open http://localhost:3000 for the admin dashboard and http://localhost:3000/ticket to submit a ticket.

## Ticket storage

Tickets are stored in `tickets.db`, a local SQLite database on the server. This demo:

- does not send tickets to an external district IT system;
- does not verify tickets with any external system; and
- has no staff authentication.

`tickets.db` is intentionally excluded from Git with `.gitignore`.
