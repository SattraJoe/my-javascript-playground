```markdown
# Fullstack CRUD App — Requirements & System Design (v2.0 — Scalable Edition)

**Document Version:** 2.0  
**Last Updated:** March 31, 2026  
**Previous Version:** [v000/fullstack-crud-app.md](../v000/fullstack-crud-app.md)  
**Related Documents:**
- [architecture-design.md](architecture-design.md) — Scalable & Portable Architecture
- [task-breakdown.md](task-breakdown.md) — Enhanced Task Breakdown (16 phases)

**Source:** [YouTube — Decode Mania](https://www.youtube.com/watch?v=-9HyHaveptU)  
**Purpose:** วิเคราะห์ Requirements + ออกแบบระบบที่ **สเกลได้** และ **รองรับการเปลี่ยน frontend framework** (Vue, Svelte, Angular)  
**Tech Stack:** Laravel 12 + Inertia.js 2.0 + React (TSX) + shadcn/ui + MySQL/PostgreSQL  
**Architecture:** Hybrid API — Inertia Protocol + REST API จาก shared Service Layer  
**Total Sections:** 15

---

## What's New in v2.0

| หมวด | v1.0 (v000) | v2.0 (v001) |
|------|------------|------------|
| **Architecture** | Inertia-only, logic ใน controller | Hybrid (Inertia + REST API), Service Layer extraction |
| **Database** | SQLite | MySQL/PostgreSQL (production-ready), indexing strategy |
| **Security** | ไม่มี authorization | PostPolicy, rate limiting, MIME whitelist, slug collision |
| **Error Handling** | ไม่มี | Controller try-catch, Inertia error pages, Error Boundary |
| **Testing** | Manual test cases เท่านั้น | PHPUnit feature tests + Vitest + Playwright E2E |
| **Scalability** | ไม่มี | Caching, queue, CDN, full-text search |
| **DevOps** | ไม่มี | CI/CD pipeline, deployment checklist |
| **Portability** | ตาราง comparison เท่านั้น | Concrete migration guides per framework |

---

## Executive Summary

เอกสารนี้ **ขยายจาก v1.0** โดยเพิ่ม **scalability**, **security**, **testability**, และ **frontend portability** ให้กับ Posts CRUD Application ครอบคลุม:

1. ✅ **Authentication** — Login, Register, Profile, Password, Appearance (React Starter Kit)
2. ✅ **Posts CRUD** — Create, Read, Update, Delete พร้อม Image Upload
3. ✅ **Server-side Search** — Debounced search (500ms), LIKE query → upgradeable เป็น Full-text / Scout
4. ✅ **Server-side Pagination** — Laravel `paginate()` พร้อม custom pagination component
5. ✅ **Form Validation** — Server-side via Form Request classes + client-side error display
6. ✅ **Flash Messages** — Inertia shared data + Sonner toast notification
7. ✅ **Image Management** — Upload to configurable disk (local/S3), preview, resize via queue
8. 🆕 **Service Layer** — Business logic แยกจาก controller เพื่อ reuse ระหว่าง Inertia + REST
9. 🆕 **REST API** — Sanctum-authenticated JSON API (`/api/v1/posts`) สำหรับ mobile/SPA/3rd-party
10. 🆕 **Authorization** — PostPolicy ป้องกัน user แก้ไข/ลบ post ของคนอื่น
11. 🆕 **Error Handling** — Inertia error pages (403/404/500), Error Boundary, structured logging
12. 🆕 **Scalability** — Redis cache, queue-based image processing, database indexing, CDN
13. 🆕 **CI/CD** — GitHub Actions pipeline, Larastan, Pint, automated tests

### Section Overview

| Section | หัวข้อ | เนื้อหา |
|---------|--------|---------|
| 1 | Tech Stack | เทคโนโลยีทั้งหมด (expanded) + production dependencies |
| 2 | Database Schema | MySQL/PG schema + indexing strategy + slug collision resolution |
| 3 | Routes | Web routes (Inertia) + API routes (REST) คู่กัน |
| 4 | Backend — Service Layer | PostService, Form Requests, PostPolicy, DTOs |
| 5 | Backend — Controllers | Inertia PostController + Api\V1\PostController (share Service เดียวกัน) |
| 6 | REST API Design | PostResource, PostCollection, Sanctum auth, rate limiting |
| 7 | Frontend Pages | index/create/edit + Error Boundary + onError callbacks |
| 8 | UI Components | shadcn/ui components + XSS safety notes |
| 9 | Cross-cutting Concerns | Flash, Sonner, storage, sidebar + Inertia error pages, logging |
| 10 | TypeScript Interfaces | PostType, API response types, FormData |
| 11 | Security & Authorization | PostPolicy, CSRF, MIME whitelist, rate limiting, $fillable |
| 12 | Error Handling | Controller patterns, error pages, Error Boundary, network errors |
| 13 | Production Configuration | MySQL/PG, .env reference, S3, Redis, deployment |
| 14 | Scalability | Caching, queues, indexing, CDN, horizontal scaling |
| 15 | Implementation Checklist | Phases 1–16 (expanded from v1.0) |

---

## Section 1: Tech Stack

### 1.1 Technology ทั้งหมด (Production-Ready)

| Layer | Technology | Version | หมายเหตุ |
|-------|-----------|---------|---------|
| **Backend Framework** | Laravel | 12 | React Starter Kit |
| **Frontend Framework** | React | 18+ (TSX) | TypeScript enabled |
| **Bridge** | Inertia.js | 2.0 | Inertia protocol สำหรับ web routes |
| **API Auth** | Laravel Sanctum | latest | Token-based auth สำหรับ REST API |
| **UI Components** | shadcn/ui | latest | Table, Select, Textarea, Card, Button, Badge, Sonner |
| **CSS** | Tailwind CSS | 4+ | มากับ starter kit |
| **Icons** | lucide-react | latest | NotebookPen, Search, Loader2, AlertTriangle |
| **Build Tool** | Vite | latest | มากับ starter kit |
| **Database** | MySQL 8+ / PostgreSQL 15+ | — | **production** (SQLite เฉพาะ dev/test) |
| **Cache / Session / Queue** | Redis | 7+ | `CACHE_STORE=redis`, `SESSION_DRIVER=redis`, `QUEUE_CONNECTION=redis` |
| **File Storage** | S3 / MinIO | — | production (`FILESYSTEM_DISK=s3`), local disk สำหรับ dev |
| **Auth** | Laravel Built-in | — | Login, Register, Profile, Password (starter kit) |
| **Search Utility** | lodash.debounce | latest | ติดตั้งเพิ่ม |
| **Types** | @types/lodash | latest | ติดตั้งเพิ่ม |
| **Notifications** | Sonner | latest | shadcn component |
| **Testing (PHP)** | PHPUnit | latest | Feature tests + Unit tests |
| **Testing (JS)** | Vitest | latest | Component tests |
| **Testing (E2E)** | Playwright | latest | End-to-end browser tests |
| **Static Analysis** | Larastan (PHPStan) | latest | Level 5+ |
| **Code Style (PHP)** | Laravel Pint | latest | PSR-12 |
| **Code Style (JS)** | ESLint + Prettier | latest | TypeScript rules |
| **API Documentation** | Scramble | latest | Auto-generated OpenAPI spec |

### 1.2 Frontend Portability

| Framework | Inertia Adapter | REST API Mode | UI Library |
|-----------|----------------|---------------|------------|
| **React** ← current | `@inertiajs/react` | ✅ ใช้ได้ทั้งสอง | shadcn/ui |
| **Vue 3** | `@inertiajs/vue3` | ✅ ใช้ได้ทั้งสอง | shadcn-vue / Radix Vue |
| **Svelte** | `@inertiajs/svelte` | ✅ ใช้ได้ทั้งสอง | shadcn-svelte / Melt UI |
| **Angular** | ❌ ไม่มี | ✅ **ใช้ REST API only** | Angular Material / PrimeNG |
| **Next.js** | ❌ ไม่มี | ✅ **ใช้ REST API only** | shadcn/ui |

> **Key Insight:** Backend มี **2 channels** — Inertia protocol (สำหรับ framework ที่มี adapter) และ REST API (สำหรับทุก framework/mobile) ทั้งคู่ share business logic ผ่าน `PostService` เดียวกัน

---

## Section 2: Database Schema

### 2.1 ER Diagram

```
┌──────────────────────┐       ┌──────────────────────────────┐
│        users          │       │           posts               │
├──────────────────────┤       ├──────────────────────────────┤
│ id          (PK)     │──┐    │ id            (PK)           │
│ name        string   │  │    │ user_id       (FK → users)   │
│ email       string   │  └───>│ title         string         │
│ password    string   │       │ slug          string UNIQUE  │
│ timestamps           │       │ content       text           │
│ ...starter kit fields│       │ image         string NULL    │
└──────────────────────┘       │ category      string         │
                               │ status        boolean (true) │
                               │ timestamps                   │
                               │ — INDEXES —                  │
                               │ idx_user_created (user_id,   │
                               │   created_at DESC)           │
                               │ FULLTEXT (title, content)    │
                               └──────────────────────────────┘

Relationship: User hasMany Post | Post belongsTo User
On Delete:    CASCADE (ลบ user → ลบ posts ทั้งหมดของ user นั้น)
```

### 2.2 Migration Schema — `create_posts_table`

```php
Schema::create('posts', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')
          ->constrained()
          ->cascadeOnDelete();
    $table->string('title');
    $table->string('slug')->unique();
    $table->text('content');
    $table->string('image')->nullable();
    $table->string('category');
    $table->boolean('status')->default(true);
    $table->timestamps();

    // Performance indexes (v2.0)
    $table->index(['user_id', 'created_at']);
});
```

**Full-text index (แยก migration):**

```php
// MySQL: FULLTEXT index สำหรับ search
Schema::table('posts', function (Blueprint $table) {
    $table->fullText(['title', 'content']);
});
```

> **PostgreSQL alternative:** ใช้ `tsvector` column + GIN index หรือ Laravel Scout + Meilisearch

### 2.3 Column Details

| Column | Type | Constraints | หมายเหตุ |
|--------|------|-------------|---------|
| `id` | `bigint` (auto-increment) | PK | — |
| `user_id` | `bigint unsigned` | FK → `users.id`, CASCADE ON DELETE | ทุก post เป็นของ user คนเดียว |
| `title` | `string(255)` | required | — |
| `slug` | `string(255)` | UNIQUE | **v2.0:** collision-safe (append `-2`, `-3` ถ้าซ้ำ) |
| `content` | `text` | required | — |
| `image` | `string(255)` | nullable | path เช่น `posts/abc123.jpg` (local) หรือ S3 key |
| `category` | `string(255)` | required | ค่า: `Marvel`, `DC` |
| `status` | `boolean` | default `true` | `1` = active, `0` = inactive |
| `created_at` | `timestamp` | auto | — |
| `updated_at` | `timestamp` | auto | — |

### 2.4 Slug Collision Resolution (v2.0)

```php
// app/Services/PostService.php
private function generateUniqueSlug(string $title, ?int $excludeId = null): string
{
    $slug = Str::slug($title);
    $original = $slug;
    $counter = 2;

    while ($this->slugExists($slug, $excludeId)) {
        $slug = "{$original}-{$counter}";
        $counter++;
    }

    return $slug;
}

private function slugExists(string $slug, ?int $excludeId): bool
{
    $query = Post::where('slug', $slug);
    if ($excludeId) {
        $query->where('id', '!=', $excludeId);
    }
    return $query->exists();
}
```

### 2.5 Model Configuration

**Post Model (`app/Models/Post.php`):**

```php
class Post extends Model
{
    // v2.0: ใช้ $fillable แทน $guarded = [] เพื่อ security
    protected $fillable = [
        'user_id', 'title', 'slug', 'content',
        'image', 'category', 'status',
    ];

    protected $casts = [
        'status' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
```

**User Model — เพิ่ม relationship:**

```php
public function posts(): HasMany
{
    return $this->hasMany(Post::class);
}
```

---

## Section 3: Routes

### 3.1 Web Routes (Inertia) — `routes/web.php`

```php
use App\Http\Controllers\PostController;

Route::middleware(['auth'])->group(function () {
    Route::resource('posts', PostController::class);
});
```

**Generated routes (7 เส้น):**

| HTTP Method | URI | Controller Method | Route Name | หน้าที่ |
|-------------|-----|-------------------|------------|---------|
| GET | `/posts` | `index()` | `posts.index` | รายการ posts (search + pagination) |
| GET | `/posts/create` | `create()` | `posts.create` | ฟอร์มสร้าง post |
| POST | `/posts` | `store()` | `posts.store` | บันทึก post ใหม่ |
| GET | `/posts/{post}` | `show()` | `posts.show` | *(ไม่ใช้ใน scope นี้)* |
| GET | `/posts/{post}/edit` | `edit()` | `posts.edit` | ฟอร์มแก้ไข post |
| PUT/PATCH | `/posts/{post}` | `update()` | `posts.update` | อัปเดต post |
| DELETE | `/posts/{post}` | `destroy()` | `posts.destroy` | ลบ post |

### 3.2 API Routes (REST) — `routes/api.php` 🆕

```php
use App\Http\Controllers\Api\V1\PostController;

Route::prefix('v1')->middleware(['auth:sanctum'])->group(function () {
    Route::apiResource('posts', PostController::class);
});
```

**Generated API routes (5 เส้น):**

| HTTP Method | URI | Controller Method | หน้าที่ |
|-------------|-----|-------------------|---------|
| GET | `/api/v1/posts` | `index()` | List posts (JSON, paginated) |
| POST | `/api/v1/posts` | `store()` | Create post (JSON response) |
| GET | `/api/v1/posts/{post}` | `show()` | Single post detail (JSON) |
| PUT/PATCH | `/api/v1/posts/{post}` | `update()` | Update post (JSON response) |
| DELETE | `/api/v1/posts/{post}` | `destroy()` | Delete post (204 No Content) |

### 3.3 Rate Limiting

```php
// bootstrap/app.php หรือ AppServiceProvider
RateLimiter::for('api', function (Request $request) {
    return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
});
```

---

## Section 4: Backend — Service Layer 🆕

### 4.1 Architecture — ทำไมต้อง Service Layer?

```
Web Request ──→ PostController (Inertia) ──┐
                                            ├──→ PostService ──→ Post Model ──→ DB
API Request ──→ Api\V1\PostController ─────┘        │
                                                    ├──→ Storage (images)
                                                    └──→ Cache (invalidation)
```

**ปัญหาของ v1.0:** Business logic ทั้งหมดอยู่ใน `PostController` — ถ้าเพิ่ม API controller ต้อง copy-paste code  
**Solution:** Extract ไปอยู่ใน `PostService` — controllers เป็นแค่ thin wrapper

### 4.2 PostService (`app/Services/PostService.php`)

```php
<?php

namespace App\Services;

use App\Models\Post;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PostService
{
    public function list(User $user, ?string $search = null, int $perPage = 5): LengthAwarePaginator
    {
        $query = $user->posts()->latest();

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%");
            });
        }

        return $query->paginate($perPage);
    }

    public function create(User $user, array $data, ?UploadedFile $image = null): Post
    {
        $filePath = $image?->store('posts', 'public');

        return Post::create([
            'user_id'  => $user->id,
            'title'    => $data['title'],
            'slug'     => $this->generateUniqueSlug($data['title']),
            'content'  => $data['content'],
            'status'   => $data['status'],
            'category' => $data['category'],
            'image'    => $filePath,
        ]);
    }

    public function update(Post $post, array $data, ?UploadedFile $image = null): Post
    {
        $filePath = $post->image;

        if ($image) {
            $filePath = $image->store('posts', 'public');
            if ($post->image) {
                Storage::disk('public')->delete($post->image);
            }
        }

        $post->update([
            'title'    => $data['title'],
            'slug'     => $this->generateUniqueSlug($data['title'], $post->id),
            'content'  => $data['content'],
            'status'   => $data['status'],
            'category' => $data['category'],
            'image'    => $filePath,
        ]);

        return $post->fresh();
    }

    public function delete(Post $post): void
    {
        if ($post->image) {
            Storage::disk('public')->delete($post->image);
        }
        $post->delete();
    }

    private function generateUniqueSlug(string $title, ?int $excludeId = null): string
    {
        $slug = Str::slug($title);
        $original = $slug;
        $counter = 2;

        while ($this->slugExists($slug, $excludeId)) {
            $slug = "{$original}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function slugExists(string $slug, ?int $excludeId): bool
    {
        $query = Post::where('slug', $slug);
        if ($excludeId) {
            $query->where('id', '!=', $excludeId);
        }
        return $query->exists();
    }
}
```

### 4.3 Form Request Classes

**`app/Http/Requests/StorePostRequest.php`:**

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'    => ['required', 'string', 'max:255'],
            'content'  => ['required', 'string'],
            'status'   => ['required', 'string'],
            'category' => ['required', 'string'],
            'image'    => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }
}
```

**`app/Http/Requests/UpdatePostRequest.php`:**

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->id === $this->route('post')->user_id;
    }

    public function rules(): array
    {
        return [
            'title'    => ['required', 'string', 'max:255'],
            'content'  => ['required', 'string'],
            'status'   => ['required', 'string'],
            'category' => ['required', 'string'],
            'image'    => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }
}
```

### 4.4 PostPolicy (`app/Policies/PostPolicy.php`) 🆕

> **⚠️ Critical Fix จาก v1.0:** v1.0 ไม่มี authorization — user ใดก็สามารถ edit/delete post ของ user อื่นได้

```php
<?php

namespace App\Policies;

use App\Models\Post;
use App\Models\User;

class PostPolicy
{
    public function view(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }

    public function update(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }

    public function delete(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }
}
```

---

## Section 5: Backend — Controllers

### 5.1 Inertia PostController

```php
<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Models\Post;
use App\Services\PostService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PostController extends Controller
{
    public function __construct(private PostService $postService) {}

    public function index(Request $request)
    {
        $posts = $this->postService->list(
            user: $request->user(),
            search: $request->input('search'),
        );
        return Inertia::render('posts/index', ['posts' => $posts]);
    }

    public function create()
    {
        return Inertia::render('posts/create');
    }

    public function store(StorePostRequest $request)
    {
        $this->postService->create(
            user: $request->user(),
            data: $request->validated(),
            image: $request->file('image'),
        );
        return to_route('posts.index')->with('message', 'Post created successfully.');
    }

    public function edit(Post $post)
    {
        $this->authorize('update', $post);
        return Inertia::render('posts/edit', ['postData' => $post]);
    }

    public function update(UpdatePostRequest $request, Post $post)
    {
        $this->authorize('update', $post);
        $this->postService->update(
            post: $post,
            data: $request->validated(),
            image: $request->file('image'),
        );
        return to_route('posts.index')->with('message', 'Post updated successfully.');
    }

    public function destroy(Post $post)
    {
        $this->authorize('delete', $post);
        $this->postService->delete($post);
        return to_route('posts.index')->with('message', 'Post deleted successfully.');
    }
}
```

### 5.2 REST API PostController (`app/Http/Controllers/Api/V1/PostController.php`) 🆕

```php
<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use App\Services\PostService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PostController extends Controller
{
    public function __construct(private PostService $postService) {}

    public function index(Request $request)
    {
        $posts = $this->postService->list(
            user: $request->user(),
            search: $request->input('search'),
            perPage: $request->input('per_page', 15),
        );
        return PostResource::collection($posts);
    }

    public function store(StorePostRequest $request): PostResource
    {
        $post = $this->postService->create(
            user: $request->user(),
            data: $request->validated(),
            image: $request->file('image'),
        );
        return new PostResource($post);
    }

    public function show(Post $post): PostResource
    {
        $this->authorize('view', $post);
        return new PostResource($post);
    }

    public function update(UpdatePostRequest $request, Post $post): PostResource
    {
        $this->authorize('update', $post);
        $post = $this->postService->update(
            post: $post,
            data: $request->validated(),
            image: $request->file('image'),
        );
        return new PostResource($post);
    }

    public function destroy(Post $post): Response
    {
        $this->authorize('delete', $post);
        $this->postService->delete($post);
        return response()->noContent();
    }
}
```

> **สังเกต:** ทั้ง 2 controllers ใช้ `PostService`, `StorePostRequest`, `UpdatePostRequest`, `PostPolicy` เดียวกัน — ต่างแค่ response format

---

## Section 6: REST API Design 🆕

### 6.1 PostResource (`app/Http/Resources/PostResource.php`)

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'title'      => $this->title,
            'slug'       => $this->slug,
            'content'    => $this->content,
            'category'   => $this->category,
            'status'     => $this->status,
            'image_url'  => $this->image ? asset("storage/{$this->image}") : null,
            'created_at' => $this->created_at->toISOString(),
            'updated_at' => $this->updated_at->toISOString(),
        ];
    }
}
```

### 6.2 JSON Response Shapes

**GET `/api/v1/posts` (paginated):**

```json
{
    "data": [
        {
            "id": 1,
            "title": "Thor",
            "slug": "thor",
            "content": "Demo content...",
            "category": "Marvel",
            "status": true,
            "image_url": "https://example.com/storage/posts/abc123.jpg",
            "created_at": "2026-03-31T10:00:00.000Z",
            "updated_at": "2026-03-31T10:00:00.000Z"
        }
    ],
    "links": { "first": "...", "last": "...", "prev": null, "next": "..." },
    "meta": { "current_page": 1, "per_page": 15, "total": 42 }
}
```

### 6.3 Sanctum API Authentication

```bash
php artisan install:api
php artisan migrate
```

### 6.4 API Documentation (Scramble)

```bash
composer require dedoc/scramble
```

เข้าถึง auto-generated OpenAPI spec ที่ `/docs/api`

---

## Section 7: Frontend Pages

### 7.1 File Structure

```
resources/js/
├── pages/
│   ├── posts/
│   │   ├── index.tsx
│   │   ├── create.tsx
│   │   └── edit.tsx
│   ├── errors/
│   │   └── error.tsx      ← 🆕 Inertia error pages
│   └── dashboard.tsx
├── components/
│   ├── app-sidebar.tsx
│   ├── inertia-pagination.tsx
│   ├── error-boundary.tsx ← 🆕
│   └── ui/
└── layouts/
    └── app-layout.tsx
```

### 7.2 Error Page — `pages/errors/error.tsx` 🆕

```tsx
import { Head } from '@inertiajs/react';

interface ErrorPageProps { status: number; }

const titles: Record<number, string> = {
    403: 'Forbidden', 404: 'Page Not Found', 500: 'Server Error',
};

const descriptions: Record<number, string> = {
    403: 'คุณไม่มีสิทธิ์เข้าถึงหน้านี้',
    404: 'ไม่พบหน้าที่คุณต้องการ',
    500: 'เกิดข้อผิดพลาดภายใน server กรุณาลองใหม่',
};

export default function Error({ status }: ErrorPageProps) {
    const title = titles[status] ?? 'Error';
    const description = descriptions[status] ?? 'เกิดข้อผิดพลาด';
    return (
        <>
            <Head title={title} />
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                    <h1 className="text-6xl font-bold text-gray-300">{status}</h1>
                    <h2 className="mt-2 text-xl font-semibold">{title}</h2>
                    <p className="mt-1 text-gray-500">{description}</p>
                </div>
            </div>
        </>
    );
}
```

### 7.3 Error Boundary Component 🆕

```tsx
// resources/js/components/error-boundary.tsx
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { hasError: boolean; }

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError(): State { return { hasError: true }; }
    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('ErrorBoundary caught:', error, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            return this.props.fallback ?? (
                <div className="p-8 text-center">
                    <h2 className="text-lg font-semibold">Something went wrong</h2>
                    <button className="mt-4 underline" onClick={() => this.setState({ hasError: false })}>
                        Try again
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}
```

> **Pages index/create/edit:** เหมือน v1.0 — ดูรายละเอียดที่ v000/fullstack-crud-app.md Sections 5.2–5.4  
> **เพิ่มเติม v2.0:** ใช้ `onError` / `onFinish` callbacks ใน `router.delete()` และ `post()`

---

## Section 8: UI Components

**(เหมือน v1.0 — ดูที่ v000/fullstack-crud-app.md Section 6)**

### XSS Safety Note 🆕

> **⚠️ Warning:** Pagination ใช้ `dangerouslySetInnerHTML` สำหรับ `&laquo;`/`&raquo;` labels  
> **ปลอดภัย** เพราะ labels มาจาก Laravel paginator (hardcoded) ไม่ใช่ user input

---

## Section 9: Cross-cutting Concerns

### 9.1–9.4 (เหมือน v1.0)

Flash Messages, Sonner Toast, Storage Link, Sidebar Navigation — ดูที่ v000/fullstack-crud-app.md Section 7

### 9.5 Structured Logging 🆕

```php
// config/logging.php
'daily' => [
    'driver' => 'daily',
    'path'   => storage_path('logs/laravel.log'),
    'days'   => 14,
],
```

> **Production:** ใช้ Sentry (`sentry/sentry-laravel`) สำหรับ error tracking

---

## Section 10: TypeScript Interfaces

```tsx
// Post data shape
interface PostType {
    id: number;
    title: string;
    slug: string;
    content: string;
    category: string;
    status: boolean;
    image: string | null;
    created_at: string;
    updated_at: string;
}

// Pagination link
interface LinksType {
    url: string | null;
    label: string;
    active: boolean;
}

// Paginated posts response (Inertia)
interface PostsType {
    data: PostType[];
    links: LinksType[];
    from: number;
    to: number;
    total: number;
}

// Form data (Create/Edit)
interface PostFormData {
    title: string;
    category: string;
    status: string;
    content: string;
    image: File | null;
}

// API response types (REST consumers) 🆕
interface ApiPostResponse {
    data: {
        id: number;
        title: string;
        slug: string;
        content: string;
        category: string;
        status: boolean;
        image_url: string | null;
        created_at: string;
        updated_at: string;
    };
}

interface ApiPostsResponse {
    data: ApiPostResponse['data'][];
    links: { first: string; last: string; prev: string | null; next: string | null };
    meta: { current_page: number; per_page: number; total: number };
}
```

---

## Section 11: Security & Authorization 🆕

### 11.1 Authorization — PostPolicy

| Method | Rule | ป้องกัน |
|--------|------|---------|
| `view` | `$user->id === $post->user_id` | User A ดู post ของ User B |
| `update` | `$user->id === $post->user_id` | User A แก้ post ของ User B |
| `delete` | `$user->id === $post->user_id` | User A ลบ post ของ User B |

### 11.2 CSRF Protection

- **Inertia routes:** อัตโนมัติผ่าน Inertia protocol
- **API routes:** Sanctum token auth (ไม่ต้องการ CSRF)

### 11.3 Image Validation Hardening

```php
'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
```

### 11.4 Mass Assignment: `$fillable` explicit แทน `$guarded = []`

### 11.5 Rate Limiting

```php
RateLimiter::for('api', fn (Request $request) =>
    Limit::perMinute(60)->by($request->user()?->id ?: $request->ip())
);
```

---

## Section 12: Error Handling 🆕

### 12.1 Service Layer try-catch

```php
public function create(User $user, array $data, ?UploadedFile $image = null): Post
{
    try {
        $filePath = $image?->store('posts', 'public');
        if ($image && !$filePath) {
            throw new \RuntimeException('Failed to store image');
        }
        return Post::create([...]);
    } catch (\Exception $e) {
        if (isset($filePath)) {
            Storage::disk('public')->delete($filePath);
        }
        throw $e;
    }
}
```

### 12.2 Frontend Error Callbacks

```tsx
router.delete(`/posts/${id}`, {}, {
    onSuccess: () => toast.success('Post deleted successfully.'),
    onError: () => toast.error('Failed to delete post.'),
});
```

---

## Section 13: Production Configuration 🆕

### 13.1 Environment Variables

| Variable | Dev | Production |
|----------|-----|-----------|
| `APP_ENV` | `local` | `production` |
| `APP_DEBUG` | `true` | `false` |
| `DB_CONNECTION` | `sqlite` | `mysql` / `pgsql` |
| `FILESYSTEM_DISK` | `public` | `s3` |
| `CACHE_STORE` | `file` | `redis` |
| `SESSION_DRIVER` | `file` | `redis` |
| `QUEUE_CONNECTION` | `sync` | `redis` |

### 13.2 Deployment Checklist

```bash
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan migrate --force
php artisan storage:link
php artisan queue:work redis --sleep=3 --tries=3
```

---

## Section 14: Scalability 🆕

### 14.1 Caching Strategy (Redis tag-based, 5-minute TTL, invalidate on CUD)

### 14.2 Queue — `ProcessPostImage` job (resize, thumbnail, WebP)

### 14.3 Search Upgrade Path

1. **Phase 1:** `LIKE %query%` (ถึง ~10K records)
2. **Phase 2:** MySQL `FULLTEXT` + `MATCH AGAINST` (~100K records)
3. **Phase 3:** Laravel Scout + Meilisearch (1M+ records)

### 14.4 Horizontal Scaling

```
Load Balancer → N App Servers → Redis (session/cache/queue)
                              → MySQL Primary + Read Replica
                              → S3 + CDN (images)
```

---

## Section 15: Implementation Checklist

| Phase | หัวข้อ | สถานะ |
|-------|--------|-------|
| 1–10 | Core CRUD (ดู task-breakdown.md) | ☐ |
| 11 | Authorization & Security Hardening | ☐ |
| 12 | Service Layer Refactor | ☐ |
| 13 | REST API Layer | ☐ |
| 14 | Error Handling & UX | ☐ |
| 15 | Automated Testing | ☐ |
| 16 | Production & DevOps | ☐ |

> ดูรายละเอียดที่ task-breakdown.md

---

*— End of Document —*
```

---