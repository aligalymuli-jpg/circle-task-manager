# Circle Creative Buro - Task Manager (Test Task)

## Стек технологий
* **Backend:** NestJS, Prisma, PostgreSQL (Docker)
* **Frontend:** React, Vite, Axios
* **Real-time:** Socket.io

## Инструкция по запуску

### 1. Подготовка Backend-части и Базы Данных
Перейдите в папку backend и выполните следующие шаги:
```bash
cd backend
cp .env.example .env
docker-compose up -d
npm install
npx prisma generate
npx prisma db push
npm run start:dev