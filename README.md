# TaskFlow API

A TypeScript + Express backend for task and project management. Supports task creation, assignment, notifications, and real-time updates.

## Setup

```bash
npm install
npx ts-node src/server.ts
```

## Endpoints

- `POST /api/tasks` — Create a task
- `GET /api/tasks` — List tasks
- `PUT /api/tasks/:id` — Update a task
- `POST /api/notifications/send` — Send notification
- `GET /api/analytics` — Task analytics

## Stack

- TypeScript
- Express.js
- PostgreSQL
- WebSocket (real-time updates)
