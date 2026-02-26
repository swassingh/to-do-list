# Security

## Client-side storage

- **Tasks** are stored on the backend (when configured). The client does not treat task data as trusted input; it is validated and scoped server-side.
- **Goals** are stored in the browser in `localStorage` under the key `daily-todo-goals`. This data is **not encrypted** and has **no integrity protection**. Any script running on the same origin (this app, another tab, or a browser extension) can read or modify it.
- Do not store secrets or personally sensitive data in localStorage. If you later need to store sensitive data, encrypt it or move it to a secure backend with authentication.

## Trust model

- User-supplied content (task titles, goal titles, descriptions) is rendered as plain text only (no raw HTML) to mitigate XSS.
- Task and goal IDs are generated with `crypto.randomUUID()` and are not predictable.
- Backend API routes validate all request bodies with schemas (e.g. Zod) and do not trust client-supplied IDs for authorization; when auth is added, the server will derive the user identity from the session or token.
