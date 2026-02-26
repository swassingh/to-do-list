## Deployment Security Checklist

This app is currently safe for local use and small-scale deployment, but when exposed to the public internet you should pay attention to the following areas.

### 1. Secrets and Environment Variables

- **Server-only env vars**: Keep `MONGODB_URI`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` only in environment configuration provided by your host (for example Vercel project settings). Never commit real values to git.
- **Strong secrets**: Use a high-entropy `NEXTAUTH_SECRET` (for example `openssl rand -base64 32`) and rotate it if you suspect compromise.
- **Separate environments**: Use different secrets for development and production. Do not reuse the same MongoDB user or database across personal and production projects.

### 2. HTTPS, Domains, and Cookies

- **HTTPS required**: Serve production over `https://` only. Set `NEXTAUTH_URL` to your public `https://your-domain.com`.
- **Correct callback URLs**: In the Google Cloud Console, restrict the OAuth redirect URIs to your actual domains, such as:
  - `https://your-domain.com/api/auth/callback/google`
- **Secure cookies**: With HTTPS and a correct `NEXTAUTH_URL`, NextAuth will use secure cookies (`__Secure-` prefix where possible) for session tokens. Avoid running long-term production over plain `http`.

### 3. Database Access and Isolation

- **Network exposure**: Do not expose MongoDB directly to the internet without controls. Use IP allowlisting, VPC peering, or your cloud provider's recommended secure setup.
- **Least-privilege user**: Create a dedicated MongoDB user for this app with access only to the required database and collections.
- **Per-user data scoping**: Tasks are already scoped by `userId` from the authenticated session in all task routes. If you add new collections (for example backend goals), always:
  - Derive `userId` from the session on the server.
  - Filter all queries by `userId` so one user cannot access another user's data.

### 4. OAuth and Authentication

- **Minimal scopes**: Keep Google OAuth scopes to basic profile and email as currently configured. Avoid adding broader scopes (for example Drive, Contacts) unless strictly required.
- **Hardened OAuth config**: In Google Cloud Console:
  - Set the app to production status when ready.
  - Restrict authorized domains and redirect URIs to your actual deployment.
- **Session handling**: The app depends on a valid session for all task APIs. Monitor for repeated 401 responses, which can indicate expired sessions, misconfigured `NEXTAUTH_URL`, or abuse.

### 5. Client-side Storage (Goals and Reminder Times)

- **Local-only data**: Goals and reminder times are stored in `localStorage` and are not encrypted. Any same-origin script (including browser extensions and injected scripts) can read or modify them.
- **No secrets**: Never store passwords, tokens, or other sensitive personal information in goals or reminder fields.
- **Future hardening**: If you later decide goals or reminder data should be treated as sensitive or shared across devices, move them to the backend with the same authentication and validation patterns used for tasks.

### 6. XSS and Content Handling

- **User content**: Task and goal titles and descriptions are rendered as React text, not as raw HTML. Continue to avoid `dangerouslySetInnerHTML` for any user input.
- **Static `dangerouslySetInnerHTML`**: The only use of `dangerouslySetInnerHTML` is in the chart theming component, where it injects static CSS based on a fixed configuration. If you ever introduce user-controlled content into this path, apply strict sanitization first.

### 7. Rate Limiting and Abuse Protection

- **API rate limiting**: There is currently no rate limiting. For public deployment you should:
  - Add rate limiting per IP or per user on API routes (especially auth and `/api/tasks`).
  - Consider using your hosting provider's middleware, an API gateway, or a reverse proxy with built-in throttling.
- **Bot and abuse defenses**: For higher-risk deployments, consider a WAF, bot protection, or captcha on critical flows.

### 8. Error Handling and Logging

- **Client-facing errors**: Keep error messages generic in production (for example \"Validation failed\" or \"Something went wrong\") and avoid exposing stack traces or internal implementation details to users.
- **Server logs**: Log validation failures and 401/403 responses at a coarse level for monitoring, but avoid logging entire request bodies that might contain user content or identifiers.
- **Monitoring**: Use your host's logging and alerting (for example Vercel logs, external monitoring) to detect unusual spikes in errors or traffic.

### 9. Dependencies and Updates

- **Dependency updates**: Keep Next.js, NextAuth, MongoDB driver, and other dependencies reasonably up to date to receive security fixes.
- **Security scanning**: Run tools such as `npm audit` or your provider's supply-chain scanner and address high-severity issues before deploying to production.

### 10. Quick Deployment Checklist

- [ ] All secrets set in deployment environment (no real secrets in git).
- [ ] `NEXTAUTH_URL` points to the production `https://` origin.
- [ ] Google OAuth redirect URIs updated to production domain.
- [ ] MongoDB restricted to trusted networks and least-privilege user.
- [ ] No sensitive data stored in `localStorage` fields.
- [ ] Basic rate limiting or WAF configured for public deployment.
- [ ] Dependencies updated and `npm audit` (or equivalent) checked.

