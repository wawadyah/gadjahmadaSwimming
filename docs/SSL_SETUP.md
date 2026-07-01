# SSL_SETUP.md — HTTPS & Let's Encrypt

## How it works here

`docker-compose.production.yml` already includes the Traefik labels needed
for automatic HTTPS:

```yaml
- "traefik.http.routers.gsc-app-https.tls=true"
- "traefik.http.routers.gsc-app-https.tls.certresolver=letsencrypt"
```

Traefik (managed by Dockploy) uses the ACME (Automatic Certificate
Management Environment) protocol to request a free certificate from Let's
Encrypt via the HTTP-01 challenge, store it, and renew it automatically
before it expires (Let's Encrypt certs are valid 90 days; Traefik typically
renews around day 60).

You do not need to manually generate, upload, or renew certificates.

## Prerequisites for a certificate to succeed

1. **DNS must already resolve** to the VPS's IP (`docs/DOMAIN_SETUP.md`).
2. **Port 80 and 443 must be open** on the VPS firewall — the HTTP-01
   challenge happens over port 80 before redirecting to HTTPS.
   ```bash
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw status
   ```
3. **Only one process may bind ports 80/443** — this should be Traefik
   (managed by Dockploy). If Nginx or Apache is also installed and running
   on the VPS, stop and disable it to avoid a port conflict:
   ```bash
   sudo systemctl stop nginx apache2 2>/dev/null
   sudo systemctl disable nginx apache2 2>/dev/null
   ```

## Verifying the certificate

Once deployed and DNS has propagated:

```bash
curl -vI https://gsc.yourdomain.com 2>&1 | grep -i "SSL certificate\|subject:"
```

Or simply open the site in a browser and check the padlock icon → certificate
details. It should show `Issuer: Let's Encrypt` (or `R3` / `R10` /
`R11` intermediate).

## Forcing HTTP → HTTPS

Already configured via the redirect middleware in
`docker-compose.production.yml`:

```yaml
- "traefik.http.routers.gsc-app-http.middlewares=gsc-https-redirect"
- "traefik.http.middlewares.gsc-https-redirect.redirectscheme.scheme=https"
```

Any request to `http://gsc.yourdomain.com` is redirected to
`https://gsc.yourdomain.com` automatically.

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Waiting for certificate" indefinitely | Confirm DNS resolves correctly and ports 80/443 are open and not used by another service |
| `ERR_CERT_AUTHORITY_INVALID` in browser | Certificate issuance likely failed silently — check Traefik logs via Dockploy, and re-verify DNS |
| Works locally over `curl -k` but browsers reject it | You're hitting a self-signed fallback cert — the real Let's Encrypt cert hasn't been issued yet; check logs |
| Renewal seems stuck | Traefik handles renewal automatically as long as the container/volume storing `acme.json` persists across restarts — don't delete Traefik's data volume |

## Rate limits

Let's Encrypt limits certificate requests per domain (50/week as of this
writing). If you're testing repeatedly and hit the limit, Traefik can be
pointed at Let's Encrypt's **staging** environment temporarily (issues
untrusted-but-unlimited test certs) — consult Dockploy's Traefik
configuration docs for the staging CA URL if you need this while debugging.
