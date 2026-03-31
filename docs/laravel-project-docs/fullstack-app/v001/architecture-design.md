```markdown
# Fullstack CRUD App — Scalable & Portable Architecture Design

**Document Version:** 1.0  
**Last Updated:** March 31, 2026  
**Related Documents:**
- fullstack-crud-app.md — Requirements & System Design
- task-breakdown.md — Task Breakdown (16 phases)

**Purpose:** ออกแบบ architecture ที่ **สเกลได้** และ **รองรับการเปลี่ยน frontend framework** ได้อย่างมีระบบ  
**Total Sections:** 11

---

## สารบัญ

| Section | หัวข้อ | เนื้อหา |
|---------|--------|---------|
| 1 | Architecture Overview | High-level layer diagram |
| 2 | Layer Separation | 4-layer architecture + responsibility ของแต่ละ layer |
| 3 | Hybrid API Design | Inertia + REST จาก shared service layer |
| 4 | Frontend Framework Portability | Concrete migration guides (Vue, Svelte, Angular) |
| 5 | Data Flow Contracts | Shared TypeScript/JSON schemas |
| 6 | Storage Architecture | Local → S3, CDN, image processing pipeline |
| 7 | Caching Architecture | Redis tags, invalidation strategy |
| 8 | Queue & Background Jobs | Image processing, notification jobs |
| 9 | Database Scaling | Indexing, read replicas, full-text search |
| 10 | Deployment Architecture | Single-server → multi-server diagram |
| 11 | CI/CD Pipeline | GitHub Actions workflow |

---

## Section 1: Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐    │
│  │  Browser  │  │  Mobile  │  │  3rd     │  │  Other SPA       │    │
│  │  (React/  │  │  App     │  │  Party   │  │  (Angular/Vue/   │    │
│  │   Vue/    │  │          │  │  API     │  │   Svelte/Next)   │    │
│  │  Svelte)  │  │          │  │  Client  │  │                  │    │
│  └─────┬─────┘  └────┬─────┘  └────┬─────┘  └───────┬──────────┘    │
│        │              │             │                │               │
│        │ Inertia      │ REST API    │ REST API       │ REST API      │
│        │ Protocol     │ (Sanctum)   │ (Sanctum)      │ (Sanctum)     │
└────────┼──────────────┼─────────────┼────────────────┼───────────────┘
         │              │             │                │
┌────────┼──────────────┼─────────────┼────────────────┼───────────────┐
│        ▼              ▼             ▼                ▼               │
│  ┌──────────────────────────────────────────────────────────────┐    │
│  │                    PRESENTATION LAYER                         │    │
│  │  ┌─────────────────────┐  ┌──────────────────────────────┐  │    │
│  │  │  PostController      │  │  Api\V1\PostController       │  │    │
│  │  │  (Inertia responses) │  │  (JSON responses)            │  │    │
│  │  └──────────┬──────────┘  └──────────────┬───────────────┘  │    │
│  └─────────────┼────────────────────────────┼──────────────────┘    │
│                │                            │                       │
│  ┌─────────────┼────────────────────────────┼──────────────────┐    │
│  │             ▼                            ▼                  │    │
│  │                    APPLICATION LAYER                         │    │
│  │  ┌──────────────────────────────────────────────────────┐   │    │
│  │  │  PostService                                          │   │    │
│  │  │  (list, create, update, delete, generateUniqueSlug)   │   │    │
│  │  └──────────────────────────┬───────────────────────────┘   │    │
│  │  ┌──────────────────────────┼───────────────────────────┐   │    │
│  │  │  StorePostRequest  │  UpdatePostRequest  │  PostPolicy│   │    │
│  │  └──────────────────────────┬───────────────────────────┘   │    │
│  └─────────────────────────────┼───────────────────────────────┘    │
│                                │                                    │
│  ┌─────────────────────────────┼───────────────────────────────┐    │
│  │                             ▼                               │    │
│  │                    DOMAIN LAYER                              │    │
│  │  ┌───────────┐  ┌───────────────┐  ┌────────────────────┐  │    │
│  │  │ Post Model │  │ User Model    │  │ Events / Listeners │  │    │
│  │  │ (Eloquent) │  │ (Eloquent)    │  │ (PostCreated, etc) │  │    │
│  │  └──────┬─────┘  └───────┬───────┘  └────────────────────┘  │    │
│  └─────────┼────────────────┼──────────────────────────────────┘    │
│            │                │                                       │
│  ┌─────────┼────────────────┼──────────────────────────────────┐    │
│  │         ▼                ▼                                  │    │
│  │                  INFRASTRUCTURE LAYER                        │    │
│  │  ┌──────────┐  ┌───────────┐  ┌───────┐  ┌──────────────┐  │    │
│  │  │ MySQL/PG │  │ Redis     │  │ S3/   │  │ Queue Worker │  │    │
│  │  │ Database │  │ Cache/    │  │ Local │  │ (Redis)      │  │    │
│  │  │          │  │ Session   │  │ Disk  │  │              │  │    │
│  │  └──────────┘  └───────────┘  └───────┘  └──────────────┘  │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                         LARAVEL 12 BACKEND                          │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Section 2: Layer Separation

### 2.1 4-Layer Architecture

| Layer | Directory | Responsibility | ตัวอย่าง |
|-------|-----------|---------------|---------|
| **Presentation** | `app/Http/Controllers/` | รับ HTTP request, ส่ง response (Inertia หรือ JSON) | `PostController`, `Api\V1\PostController` |
| **Application** | `app/Services/`, `app/Http/Requests/`, `app/Policies/` | Business logic, validation rules, authorization | `PostService`, `StorePostRequest`, `PostPolicy` |
| **Domain** | `app/Models/`, `app/Events/` | Data models, relationships, domain events | `Post`, `User`, `PostCreated` |
| **Infrastructure** | `config/`, `database/`, `storage/` | Database, cache, file storage, queue | MySQL, Redis, S3 |

### 2.2 Dependency Rule

```
Presentation → Application → Domain → Infrastructure
     ↓              ↓           ↓
   (ใช้)          (ใช้)       (ใช้)
```

- Presentation **ไม่** access Domain/Infrastructure โดยตรง (ผ่าน Application เท่านั้น)
- Application logic อยู่ใน Service (ไม่อยู่ใน Controller)
- Controller เป็น **thin wrapper** — แค่ parse request → เรียก service → ส่ง response

---

## Section 3: Hybrid API Design

### 3.1 Dual-Channel Architecture

```
                    ┌──────────────────────────────┐
                    │        Shared Backend          │
                    │                                │
Browser ─ Inertia ─>│  routes/web.php                │
                    │    ↓                           │
                    │  PostController (Inertia)      │──┐
                    │    → Inertia::render()          │  │
                    │                                │  │
Mobile ── REST ────>│  routes/api.php                │  ├──→ PostService
                    │    ↓                           │  │      ↓
SPA ───── REST ────>│  Api\V1\PostController (JSON)  │──┘    Post Model
                    │    → PostResource              │         ↓
                    │                                │       Database
                    └──────────────────────────────┘
```

### 3.2 สิ่งที่ Share สิ่งที่ต่าง

| Component | Shared? | หมายเหตุ |
|-----------|---------|---------|
| `PostService` | ✅ Shared | Business logic เดียวกัน |
| `StorePostRequest` | ✅ Shared | Validation rules เดียวกัน |
| `UpdatePostRequest` | ✅ Shared | Validation + authorize เดียวกัน |
| `PostPolicy` | ✅ Shared | Authorization rules เดียวกัน |
| `Post` Model | ✅ Shared | Eloquent model เดียวกัน |
| Controller | ❌ แยก | Inertia returns `Inertia::render()`, API returns `PostResource` |
| Response format | ❌ แยก | Inertia = HTML page props, API = JSON |
| Auth mechanism | ❌ แยก | Web = session (cookie), API = Sanctum token |
| Middleware | ❌ แยก | Web = `auth` + CSRF, API = `auth:sanctum` + throttle |

### 3.3 Sequence Diagram — Create Post (Inertia vs REST)

**Inertia Flow:**

```
Browser → POST /posts (with CSRF token, multipart form)
         → web middleware → StorePostRequest (validate)
         → PostController@store → PostService::create()
         → redirect to /posts with flash message
         → Browser renders index.tsx (Inertia SPA navigation)
```

**REST Flow:**

```
Mobile → POST /api/v1/posts (with Bearer token, multipart form)
        → api middleware → StorePostRequest (validate)
        → Api\V1\PostController@store → PostService::create()
        → return PostResource (JSON 201 Created)
```

---

## Section 4: Frontend Framework Portability

### 4.1 Migration Strategy Overview

```
┌──────────────────────────────────────────────────────────┐
│                     BACKEND (ไม่เปลี่ยน)                   │
│  PostService, PostPolicy, Routes, Models, Migrations     │
└──────────────────────────┬───────────────────────────────┘
                           │
           ┌───────────────┼───────────────┐
           │ Inertia       │ REST API      │
           │ Adapter       │               │
    ┌──────┴──────┐   ┌───┴───────┐   ┌───┴──────────┐
    │ Vue 3       │   │ Angular   │   │ Next.js      │
    │ (adapter)   │   │ (REST)    │   │ (REST)       │
    │ shadcn-vue  │   │ Material  │   │ shadcn/ui    │
    └─────────────┘   └───────────┘   └──────────────┘
```

### 4.2 Migration Guide: React → Vue 3

| Step | Action | รายละเอียด |
|------|--------|-----------|
| 1 | **Install Vue starter kit** | `laravel new app --vue` หรือ install `@inertiajs/vue3` manually |
| 2 | **Copy backend** | ไม่ต้องแก้: routes, controllers, services, models, policies, migrations |
| 3 | **Convert pages** | แปลง `.tsx` → `.vue` ตามตาราง mapping ด้านล่าง |
| 4 | **Replace UI library** | `shadcn/ui` → `shadcn-vue` หรือ `Radix Vue` |
| 5 | **Replace hooks** | React hooks → Vue composables |
| 6 | **Test** | ทดสอบทุก CRUD operation, search, pagination |

**File-by-file mapping:**

| React (current) | Vue 3 (target) | Changes |
|-----------------|----------------|---------|
| `pages/posts/index.tsx` | `pages/posts/index.vue` | JSX → `<template>`, `useState` → `ref()`, `useForm` → Inertia `useForm` (Vue) |
| `pages/posts/create.tsx` | `pages/posts/create.vue` | Same pattern |
| `pages/posts/edit.tsx` | `pages/posts/edit.vue` | Same pattern |
| `components/inertia-pagination.tsx` | `components/inertia-pagination.vue` | JSX → `<template>` |
| `components/error-boundary.tsx` | `components/error-boundary.vue` | Class component → `onErrorCaptured()` lifecycle |
| `layouts/app-layout.tsx` | `layouts/app-layout.vue` | JSX → `<template>` + `<slot>` |

**Hook mapping:**

| React | Vue 3 | Import |
|-------|-------|--------|
| `useForm()` | `useForm()` | `@inertiajs/vue3` |
| `usePage()` | `usePage()` | `@inertiajs/vue3` |
| `router.get()` | `router.get()` | `@inertiajs/vue3` (เหมือนกัน) |
| `useState()` | `ref()` / `reactive()` | `vue` |
| `useEffect()` | `watch()` / `onMounted()` | `vue` |
| `useRef()` | `ref()` | `vue` |

### 4.3 Migration Guide: React → Svelte

| Step | Action | รายละเอียด |
|------|--------|-----------|
| 1 | **Install adapter** | `npm i @inertiajs/svelte`, ปรับ `app.js` entrypoint |
| 2 | **Backend** | ไม่ต้องแก้ |
| 3 | **Convert pages** | `.tsx` → `.svelte` |
| 4 | **Replace UI** | shadcn-svelte / Melt UI |
| 5 | **Replace state** | React state → Svelte stores / `$state` rune (Svelte 5) |

**Hook mapping:**

| React | Svelte | หมายเหตุ |
|-------|--------|---------|
| `useForm()` | `useForm()` | `@inertiajs/svelte` (API เหมือนกัน) |
| `usePage()` | `$page` store | Svelte store syntax |
| `useState()` | `let x = $state(...)` | Svelte 5 runes |
| `useEffect()` | `$effect()` | Svelte 5 runes |
| `useRef()` | `let ref = $state(...)` | — |

### 4.4 Migration Guide: React → Angular (REST API Mode)

| Step | Action | รายละเอียด |
|------|--------|-----------|
| 1 | **Create Angular app** | `ng new crud-frontend` (standalone app) |
| 2 | **Setup Sanctum auth** | `php artisan install:api` ใน Laravel, Angular ใช้ `HttpInterceptor` ส่ง Bearer token |
| 3 | **Create services** | `PostService` (Angular) เรียก REST API (`/api/v1/posts`) ผ่าน `HttpClient` |
| 4 | **Create components** | `PostListComponent`, `PostFormComponent`, `PostEditComponent` |
| 5 | **UI library** | Angular Material / PrimeNG / Spartan UI |
| 6 | **Routing** | Angular Router (`/posts`, `/posts/create`, `/posts/:id/edit`) |
| 7 | **State management** | NgRx signals / RxJS / Angular signals |

> **สำคัญ:** Angular ไม่ใช้ Inertia — ใช้ REST API อย่างเดียว ดังนั้นต้องมี Section 6 (REST API) implement ก่อน

### 4.5 Change Matrix — สิ่งที่ต้องเปลี่ยน vs ไม่เปลี่ยน

| Component | React→Vue | React→Svelte | React→Angular |
|-----------|-----------|-------------|---------------|
| `routes/web.php` | ❌ ไม่แก้ | ❌ ไม่แก้ | ❌ ไม่แก้ (ใช้ API routes) |
| `routes/api.php` | ❌ ไม่แก้ | ❌ ไม่แก้ | ✅ ต้องมี (ถ้ายังไม่มี) |
| `PostController` (Inertia) | ❌ ไม่แก้ | ❌ ไม่แก้ | ❌ ไม่ใช้ (ใช้ API controller) |
| `Api\V1\PostController` | ❌ ไม่แก้ | ❌ ไม่แก้ | ❌ ไม่แก้ |
| `PostService` | ❌ ไม่แก้ | ❌ ไม่แก้ | ❌ ไม่แก้ |
| `PostPolicy` | ❌ ไม่แก้ | ❌ ไม่แก้ | ❌ ไม่แก้ |
| `Post` Model | ❌ ไม่แก้ | ❌ ไม่แก้ | ❌ ไม่แก้ |
| Migrations | ❌ ไม่แก้ | ❌ ไม่แก้ | ❌ ไม่แก้ |
| `resources/js/pages/` | ✅ เขียนใหม่ (.vue) | ✅ เขียนใหม่ (.svelte) | ✅ เขียนใหม่ (Angular components) |
| `resources/js/components/` | ✅ เขียนใหม่ (.vue) | ✅ เขียนใหม่ (.svelte) | ✅ เขียนใหม่ |
| Inertia adapter | ✅ เปลี่ยน package | ✅ เปลี่ยน package | ❌ ไม่ใช้ |
| UI library | ✅ shadcn-vue | ✅ shadcn-svelte | ✅ Angular Material |
| Auth mechanism | ❌ Session (เหมือนเดิม) | ❌ Session (เหมือนเดิม) | ✅ Sanctum token |
| **Backend files ที่แก้** | **0 ไฟล์** | **0 ไฟล์** | **0 ไฟล์** (ถ้า API มีแล้ว) |

---

## Section 5: Data Flow Contracts

### 5.1 Shared Data Shapes

ทุก frontend framework ต้อง handle data shapes เดียวกัน:

**Inertia Props (Web):**

```typescript
// props ที่ส่งผ่าน Inertia::render()
interface IndexPageProps {
    posts: {
        data: PostType[];
        links: LinksType[];
        from: number;
        to: number;
        total: number;
    };
}

interface EditPageProps {
    postData: PostType;
}
```

**API Response (REST):**

```typescript
// JSON response จาก PostResource
interface ApiResponse<T> {
    data: T;
}

interface ApiPaginatedResponse<T> {
    data: T[];
    links: { first: string; last: string; prev: string | null; next: string | null };
    meta: { current_page: number; per_page: number; total: number; last_page: number };
}
```

### 5.2 Form Submission Contract

| Field | Type | Validation | ส่งเป็น |
|-------|------|------------|---------|
| `title` | `string` | required, max:255 | text |
| `category` | `string` | required | text |
| `status` | `string` | required | text ("active"/"inactive") |
| `content` | `string` | required | text |
| `image` | `File \| null` | image, mimes:jpg,jpeg,png,webp, max:2048 | multipart file |

> ทุก frontend ส่ง form data ด้วย `multipart/form-data` encoding (เพราะมี file upload)

---

## Section 6: Storage Architecture

### 6.1 Local Development

```
storage/app/public/posts/
  ├── abc123.jpg
  ├── def456.png
  └── ...

public/storage → symlink → storage/app/public  (php artisan storage:link)

Browser: GET /storage/posts/abc123.jpg
```

### 6.2 Production (S3 + CDN)

```
Upload Flow:
  PostService::create() → $image->store('posts', 's3')
                        → S3: bucket/posts/abc123.jpg

Read Flow:
  PostResource → asset("storage/posts/abc123.jpg")
              → CDN: https://cdn.example.com/posts/abc123.jpg
```

**Config:**

```env
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=xxx
AWS_SECRET_ACCESS_KEY=xxx
AWS_DEFAULT_REGION=ap-southeast-1
AWS_BUCKET=crud-app-uploads
AWS_URL=https://cdn.example.com    # CDN URL prefix
```

### 6.3 Image Processing Pipeline (Queue-based)

```
User uploads image
       │
       ▼
PostService::create()
  ├─ store original to disk
  ├─ create Post record
  └─ dispatch ProcessPostImage job
       │
       ▼ (async, queue worker)
ProcessPostImage::handle()
  ├─ resize to max 1200x1200
  ├─ create thumbnail 300x300
  ├─ convert to WebP
  └─ update Post.image with processed path
```

---

## Section 7: Caching Architecture

### 7.1 Cache Strategy

```
┌─────────────────────────────────────────────┐
│                Redis Cache                    │
│                                               │
│  Tag: "user:{id}:posts"                      │
│  ├─ user:1:posts:page:1  → paginated result  │
│  ├─ user:1:posts:page:2  → paginated result  │
│  └─ ...                                      │
│                                               │
│  TTL: 300 seconds (5 minutes)                │
│                                               │
│  Invalidation:                               │
│  ├─ PostService::create()  → flush tag       │
│  ├─ PostService::update()  → flush tag       │
│  └─ PostService::delete()  → flush tag       │
│                                               │
│  Skip cache: when search query is present    │
└─────────────────────────────────────────────┘
```

### 7.2 Implementation

```php
// ใน PostService
public function list(User $user, ?string $search = null, int $perPage = 5)
{
    if ($search) {
        return $this->queryPosts($user, $search)->paginate($perPage);
    }

    $cacheKey = "user:{$user->id}:posts:page:" . request('page', 1);

    return Cache::tags(["user:{$user->id}:posts"])->remember(
        $cacheKey, 300,
        fn () => $user->posts()->latest()->paginate($perPage)
    );
}

private function invalidateCache(int $userId): void
{
    Cache::tags(["user:{$userId}:posts"])->flush();
}
```

---

## Section 8: Queue & Background Jobs

### 8.1 ProcessPostImage Job

```php
// app/Jobs/ProcessPostImage.php
class ProcessPostImage implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 60; // retry after 60 seconds

    public function __construct(
        private Post $post,
        private string $originalPath,
    ) {}

    public function handle(): void
    {
        // 1. Resize original (max 1200x1200)
        // 2. Create thumbnail (300x300) → posts/thumb/xxx.jpg
        // 3. Convert to WebP → posts/webp/xxx.webp
        // 4. Update post with processed paths

        // ใช้ Intervention Image หรือ spatie/image
    }

    public function failed(\Throwable $exception): void
    {
        Log::error("ProcessPostImage failed for post {$this->post->id}", [
            'error' => $exception->getMessage(),
        ]);
    }
}
```

### 8.2 Queue Configuration

```env
QUEUE_CONNECTION=redis
```

```bash
# Development
php artisan queue:work

# Production (supervisor config)
[program:queue-worker]
command=php /var/www/artisan queue:work redis --sleep=3 --tries=3 --max-time=3600
numprocs=2
autostart=true
autorestart=true
```

---

## Section 9: Database Scaling

### 9.1 Indexing Strategy

| Index | Columns | Type | Purpose |
|-------|---------|------|---------|
| Primary | `id` | B-tree (auto) | PK lookup |
| Foreign key | `user_id` | B-tree (auto) | JOIN performance |
| Composite | `user_id, created_at` | B-tree | User's latest posts (main query) |
| Unique | `slug` | B-tree | URL routing |
| Full-text | `title, content` | FULLTEXT (MySQL) / GIN (PG) | Search |

### 9.2 Search Upgrade Path

| Phase | Technology | Capacity | Query |
|-------|-----------|----------|-------|
| **1 (current)** | `LIKE %query%` | ~10K rows | `WHERE title LIKE '%xyz%'` |
| **2** | MySQL FULLTEXT | ~100K rows | `WHERE MATCH(title,content) AGAINST('xyz')` |
| **3** | Laravel Scout + Meilisearch | 1M+ rows | `Post::search('xyz')->paginate()` |

### 9.3 Read Replicas (MySQL)

```php
// config/database.php
'mysql' => [
    'read' => [
        'host' => [env('DB_READ_HOST_1'), env('DB_READ_HOST_2')],
    ],
    'write' => [
        'host' => [env('DB_HOST')],
    ],
    // ... shared config
],
```

---

## Section 10: Deployment Architecture

### 10.1 Single Server (เริ่มต้น)

```
┌────────────────────────────────────────┐
│           Single Server (VPS)           │
│                                         │
│  ┌──────────┐  ┌──────────┐            │
│  │  Nginx   │→ │  PHP-FPM │            │
│  │  (reverse│  │  (Laravel)│            │
│  │   proxy) │  │           │            │
│  └──────────┘  └──────────┘            │
│                                         │
│  ┌──────────┐  ┌──────────┐            │
│  │  MySQL   │  │  Redis   │            │
│  └──────────┘  └──────────┘            │
│                                         │
│  ┌──────────────────────────────┐      │
│  │  Queue Worker (supervisor)    │      │
│  └──────────────────────────────┘      │
│                                         │
│  storage/app/public/posts/ (local disk) │
└────────────────────────────────────────┘
```

### 10.2 Multi-Server (Scale-out)

```
                          ┌─────────────┐
        Internet ────────▶│ Load Balancer│
                          │ (Nginx/ALB)  │
                          └──────┬───────┘
                 ┌───────────────┼───────────────┐
                 ▼               ▼               ▼
          ┌────────────┐ ┌────────────┐ ┌────────────┐
          │ App Server 1│ │ App Server 2│ │ App Server 3│
          │  PHP-FPM    │ │  PHP-FPM    │ │  PHP-FPM    │
          │  (stateless)│ │  (stateless)│ │  (stateless)│
          └──────┬──────┘ └──────┬──────┘ └──────┬──────┘
                 │               │               │
        ┌────────┴───────────────┴───────────────┴───────┐
        │                    Redis Cluster                 │
        │  ├── Sessions  (shared, no sticky sessions)     │
        │  ├── Cache     (tag-based flush)                │
        │  └── Queue     (job dispatch + consume)         │
        └────────┬───────────────────────────────────────┘
                 │
        ┌────────┴────────┐     ┌───────────────┐
        │  MySQL Primary   │───▶│ MySQL Replica  │
        │  (write)         │    │ (read queries) │
        └─────────────────┘     └───────────────┘

        ┌─────────────────┐     ┌───────────────┐
        │  S3 Bucket       │───▶│ CloudFront CDN │
        │  (image storage) │    │ (image serving)│
        └─────────────────┘     └───────────────┘

        ┌─────────────────────────────────────────┐
        │  Queue Workers (separate servers/pods)   │
        │  ├── Worker 1 (ProcessPostImage)         │
        │  └── Worker 2 (ProcessPostImage)         │
        └─────────────────────────────────────────┘
```

**Key requirements:**
- App servers ต้อง **stateless** → session/cache/queue ผ่าน Redis
- Images ต้องอยู่ใน **shared storage** (S3) → ไม่เก็บใน local disk
- Queue workers **แยก process** → ไม่กิน memory ของ web requests

---

## Section 11: CI/CD Pipeline

### 11.1 GitHub Actions Workflow

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: PHP Lint (Pint)
        run: |
          composer install --no-interaction
          ./vendor/bin/pint --test
      - name: JS Lint (ESLint)
        run: |
          npm ci
          npx eslint resources/js/

  static-analysis:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: composer install --no-interaction
      - name: Larastan
        run: ./vendor/bin/phpstan analyse --level=5

  test-php:
    runs-on: ubuntu-latest
    services:
      mysql:
        image: mysql:8
        env:
          MYSQL_DATABASE: testing
          MYSQL_ROOT_PASSWORD: password
        ports: ['3306:3306']
    steps:
      - uses: actions/checkout@v4
      - run: composer install --no-interaction
      - name: PHPUnit
        run: php artisan test --coverage --min=70
        env:
          DB_CONNECTION: mysql
          DB_HOST: 127.0.0.1
          DB_DATABASE: testing
          DB_USERNAME: root
          DB_PASSWORD: password

  test-js:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - name: Vitest
        run: npx vitest run --coverage

  build:
    needs: [lint, static-analysis, test-php, test-js]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build
      - name: Upload build artifacts
        uses: actions/upload-artifact@v4
        with:
          name: build
          path: public/build/

  deploy:
    needs: [build]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to production
        run: echo "Deploy via Forge/Envoyer/SSH"
        # ใส่ deployment script ตามจริง
```

### 11.2 Pipeline Flow

```
Push/PR → Lint (Pint + ESLint)
        → Static Analysis (Larastan level 5)
        → Test PHP (PHPUnit, coverage ≥70%)
        → Test JS (Vitest)
        → Build (npm run build)
        → Deploy (main branch only)
```

---

*— End of Document —*
```

---