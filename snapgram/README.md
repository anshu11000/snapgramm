# Snapgram — Social Media Photo Sharing Platform

A full-stack MERN-style college capstone built with React + Vite, Express, MongoDB/Mongoose, JWT access/refresh tokens, bcrypt, and Context API.

## Features
- Register/login with bcrypt password hashing, short-lived access JWT and rotating refresh JWT stored in an HttpOnly cookie.
- User/admin roles with admin-only middleware and moderation routes.
- Create posts using image URLs, captions, likes, comments, and saved posts.
- Follow/unfollow users and view profile grids.
- Stories expire after 24 hours using a MongoDB TTL index.
- Close Friends lists; close-friends stories are visible only to approved followers.
- Explore page sorted by likes.
- Responsive UI, protected routes, profile editing, and admin dashboard.

## Requirements
- Node.js 18+
- MongoDB local instance or MongoDB Atlas connection string

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Set `MONGO_URI` and a long random `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` in `.env`.

Create an admin account:
```bash
npm run create-admin
```
The script reads `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `.env`. Change the example credentials before running it.

Backend runs at `http://localhost:5000`.

### 2. Frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL (usually `http://localhost:5173`).

## Demo workflow
1. Register two normal accounts in separate browser sessions.
2. Follow each other.
3. Add image-URL posts, like and comment.
4. Add a follower to Close Friends from your profile.
5. Create a Close Friends story and verify only that follower can see it.
6. Create a normal story and observe it expire after 24 hours (MongoDB TTL cleanup is asynchronous).
7. Log in with the admin account to access Admin Dashboard.

## API overview
- `/api/auth`: register, login, refresh, logout, me
- `/api/users`: search, profile, follow/unfollow, close friends, saved posts, profile update
- `/api/posts`: feed, explore, create, like, delete, save, comments
- `/api/stories`: create, feed, delete
- `/api/admin`: statistics, users, posts, moderation

## Notes
- Images are referenced by URL; this capstone does not upload image files.
- Refresh tokens are stored as HttpOnly cookies and hashed in the database.
- For production, configure HTTPS, secure cookies, rate limiting, stronger validation, and a managed MongoDB deployment.
