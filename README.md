# Gadjah Mada Swimming Competition (GSC) - Deployment Guide

Dokumentasi ini dibuat khusus untuk keperluan *deployment* aplikasi GSC ke server **VPS Hostinger (Ubuntu 22.04)**. Proses *deployment* ini dirancang agar mudah diikuti oleh *System Administrator* atau tim infrastruktur.

## Persiapan Server (Prasyarat)

Pastikan Anda memiliki akses SSH sebagai `root` atau pengguna dengan hak akses `sudo` ke VPS Hostinger Anda.

### 1. Update Sistem
```bash
sudo apt update && sudo apt upgrade -y
```

### 2. Instalasi Node.js (v18 atau terbaru)
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

### 3. Instalasi PostgreSQL
Jika menggunakan database PostgreSQL di dalam VPS yang sama:
```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql
sudo systemctl start postgresql
```
*Buat User & Database:*
```bash
sudo -u postgres psql
# Di dalam prompt postgres (ubah nilai yang sesuai):
CREATE DATABASE gsc_db;
CREATE USER gsc_user WITH ENCRYPTED PASSWORD 'ganti_password_kuat';
GRANT ALL PRIVILEGES ON DATABASE gsc_db TO gsc_user;
\q
```

### 4. Instalasi Nginx & PM2
```bash
sudo apt install -y nginx
sudo npm install -g pm2
```

---

## Langkah Deployment Aplikasi

### 1. Clone Repository & Install Dependencies
Clone repository project ke dalam direktori server (contoh: `/var/www/gsc`).
```bash
mkdir -p /var/www/gsc
cd /var/www/gsc
# Lakukan git clone atau upload file ke direktori ini
# git clone <URL_REPO_ANDA> .

# Install dependensi
npm install
```

### 2. Konfigurasi Environment Variables (`.env`)
Buat file `.env` berdasarkan konfigurasi database dan environment produksi Anda.
```bash
nano .env
```
Isi file `.env` (Sesuaikan nilainya!):
```env
# URL Database yang telah Anda buat
DATABASE_URL="postgresql://gsc_user:ganti_password_kuat@localhost:5432/gsc_db?schema=public"

# URL Utama Aplikasi
NEXT_PUBLIC_BASE_URL="https://domain-anda.com"

# Secret untuk JWT (Gunakan string acak yang kuat)
JWT_SECRET="super-secret-jwt-key-production-gsc"
```

### 3. Setup Database (Prisma)
Migrasi skema database dan *generate* Prisma client ke dalam database.
```bash
npx prisma generate
npx prisma migrate deploy
```
*(Opsional)* Jika perlu mengisi data awal (seperti kategori dsb):
```bash
npx prisma db seed
```

### 4. Build Aplikasi (Next.js)
Proses *build* akan menghasilkan *production build* Next.js ke dalam folder `.next`.
```bash
npm run build
```

### 5. Menjalankan Aplikasi dengan PM2
Agar aplikasi tetap hidup di latar belakang dan otomatis menyala saat VPS *restart* atau *reboot*.
```bash
pm2 start npm --name "gsc-app" -- start
pm2 save
pm2 startup
```
*(Jalankan perintah yang diberikan oleh output `pm2 startup` jika Anda bukan root).*

---

## Konfigurasi Reverse Proxy (Nginx)

Kita akan menggunakan Nginx untuk meneruskan *traffic* dari port 80/443 (HTTP/HTTPS) ke port Next.js (default: 3000).

1. Buat file konfigurasi *server block* baru:
```bash
sudo nano /etc/nginx/sites-available/gsc
```
2. Isi file tersebut dengan konfigurasi berikut:
```nginx
server {
    listen 80;
    server_name domain-anda.com www.domain-anda.com; # Ganti dengan domain asli Anda

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
3. Aktifkan konfigurasi dan restart Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/gsc /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Pengamanan dengan SSL (Let's Encrypt / Certbot)
Sangat direkomendasikan untuk menggunakan HTTPS:
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d domain-anda.com -d www.domain-anda.com
```

---
**Deployment Selesai!** Aplikasi GSC kini dapat diakses melalui browser Anda secara stabil.
