# 배포 문서 (Deployment Guide)

본 문서는 서비스(MVP 기준)를 실제로 배포하기 위한 구조를 정의한다.
백엔드는 Node.js (Express 또는 Fastify), DB는 SQLite,
프론트엔드는 React(Vite 빌드), Nginx 정적 호스팅 기준.

---

## 1. 전체 아키텍처

사용자 → Nginx → Backend API → SQLite DB
           ↳ React 정적 파일

```
[Client]
↓ (HTTPS)
[Nginx]
├─ /api → Node.js Backend
└─ / → React Build Output (index.html)
```

- Nginx: 리버스 프록시 + 정적 파일
- Node: REST API + OCR API 호출 + SQLite 관리
- SQLite: 단일 파일 DB (`database.sqlite`)
- 이미지 저장:
  - 로컬 `/uploads`
  - 또는 S3(선택)

---

## 2. 서버 요구조건

- Ubuntu 22.04 (권장)
- Node.js 20 또는 22
- PM2 (프로세스 매니저)
- Nginx 1.20+
- SQLite3 (CLI optional)

---

## 3. 디렉토리 구조 (서버)

```
/app
  /backend
    server.js
    package.json
    /uploads
    /db/database.sqlite

  /frontend
    /dist  (Vite build 결과물)

/nginx
  /conf.d/app.conf
```

---

## 4. Nginx 설정 예시

```nginx
server {
    listen 80;
    server_name example.com;

    # React build
    root /app/frontend/dist;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    # API reverse proxy
    location /api {
        proxy_pass http://localhost:3000;
    }

    # 이미지 업로드 경로
    location /uploads {
        alias /app/backend/uploads;
    }
}
```

---

## 5. Backend 실행 (PM2)

```bash
cd /app/backend
pm2 start server.js --name receipt-backend
pm2 save
pm2 startup
```

---

## 6. Frontend 배포

```bash
cd /app/frontend
npm install
npm run build
```

`dist/` 폴더를 Nginx root로 배치.

---

## 7. 데이터 백업

SQLite 파일 백업:

```bash
cp /app/backend/db/database.sqlite /backup/$(date).sqlite
```

이미지 백업:

```bash
tar -czf uploads_backup.tar.gz uploads/
```

---

## 8. 로그 관리

- PM2 log → `/home/user/.pm2/logs/*.log`
- Nginx log → `/var/log/nginx/access.log`, `/var/log/nginx/error.log`

