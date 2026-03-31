# Requirements Analysis — Fullstack CRUD App

**Document:** Requirements Analysis  
**Created:** March 31, 2026  
**Source:** [YouTube — Decode Mania](https://www.youtube.com/watch?v=-9HyHaveptU) (transcript)  
**Related Documents:**
- [architecture-design.md](architecture-design.md) — Scalable & Portable Architecture
- [task-breakdown.md](task-breakdown.md) — Implementation Task Breakdown

---

## Executive Summary

แอปพลิเคชัน **Posts CRUD** สร้างด้วย Laravel 12 + Inertia.js 2.0 + React (TSX) + shadcn/ui  
ฟีเจอร์หลัก: Authentication (React Starter Kit), CRUD operations สำหรับ Posts พร้อม Image Upload,
Server-side Search (debounced), Server-side Pagination, Form Validation พร้อม error display,
และ Flash Messages ผ่าน Sonner toast notification

เอกสารนี้วิเคราะห์ requirements จาก transcript ของวิดีโอ พร้อมเพิ่ม production-level requirements
สำหรับระบบที่ **สเกลได้** และ **รองรับการเปลี่ยน frontend framework** (Vue, Svelte, Angular)

---

## Table of Contents

1. [Functional Requirements](#1-functional-requirements)
2. [Non-Functional Requirements](#2-non-functional-requirements)
3. [Database Schema](#3-database-schema)
4. [Tech Stack](#4-tech-stack)
5. [Pages & Routes](#5-pages--routes)
6. [UI Components Inventory](#6-ui-components-inventory)

---

## 1. Functional Requirements

### FR-1: Authentication (React Starter Kit)

| Item | รายละเอียด |
|------|-----------|
| **Source** | มาพร้อม Laravel 12 React Starter Kit — ไม่ต้อง implement เอง |
| **Login** | Email + Password, redirect ไป Dashboard |
| **Register** | Name, Email, Password, Confirm Password |
| **Profile** | แก้ไข Name, Email, Delete Account |
| **Password** | เปลี่ยน Password |
| **Appearance** | Dark / Light theme toggle |
| **Middleware** | `auth` middleware group ครอบทุก route ที่ต้อง login |

> **Note:** Authentication ใช้ของ Starter Kit ตรงๆ ไม่ต้อง customize 
> แต่ต้องเข้าใจ middleware group เพราะ Posts routes อยู่ภายใน `auth` group

---

### FR-2: Posts CRUD

#### 2.1 Data Fields

| Field | Type | Constraints | หมายเหตุ |
|-------|------|-------------|---------|
| `id` | bigint (auto) | PK | — |
| `user_id` | foreignId | FK → users.id, cascade on delete | ทุก post เป็นของ user คนเดียว |
| `title` | string (255) | required, max:255 | — |
| `slug` | string | unique | auto-generate จาก title ด้วย `Str::slug()` |
| `content` | text | required | — |
| `category` | string | required | ในวิดีโอมี 2 ค่า: "Marvel", "DC" |
| `status` | boolean | default: true | true = Active, false = Inactive |
| `image` | string (nullable) | nullable | เก็บ file path (e.g., `posts/xxx.jpg`) |
| `created_at` | timestamp | auto | — |
| `updated_at` | timestamp | auto | — |

#### 2.2 Create Post

| Step | รายละเอียด |
|------|-----------|
| **Route** | `GET /posts/create` → `PostController@create` |
| **Page** | `resources/js/pages/posts/create.tsx` |
| **Form Fields** | title (input text), category (select), status (select), content (textarea, rows=6), image (file input) |
| **Form Hook** | `useForm` จาก `@inertiajs/react` พร้อม TypeScript generics |
| **Submit** | `POST /posts` → `PostController@store` |
| **Image Preview** | แสดง preview ด้วย `URL.createObjectURL()` เมื่อเลือกไฟล์ |
| **Loading State** | ปุ่ม disabled + Loader2 spinner ขณะ `processing === true` |
| **Validation** | Server-side validate ทุก field, แสดง error ด้วย `InputError` component + `aria-invalid` (red border) |
| **Success** | Redirect ไป index + flash message "Post created successfully" |

#### 2.3 Read Posts (Index)

| Step | รายละเอียด |
|------|-----------|
| **Route** | `GET /posts` → `PostController@index` |
| **Page** | `resources/js/pages/posts/index.tsx` |
| **Data** | ดึง posts ของ logged-in user ด้วย `$user->posts()->latest()` |
| **Table Columns** | #, Image (thumbnail w-14), Title, Content (substring 0-50), Category, Status (Badge), Actions |
| **Status Badge** | Active = green badge (`bg-green-500`), Inactive = red badge (`bg-red-500`) |
| **Actions** | Edit button (link ไป edit page), Delete button (destructive variant) |
| **Empty State** | (วิดีโอไม่ได้ทำ — ควรเพิ่ม empty state message) |

#### 2.4 Update Post

| Step | รายละเอียด |
|------|-----------|
| **Route** | `GET /posts/{post}/edit` → `PostController@edit` |
| **Page** | `resources/js/pages/posts/edit.tsx` |
| **Pre-fill** | ทุก field ถูก pre-fill จาก `post` data ที่ส่งมาจาก controller |
| **Image** | แสดง current image preview, ถ้าเลือกไฟล์ใหม่จะแสดง preview ไฟล์ใหม่ |
| **Submit** | `POST /posts/{id}` with `_method: 'put'` (via `router.post` + method spoofing) |
| **Image Update** | ถ้ามี image ใหม่ → store ไฟล์ใหม่, ลบไฟล์เก่าด้วย `Storage::disk('public')->delete()` |
| **Validation** | เหมือน create แต่ image เป็น `nullable` |
| **Success** | Redirect ไป index + flash message "Post updated successfully" |

#### 2.5 Delete Post

| Step | รายละเอียด |
|------|-----------|
| **Trigger** | ปุ่ม Delete ใน index page |
| **Confirmation** | `window.confirm("Are you sure want to delete this post?")` |
| **Request** | `router.delete(route('posts.destroy', id))` |
| **Backend** | ลบ image จาก storage (ถ้ามี) → ลบ post record |
| **Success** | Toast notification "Post deleted successfully" (client-side toast, ไม่ใช่ flash) |

---

### FR-3: Image Upload & Preview

| Feature | รายละเอียด |
|---------|-----------|
| **Upload** | `request()->file('image')->store('posts', 'public')` |
| **Storage** | Laravel public disk (local dev), รองรับ S3 สำหรับ production |
| **Symlink** | ต้องรัน `php artisan storage:link` เพื่อให้เข้าถึง `/storage/posts/...` |
| **Preview (Create)** | `URL.createObjectURL(file)` แสดงก่อน submit |
| **Preview (Edit)** | แสดง current image จาก `/storage/{post.image}`, ถ้าเลือกไฟล์ใหม่แสดง `createObjectURL` |
| **Cleanup** | ลบไฟล์เก่าเมื่อ update image หรือ delete post |
| **Validation** | required (create) / nullable (update), mime: image, max: 2048 KB |

---

### FR-4: Server-side Search

| Feature | รายละเอียด |
|---------|-----------|
| **Input** | Search input ด้านบนตาราง (type="search", placeholder="Search") พร้อม Search icon |
| **Debounce** | 500ms debounce ด้วย `lodash.debounce` + `useRef` |
| **Request** | `router.get(url, { search: query }, { preserveState: true, replace: true })` |
| **Backend** | `where('title', 'LIKE', "%{$search}%")->orWhere('content', 'LIKE', "%{$search}%")` |
| **Scope** | ค้นหาเฉพาะ posts ของ logged-in user (scoped by `user_id`) |
| **UX** | URL อัพเดทเป็น `?search=xxx` แต่ไม่สร้าง browser history entry (`replace: true`) |

> **Production Enhancement:** ควรใช้ Full-text index หรือ Laravel Scout แทน `LIKE` query

---

### FR-5: Server-side Pagination

| Feature | รายละเอียด |
|---------|-----------|
| **Backend** | `->paginate(5)` (วิดีโอใช้ 5 per page สำหรับ demo, ปรับเป็น 2 ตอน test) |
| **Response** | Laravel paginator ส่ง `data`, `links`, `current_page`, `from`, `to`, `total` |
| **Component** | Custom `InertiaPagination` component |
| **Display** | "Showing {from} to {to} of {total}" + Previous/Next + Page number buttons |
| **States** | Previous disabled ที่ page 1, Next disabled ที่ last page |
| **Active Page** | ใช้ `variant="default"` สำหรับ active page, `variant="outline"` สำหรับ inactive |
| **Link Rendering** | ใช้ `dangerouslySetInnerHTML` สำหรับ label (Laravel ส่ง HTML entities เช่น `&laquo;`) |

---

### FR-6: Form Validation

| Feature | รายละเอียด |
|---------|-----------|
| **Server-side** | `$request->validate([...])` ใน controller (หรือ Form Request class) |
| **Error Display** | `InputError` component แสดง message จาก `errors.{field}` |
| **Visual Feedback** | `aria-invalid={!!errors.field}` บน input/select/textarea → red border |
| **Processing State** | ปุ่ม submit `disabled={processing}` + Loader2 animate-spin |
| **Field-level** | แต่ละ field แสดง/ซ่อน error message อิสระจากกัน |

**Validation Rules:**

| Field | Create | Update |
|-------|--------|--------|
| title | required, string, max:255 | required, string, max:255 |
| content | required, string | required, string |
| category | required, string | required, string |
| status | required, string | required, string |
| image | required, image, max:2048 | nullable, image, max:2048 |

---

### FR-7: Flash Messages & Toast Notification

| Feature | รายละเอียด |
|---------|-----------|
| **Middleware** | `HandleInertiaRequests@share` เพิ่ม `flash.message` จาก session |
| **Backend** | `return to_route('posts.index')->with('message', 'Post created successfully')` |
| **Frontend** | `usePage().props.flash.message` + `useEffect` ตรวจจับ flash |
| **Toast Library** | Sonner (`shadcn/ui` sonner component) |
| **Position** | Top-right (`position="top-right"`) |
| **Style** | `richColors` prop บน `<Toaster>` |
| **Layout** | `<Toaster>` วางใน `app-layout.tsx` |
| **Delete** | ใช้ client-side `toast.success()` ตรงๆ (ไม่ผ่าน flash) |

---

### FR-8: Sidebar Navigation

| Feature | รายละเอียด |
|---------|-----------|
| **File** | `resources/js/components/app-sidebar.tsx` |
| **เพิ่ม** | Posts link ใน `mainNavItems` array |
| **Icon** | `NotebookPen` จาก `lucide-react` |
| **URL** | `/posts` |
| **Prefetch** | ไม่มี (เป็น nav link ธรรมดา) |

---

## 2. Non-Functional Requirements

### NFR-1: Scalability

| หมวด | Requirement |
|------|------------|
| **Database** | ใช้ MySQL/PostgreSQL แทน SQLite สำหรับ production |
| **Indexing** | Composite index `(user_id, created_at)`, unique index `slug`, full-text index `(title, content)` |
| **Caching** | Redis cache สำหรับ posts list, invalidate เมื่อ CUD |
| **Queue** | Image processing (resize, optimize) ผ่าน Laravel Queue |
| **Search** | Upgradeable จาก `LIKE` query → Full-text search → Laravel Scout + Meilisearch/Algolia |
| **Storage** | Configurable disk: local (dev) → S3/R2 (production) |
| **CDN** | Static assets + uploaded images ผ่าน CDN |

### NFR-2: Frontend Portability

| หมวด | Requirement |
|------|------------|
| **Architecture** | Hybrid API — Inertia Protocol + REST API จาก shared Service Layer |
| **Service Layer** | Business logic อยู่ใน `PostService` ไม่ใช่ใน Controller |
| **REST API** | `/api/v1/posts` สำหรับ Angular, Mobile, 3rd-party |
| **API Auth** | Laravel Sanctum (token-based) สำหรับ REST API |
| **Contract** | TypeScript interfaces + OpenAPI spec เป็น shared contract |
| **Framework Support** | React (Inertia), Vue (Inertia), Svelte (Inertia), Angular (REST API) |

### NFR-3: Security

| หมวด | Requirement |
|------|------------|
| **Authorization** | `PostPolicy` — user สามารถ edit/delete เฉพาะ post ของตัวเอง |
| **CSRF** | Inertia จัดการ CSRF token อัตโนมัติ, REST API ใช้ Sanctum token |
| **MIME Validation** | Whitelist: jpeg, png, gif, webp |
| **File Size** | Max 2MB (2048 KB) |
| **Mass Assignment** | ใช้ `$guarded = []` ในวิดีโอ — production ควรใช้ `$fillable` อย่างชัดเจน |
| **XSS** | Content sanitization, React auto-escapes by default |
| **Rate Limiting** | API rate limiting ด้วย Laravel throttle middleware |
| **Slug Collision** | ตรวจ unique แล้ว append `-1`, `-2` ถ้าซ้ำ |

### NFR-4: Performance

| หมวด | Requirement |
|------|------------|
| **Debounce** | Search input debounce 500ms ลด request |
| **Prefetch** | `prefetch` prop บน Create Post link (preload page on hover) |
| **Eager Loading** | `$user->posts()` ไม่ต้อง eager load เพราะ query จาก relationship ตรง |
| **Pagination** | Server-side pagination ลดข้อมูลที่ส่งไป frontend |
| **Image** | Resize/optimize ผ่าน queue ก่อน serve |

---

## 3. Database Schema

### 3.1 Posts Table

```sql
CREATE TABLE posts (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT UNSIGNED NOT NULL,
    title       VARCHAR(255) NOT NULL,
    slug        VARCHAR(255) NOT NULL UNIQUE,
    content     TEXT NOT NULL,
    category    VARCHAR(255) NOT NULL,
    status      BOOLEAN NOT NULL DEFAULT TRUE,
    image       VARCHAR(255) NULL,
    created_at  TIMESTAMP NULL,
    updated_at  TIMESTAMP NULL,

    CONSTRAINT fk_posts_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### 3.2 Indexes (Production)

```sql
-- Performance: list posts by user sorted by latest
CREATE INDEX idx_posts_user_created ON posts (user_id, created_at DESC);

-- Search: full-text index for LIKE query upgrade
ALTER TABLE posts ADD FULLTEXT INDEX ft_posts_search (title, content);

-- Unique slug enforcement (already from migration)
-- slug column has UNIQUE constraint
```

### 3.3 Eloquent Relationships

```
User (1) ──hasMany──▸ Post (*)
Post (*) ──belongsTo──▸ User (1)
```

---

## 4. Tech Stack

### 4.1 วิดีโอ vs. Production

| Layer | วิดีโอ (Demo) | Production (Recommended) |
|-------|--------------|-------------------------|
| **Backend** | Laravel 12 | Laravel 12 |
| **Frontend Adapter** | Inertia.js 2.0 | Inertia.js 2.0 + REST API |
| **Frontend** | React (TSX) | React (TSX) — swappable |
| **UI Library** | shadcn/ui | shadcn/ui |
| **CSS** | Tailwind CSS | Tailwind CSS |
| **Database** | SQLite | MySQL 8+ / PostgreSQL 16+ |
| **Cache** | — | Redis |
| **Queue** | — | Redis / Database queue |
| **Storage** | Local (public disk) | S3 / Cloudflare R2 |
| **Search** | LIKE query | Full-text → Scout + Meilisearch |
| **Auth** | Laravel built-in | Laravel + Sanctum (API) |
| **Testing** | Manual | PHPUnit + Vitest + Playwright |

### 4.2 NPM Packages

| Package | Purpose |
|---------|---------|
| `@inertiajs/react` | Inertia.js React adapter |
| `lucide-react` | Icon library |
| `sonner` | Toast notification |
| `lodash` | Debounce utility (หรือ `lodash.debounce`) |
| shadcn/ui components | UI component library (installed via CLI) |

### 4.3 Composer Packages (เพิ่มเติมจาก Starter Kit)

| Package | Purpose |
|---------|---------|
| `laravel/sanctum` | API auth (มากับ Laravel แล้ว) |
| `intervention/image` | Image resize/optimize (optional) |
| `laravel/scout` | Full-text search abstraction (optional) |

---

## 5. Pages & Routes

### 5.1 Web Routes (Inertia)

| Method | URI | Controller Method | Page Component | หมายเหตุ |
|--------|-----|-------------------|---------------|---------|
| GET | `/posts` | `index` | `posts/index.tsx` | List + search + pagination |
| GET | `/posts/create` | `create` | `posts/create.tsx` | Create form |
| POST | `/posts` | `store` | — (redirect) | Store new post |
| GET | `/posts/{post}/edit` | `edit` | `posts/edit.tsx` | Edit form with pre-fill |
| PUT | `/posts/{post}` | `update` | — (redirect) | Update post |
| DELETE | `/posts/{post}` | `destroy` | — (redirect/stay) | Delete post |

> ทั้งหมดอยู่ภายใน `Route::resource('posts', PostController::class)` + `auth` middleware

### 5.2 API Routes (เพิ่มเติมสำหรับ portability)

| Method | URI | Controller | Auth |
|--------|-----|-----------|------|
| GET | `/api/v1/posts` | `Api\V1\PostController@index` | Sanctum |
| POST | `/api/v1/posts` | `Api\V1\PostController@store` | Sanctum |
| GET | `/api/v1/posts/{post}` | `Api\V1\PostController@show` | Sanctum |
| PUT | `/api/v1/posts/{post}` | `Api\V1\PostController@update` | Sanctum |
| DELETE | `/api/v1/posts/{post}` | `Api\V1\PostController@destroy` | Sanctum |

---

## 6. UI Components Inventory

### 6.1 shadcn/ui Components (ต้อง install ด้วย CLI)

| Component | ใช้ที่ | Install Command |
|-----------|-------|----------------|
| `Button` | ทุก page | มากับ starter kit |
| `Input` | search, title, image | มากับ starter kit |
| `Label` | form labels | มากับ starter kit |
| `Card` + `CardContent` | wrapping table & form | มากับ starter kit |
| `Table` + `TableHeader` + `TableBody` + `TableRow` + `TableHead` + `TableCell` | index page | `npx shadcn@latest add table` |
| `Select` + `SelectTrigger` + `SelectContent` + `SelectItem` + `SelectValue` | category, status | มากับ starter kit |
| `Textarea` | content field | `npx shadcn@latest add textarea` |
| `Badge` | status display | มากับ starter kit |
| `Sonner` (`Toaster`) | toast notifications | `npx shadcn@latest add sonner` |

### 6.2 Lucide Icons

| Icon | ใช้ที่ |
|------|-------|
| `NotebookPen` | Sidebar nav item |
| `Search` | Search input prefix |
| `Loader2` | Submit button loading state |

### 6.3 Custom Components

| Component | File | Purpose |
|-----------|------|---------|
| `InputError` | มากับ starter kit | แสดง validation error message |
| `InertiaPagination` | `components/inertia-pagination.tsx` | Pagination controls (สร้างเอง) |

---

## Appendix: Transcript Feature Mapping

จับคู่ features จาก transcript กับ requirements ในเอกสาร:

| Timestamp | Feature | Mapped To |
|-----------|---------|-----------|
| 00:00 - 00:35 | Auth (Login/Register) from Starter Kit | FR-1 |
| 00:35 - 01:20 | Posts index, search, pagination demo | FR-2.3, FR-4, FR-5 |
| 01:20 - 02:13 | Create post form & validation | FR-2.2, FR-6 |
| 02:13 - 03:03 | Image preview, create success notification | FR-3, FR-7 |
| 03:03 - 03:45 | Edit post, update image, delete post | FR-2.4, FR-2.5 |
| 03:45 - 04:25 | Search & pagination functionality | FR-4, FR-5 |
| 04:25 - 08:16 | Laravel setup, model/controller/migration | Setup (task-breakdown) |
| 08:16 - 11:06 | Migration schema definition | FR-2.1, Section 3 |
| 11:06 - 13:39 | Model relationships, sidebar, routes | FR-8, Section 5 |
| 13:39 - 20:13 | Index page UI (search, button, table) | FR-2.3, FR-4 |
| 20:13 - 36:47 | Create page form design | FR-2.2 |
| 36:47 - 50:16 | useForm, onChange, validation display | FR-6 |
| 50:16 - 55:07 | Store logic, slug, image upload | FR-2.2, FR-3 |
| 55:07 - 01:02:46 | Flash messages, Sonner setup | FR-7 |
| 01:02:46 - 01:10:06 | Index page data binding, storage:link | FR-2.3 |
| 01:10:06 - 01:16:00 | Action buttons, status badge | FR-2.3 |
| 01:16:00 - 01:25:35 | Search + pagination backend | FR-4, FR-5 |
| 01:25:35 - 01:38:47 | Pagination component design | FR-5 |
| 01:38:47 - 01:52:18 | Edit page, update logic | FR-2.4 |
| 01:52:18 - 01:55:15 | Delete logic with confirmation | FR-2.5 |
