# Sertifikat Cloudflare Origin CA (SSL Full strict)

Untuk deployment produksi pada VPS Google Cloud Compute Engine di belakang Cloudflare:

1. Di dashboard Cloudflare, buka **SSL/TLS → Origin Server → Create Certificate**.
2. Simpan berkas sertifikat sebagai `origin.pem` dan private key sebagai `origin.key` di direktori ini (`infra/caddy/certs/`).
3. Di berkas `.env` produksi (salinan dari `.env.docker.example`), atur:
   - `APP_DOMAIN=domain-anda.com`
   - `CADDY_TLS_CONFIG=/etc/caddy/certs/origin.pem /etc/caddy/certs/origin.key`
4. Di Cloudflare, aktifkan mode enkripsi **SSL/TLS → Full (strict)**.
5. **Jangan pernah commit** `origin.pem` atau `origin.key` ke repositori Git.
