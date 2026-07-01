# DOMAIN_SETUP.md — Connecting a Hostinger Domain to the VPS

## 1. Find your VPS's public IP

Hostinger VPS panel → **Overview** → note the **IPv4 address**. You'll also
see an IPv6 address if you want to configure an AAAA record too.

## 2. Configure DNS

If your domain is registered/managed through **Hostinger DNS**:

1. Hostinger → **Domains → [yourdomain.com] → DNS / Nameservers**.
2. Add an **A record**:
   - Type: `A`
   - Name: `gsc` (for `gsc.yourdomain.com`) or `@` for the bare domain
   - Points to: `<your-vps-ipv4>`
   - TTL: `3600` (or Hostinger's default)
3. (Optional) Add a `www` record too, e.g. `www.gsc` → same IP, or a CNAME
   `www` → `gsc.yourdomain.com`.
4. (Optional, if the VPS has IPv6) Add an **AAAA record** pointing to the
   VPS's IPv6 address.

If your domain uses a **different registrar** but you want to manage DNS at
Hostinger: point the domain's nameservers to Hostinger's (`ns1.dns-parking.com`
/ `ns2.dns-parking.com`, or whatever Hostinger currently lists under
**Domains → Nameservers**), then follow step 2 above. Nameserver changes can
take up to 24-48 hours to propagate.

## 3. Verify DNS propagation

From your local machine or any online DNS checker:

```bash
dig +short gsc.yourdomain.com
# should print your VPS's IPv4 address
```

Do not proceed to request an SSL certificate until this resolves correctly —
Let's Encrypt's HTTP-01 challenge will fail otherwise.

## 4. Point Traefik at the domain

This is handled through Dockploy's **Domains** tab (see
`docs/DOCKPLOY_SETUP.md`, step 5) or directly via the Traefik labels already
present in `docker-compose.production.yml`:

```yaml
- "traefik.http.routers.gsc-app-https.rule=Host(`${APP_DOMAIN}`)"
```

Make sure `APP_DOMAIN` in your `.env` (or Dockploy environment variables)
exactly matches the DNS record you created, e.g. `gsc.yourdomain.com`.

## 5. Enable HTTPS

Once DNS resolves correctly, see `docs/SSL_SETUP.md` for the Let's Encrypt
certificate flow — it's driven by the `certresolver=letsencrypt` label
already included in `docker-compose.production.yml`, so in most cases no
manual action is required beyond correct DNS + a valid `APP_DOMAIN`.

## 6. Common issues

| Symptom | Likely cause |
|---|---|
| Domain doesn't resolve at all | DNS record not yet propagated — wait, re-check with `dig` |
| Traefik shows "certificate not ready" | DNS pointed at the wrong IP, or port 80 blocked | 
| Browser shows the Hostinger parking page | DNS record missing or still pointing at Hostinger's default hosting, not the VPS |
| Works over HTTP, redirect loop over HTTPS | `APP_DOMAIN` mismatch between DNS and the env var used in the Traefik labels |
