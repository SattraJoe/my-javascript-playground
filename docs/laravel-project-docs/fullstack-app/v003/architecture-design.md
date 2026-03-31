# Architecture Design — Scalable & Portable Fullstack CRUD App

**Document:** Architecture Design  
**Created:** March 31, 2026  
**Source:** [YouTube — Decode Mania](https://www.youtube.com/watch?v=-9HyHaveptU) (transcript)  
**Related Documents:**
- [requirements-analysis.md](requirements-analysis.md) — Requirements Analysis
- [task-breakdown.md](task-breakdown.md) — Implementation Task Breakdown

---

## Executive Summary

เอกสารนี้ออกแบบ architecture สำหรับ fullstack CRUD app ที่:
1. **สเกลได้** — Service Layer, caching, queue, database indexing, CDN
2. **รองรับเปลี่ยน frontend framework** — Hybrid API (Inertia + REST) จาก shared Service Layer
3. **Production-ready** — Authorization, error handling, structured logging, CI/CD

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Layer Diagram](#2-layer-diagram)
3. [Hybrid API Architecture](#3-hybrid-api-architecture)
4. [Service Layer Pattern](#4-service-layer-pattern)
5. [Form Request Classes](#5-form-request-classes)
6. [API Resources](#6-api-resources)
7. [Authorization (Policy)](#7-authorization-policy)
8. [Storage Abstraction](#8-storage-abstraction)
9. [Frontend Portability Strategy](#9-frontend-portability-strategy)
10. [Database Design (Production)](#10-database-design-production)
11. [Caching Strategy](#11-caching-strategy)
12. [Error Handling](#12-error-handling)
13. [Security Checklist](#13-security-checklist)
14. [Directory Structure](#14-directory-structure)

---

## 1. Architecture Overview

แอปใช้ **Hybrid API Architecture** — Inertia.js สำหรับ server-rendered SPA + REST API สำหรับ headless clients  
ทั้งสอง layer **share Service Layer เดียวกัน** เพื่อ:

- หลีกเลี่ยง business logic duplication
- ให้ swap frontend framework ได้โดยไม่แตะ backend logic
- รองรับ mobile app, 3rd-party integration ผ่าน REST API

**Design Principles:**
- **Thin Controllers** — Controller ทำหน้าที่ orchestrate (validate → call service → respond) เท่านั้น
- **Fat Service** — Business logic ทั้งหมดอยู่ใน Service class
- **Interface-driven** — Service ผูกกับ Interface เพื่อ testability และ swappability
- **Single Responsibility** — แต่ละ class ทำหน้าที่เดียว

---

## 2. Layer Diagram

```
┌─────────────────────────────────────────────────────────┐
│                      CLIENTS                             │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │  React   │  │   Vue    │  │  Svelte  │  │ Angular │ │
│  │ (Inertia)│  │(Inertia) │  │(Inertia) │  │ (REST)  │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬────┘ │
│       │              │              │              │      │
└───────┼──────────────┼──────────────┼──────────────┼──────┘
        │              │              │              │
        ▼              ▼              ▼              ▼
┌───────────────────────────────┐ ┌──────────────────────┐
│     Inertia Protocol          │ │    REST API (JSON)    │
│     (Server-rendered SPA)     │ │    /api/v1/*          │
│                               │ │    Sanctum Auth       │
│  PostController (Web)         │ │  Api\V1\PostController│
└───────────┬───────────────────┘ └──────────┬───────────┘
            │                                 │
            │     ┌───────────────────┐       │
            └────▸│  Form Requests    │◂──────┘
                  │  (Validation)     │
                  └────────┬──────────┘
                           │
                  ┌────────▼──────────┐
                  │  PostPolicy       │
                  │  (Authorization)  │
                  └────────┬──────────┘
                           │
            ┌──────────────▼──────────────┐
            │     PostServiceInterface     │
            │     (Contract / Interface)   │
            └──────────────┬──────────────┘
                           │
            ┌──────────────▼──────────────┐
            │       PostService            │
            │   (Business Logic Layer)     │
            │                              │
            │  • list (search, paginate)   │
            │  • create (slug, store img)  │
            │  • update (image swap)       │
            │  • delete (cleanup files)    │
            └──────┬───────────┬───────────┘
                   │           │
          ┌────────▼──┐  ┌────▼──────────┐
          │ Eloquent  │  │  Storage      │
          │ Post Model│  │  (Local / S3) │
          └─────┬─────┘  └───────────────┘
                │
          ┌─────▼─────────────┐
          │  MySQL/PostgreSQL  │
          │  (posts table)     │
          └───────────────────┘
```

---

## 3. Hybrid API Architecture

### 3.1 Inertia Routes (Web) — สำหรับ React / Vue / Svelte

```php
// routes/web.php
Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('posts', PostController::class);
});
```

- ใช้ Inertia protocol (server returns page component + props)
- Auth ผ่าน session/cookie (Laravel default)
- CSRF protection อัตโนมัติ

### 3.2 REST API Routes — สำหรับ Angular / Mobile / 3rd-party

```php
// routes/api.php
Route::prefix('v1')->middleware(['auth:sanctum'])->group(function () {
    Route::apiResource('posts', Api\V1\PostController::class);
});
```

- JSON request/response
- Auth ผ่าน Sanctum token (`Authorization: Bearer xxx`)
- Rate limiting: `throttle:api` (60 req/min default)
- Versioned URL prefix `/v1` สำหรับ backward compatibility

### 3.3 ทำไมต้อง Hybrid?

| Scenario | ใช้ Inertia | ใช้ REST API |
|----------|------------|-------------|
| React/Vue/Svelte SPA | ✅ | — |
| Angular SPA | — | ✅ (ไม่มี Inertia adapter) |
| Mobile App (React Native, Flutter) | — | ✅ |
| 3rd-party Integration | — | ✅ |
| Server-side rendering benefit | ✅ | — |
| สลับ frontend ได้เร็ว | ✅ (เปลี่ยน adapter) | ✅ (write new client) |

---

## 4. Service Layer Pattern

### 4.1 Interface Definition

```php
// app/Contracts/PostServiceInterface.php

namespace App\Contracts;

use App\Models\Post;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;

interface PostServiceInterface
{
    /**
     * List posts for a user with optional search and pagination
     */
    public function list(int $userId, ?string $search = null, int $perPage = 10): LengthAwarePaginator;

    /**
     * Create a new post
     */
    public function create(int $userId, array $data, ?UploadedFile $image = null): Post;

    /**
     * Update an existing post
     */
    public function update(Post $post, array $data, ?UploadedFile $image = null): Post;

    /**
     * Delete a post and its associated files
     */
    public function delete(Post $post): bool;
}
```

### 4.2 Service Implementation

```php
// app/Services/PostService.php

namespace App\Services;

use App\Contracts\PostServiceInterface;
use App\Models\Post;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class PostService implements PostServiceInterface
{
    public function list(int $userId, ?string $search = null, int $perPage = 10): LengthAwarePaginator
    {
        $query = Post::where('user_id', $userId)->latest();

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'LIKE', "%{$search}%")
                  ->orWhere('content', 'LIKE', "%{$search}%");
            });
        }

        return $query->paginate($perPage)->withQueryString();
    }

    public function create(int $userId, array $data, ?UploadedFile $image = null): Post
    {
        $filePath = $image?->store('posts', 'public');

        return Post::create([
            'user_id'  => $userId,
            'title'    => $data['title'],
            'slug'     => $this->generateUniqueSlug($data['title']),
            'content'  => $data['content'],
            'category' => $data['category'],
            'status'   => $data['status'],
            'image'    => $filePath,
        ]);
    }

    public function update(Post $post, array $data, ?UploadedFile $image = null): Post
    {
        $filePath = $post->image;

        if ($image) {
            // Store new image
            $filePath = $image->store('posts', 'public');

            // Delete old image
            if ($post->image) {
                Storage::disk('public')->delete($post->image);
            }
        }

        $post->update([
            'title'    => $data['title'],
            'content'  => $data['content'],
            'category' => $data['category'],
            'status'   => $data['status'],
            'image'    => $filePath,
        ]);

        return $post->fresh();
    }

    public function delete(Post $post): bool
    {
        // Delete image file
        if ($post->image) {
            Storage::disk('public')->delete($post->image);
        }

        return $post->delete();
    }

    /**
     * Generate unique slug, append -1, -2, etc. if collision
     */
    protected function generateUniqueSlug(string $title): string
    {
        $slug = Str::slug($title);
        $original = $slug;
        $count = 1;

        while (Post::where('slug', $slug)->exists()) {
            $slug = "{$original}-{$count}";
            $count++;
        }

        return $slug;
    }
}
```

### 4.3 Service Provider Binding

```php
// app/Providers/AppServiceProvider.php

use App\Contracts\PostServiceInterface;
use App\Services\PostService;

public function register(): void
{
    $this->app->bind(PostServiceInterface::class, PostService::class);
}
```

### 4.4 ทำไมต้อง Service Layer?

| ปัญหา (ไม่มี Service Layer) | แก้ไข (มี Service Layer) |
|----------------------------|-------------------------|
| Logic อยู่ใน Controller → duplicate เมื่อมี API | Logic อยู่ที่เดียว → ทั้ง Web + API เรียก Service เดียวกัน |
| Controller ทำทุกอย่าง → ยากต่อ test | Controller เป็น thin → test Service แยก |
| เปลี่ยน business rule ต้องแก้หลาย controller | แก้ Service ที่เดียว |
| ไม่สามารถ swap implementation ได้ | Bind Interface → swap ได้ผ่าน Service Provider |

---

## 5. Form Request Classes

### 5.1 StorePostRequest

```php
// app/Http/Requests/StorePostRequest.php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // auth middleware handles authentication
    }

    public function rules(): array
    {
        return [
            'title'    => ['required', 'string', 'max:255'],
            'content'  => ['required', 'string'],
            'category' => ['required', 'string'],
            'status'   => ['required', 'string'],
            'image'    => ['required', 'image', 'mimes:jpeg,png,gif,webp', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'image.max' => 'The image must not be larger than 2MB.',
        ];
    }
}
```

### 5.2 UpdatePostRequest

```php
// app/Http/Requests/UpdatePostRequest.php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('post'));
    }

    public function rules(): array
    {
        return [
            'title'    => ['required', 'string', 'max:255'],
            'content'  => ['required', 'string'],
            'category' => ['required', 'string'],
            'status'   => ['required', 'string'],
            'image'    => ['nullable', 'image', 'mimes:jpeg,png,gif,webp', 'max:2048'],
        ];
    }
}
```

> **Note:** วิดีโอใช้ `$request->validate()` ตรงใน controller 
> การแยกเป็น Form Request class ช่วยให้ reuse ได้ระหว่าง Inertia + API controllers

---

## 6. API Resources

### 6.1 PostResource

```php
// app/Http/Resources/PostResource.php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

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
            'image_url'  => $this->image
                ? Storage::disk('public')->url($this->image)
                : null,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
```

### 6.2 PostCollection

```php
// app/Http/Resources/PostCollection.php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\ResourceCollection;

class PostCollection extends ResourceCollection
{
    public $collects = PostResource::class;

    public function toArray($request): array
    {
        return [
            'data' => $this->collection,
            'meta' => [
                'current_page' => $this->currentPage(),
                'last_page'    => $this->lastPage(),
                'per_page'     => $this->perPage(),
                'total'        => $this->total(),
                'from'         => $this->firstItem(),
                'to'           => $this->lastItem(),
            ],
            'links' => [
                'first' => $this->url(1),
                'last'  => $this->url($this->lastPage()),
                'prev'  => $this->previousPageUrl(),
                'next'  => $this->nextPageUrl(),
            ],
        ];
    }
}
```

> **ใช้งาน:** Inertia controller ส่ง raw paginator ให้ Inertia serialize  
> API controller ใช้ `PostCollection` สำหรับ consistent JSON format

---

## 7. Authorization (Policy)

### 7.1 PostPolicy

```php
// app/Policies/PostPolicy.php

namespace App\Policies;

use App\Models\Post;
use App\Models\User;

class PostPolicy
{
    /**
     * User can view only their own posts (index already scoped by user_id)
     */
    public function view(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }

    /**
     * Any authenticated user can create
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Only the owner can update
     */
    public function update(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }

    /**
     * Only the owner can delete
     */
    public function delete(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }
}
```

### 7.2 วิดีโอ vs. Production

| วิดีโอ | Production |
|--------|-----------|
| ไม่มี authorization | PostPolicy ป้องกัน user แก้ไข/ลบ post ของคนอื่น |
| `$user->posts()` scope อย่างเดียว | Policy + scope ป้องกัน 2 ชั้น |
| ใช้ `$guarded = []` | ใช้ `$fillable` อย่างชัดเจน |

---

## 8. Storage Abstraction

### 8.1 Configuration

```php
// config/filesystems.php — ใช้ environment variable เปลี่ยน disk

'default' => env('FILESYSTEM_DISK', 'local'),

'disks' => [
    'public' => [
        'driver' => 'local',
        'root'   => storage_path('app/public'),
        'url'    => env('APP_URL') . '/storage',
        'visibility' => 'public',
    ],

    's3' => [
        'driver' => 's3',
        'key'    => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION'),
        'bucket' => env('AWS_BUCKET'),
        'url'    => env('AWS_URL'),
    ],
],
```

### 8.2 Storage Flow

```
Create/Update Post
       │
       ▼
  UploadedFile
       │
       ▼
  $file->store('posts', config('app.upload_disk', 'public'))
       │
       ├── Development: storage/app/public/posts/xxx.jpg
       │                 ↓ symlink
       │                 public/storage/posts/xxx.jpg
       │
       └── Production:  S3 bucket/posts/xxx.jpg
                         ↓ CDN
                         cdn.example.com/posts/xxx.jpg
```

### 8.3 Image Processing (Optional Queue)

```
Upload → Store original → Dispatch ResizeImageJob → Queue worker processes:
                                                      ├── Resize to 800x600 (display)
                                                      ├── Resize to 200x200 (thumbnail)
                                                      └── Optimize (compress)
```

---

## 9. Frontend Portability Strategy

### 9.1 Framework Comparison Matrix

| Aspect | React (Current) | Vue | Svelte | Angular |
|--------|-----------------|-----|--------|---------|
| **Adapter** | `@inertiajs/react` | `@inertiajs/vue3` | `@inertiajs/svelte` | ไม่มี (ใช้ REST API) |
| **UI Library** | shadcn/ui | shadcn-vue / PrimeVue | shadcn-svelte / Skeleton UI | Angular Material / PrimeNG |
| **Form Hook** | `useForm()` | `useForm()` | `useForm()` | `ReactiveFormsModule` + `HttpClient` |
| **Auth** | Inertia session | Inertia session | Inertia session | Sanctum token |
| **Router** | Inertia `router` | Inertia `router` | Inertia `router` | Angular Router + HTTP interceptor |
| **Starter Kit** | Laravel React Starter | Laravel Vue Starter | Community starter | ไม่มี (manual setup) |
| **Migration Effort** | — (baseline) | Low | Low | Medium-High |

### 9.2 Migration Guide: React → Vue

```
1. Install Vue starter kit:
   laravel new myapp --kit=vue

2. Port TypeScript interfaces → Vue's type system (เหมือนกัน, TSX → SFC)

3. Map component equivalents:
   - shadcn/ui (React)  → shadcn-vue
   - useForm (React)    → useForm (Vue) — same API
   - usePage (React)    → usePage (Vue) — same API
   - router (React)     → router (Vue) — same API

4. Backend เหมือนเดิมทั้งหมด (Service Layer, Controllers, Routes)
```

### 9.3 Migration Guide: React → Svelte

```
1. Install Svelte adapter:
   npm install @inertiajs/svelte

2. Port components → Svelte SFC (.svelte files)

3. Map component equivalents:
   - shadcn/ui (React)  → shadcn-svelte / Skeleton UI
   - useForm (React)    → useForm (Svelte) — similar API
   - usePage (React)    → page store (Svelte) — reactive store

4. Backend เหมือนเดิมทั้งหมด
```

### 9.4 Migration Guide: React → Angular

```
1. Angular ไม่มี Inertia adapter → ใช้ REST API (/api/v1/posts)

2. Setup:
   ng new frontend-angular
   npm install @angular/material

3. Auth:
   - Implement login ผ่าน POST /api/login (Sanctum)
   - Store token ใน localStorage / cookie
   - HTTP interceptor แนบ Authorization header

4. Map implementation:
   - useForm → Angular Reactive Forms
   - router.get → HttpClient.get
   - usePage → AuthService (manage user state)
   - Inertia pagination → manual pagination component

5. Backend: ใช้ Api\V1\PostController + PostResource (JSON response)
   Web controller (Inertia) ยังคงอยู่สำหรับ React/Vue/Svelte
```

### 9.5 Shared Contracts

เพื่อให้ทุก frontend ใช้ type เดียวกัน:

**Option A: TypeScript interfaces (manual sync)**
```typescript
// shared/types/post.ts
export interface Post {
    id: number;
    title: string;
    slug: string;
    content: string;
    category: string;
    status: boolean;
    image_url: string | null;
    created_at: string;
    updated_at: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    links: {
        first: string;
        last: string;
        prev: string | null;
        next: string | null;
    };
}
```

**Option B: OpenAPI spec (auto-generated)**
- ใช้ package เช่น `dedoc/scramble` สร้าง OpenAPI spec จาก Laravel routes
- Generate TypeScript types จาก spec ด้วย `openapi-typescript`

---

## 10. Database Design (Production)

### 10.1 MySQL/PostgreSQL Configuration

```env
# .env
DB_CONNECTION=mysql          # หรือ pgsql
DB_HOST=127.0.0.1
DB_PORT=3306                 # หรือ 5432 สำหรับ PG
DB_DATABASE=crud_app
DB_USERNAME=crud_user
DB_PASSWORD=strong_password
```

### 10.2 Migration with Indexes

```php
// database/migrations/xxxx_create_posts_table.php

Schema::create('posts', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->string('title');
    $table->string('slug')->unique();
    $table->text('content');
    $table->string('category');
    $table->boolean('status')->default(true);
    $table->string('image')->nullable();
    $table->timestamps();

    // Performance indexes
    $table->index(['user_id', 'created_at']);     // list posts by user
    $table->fullText(['title', 'content']);        // search (MySQL 8+)
});
```

### 10.3 Slug Collision Resolution

```
Input title: "Iron Man"
Generated slug: "iron-man"

If "iron-man" exists → try "iron-man-1"
If "iron-man-1" exists → try "iron-man-2"
...until unique found
```

ดู implementation ใน `PostService::generateUniqueSlug()` (Section 4.2)

### 10.4 Model Configuration

```php
// app/Models/Post.php

class Post extends Model
{
    // Production: explicit fillable (ไม่ใช้ $guarded = [])
    protected $fillable = [
        'user_id',
        'title',
        'slug',
        'content',
        'category',
        'status',
        'image',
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

---

## 11. Caching Strategy

### 11.1 Cache Architecture

```
Request → Check Cache → Hit? → Return cached data
                     → Miss? → Query DB → Store in cache → Return

Create/Update/Delete → Invalidate related cache keys
```

### 11.2 Implementation Pattern

```php
// Inside PostService::list()
// (ตัวอย่าง — implement เมื่อ traffic สูงพอ)

$cacheKey = "posts:user:{$userId}:page:{$page}:search:" . md5($search ?? '');

return Cache::tags(['posts', "user:{$userId}"])
    ->remember($cacheKey, 300, function () use ($userId, $search, $perPage) {
        // ... query logic
    });
```

### 11.3 Cache Invalidation

```php
// หลัง create/update/delete
Cache::tags(["user:{$userId}"])->flush();
```

> **Note:** เริ่มต้นไม่ต้องใช้ cache ก็ได้ — เพิ่มเมื่อ DB query เป็น bottleneck
> ตรวจสอบ performance ด้วย Laravel Telescope หรือ Debugbar ก่อน

---

## 12. Error Handling

### 12.1 Controller Level

```php
// Pattern สำหรับ Inertia controller
public function store(StorePostRequest $request)
{
    try {
        $this->postService->create(
            $request->user()->id,
            $request->validated(),
            $request->file('image'),
        );

        return to_route('posts.index')
            ->with('message', 'Post created successfully');
    } catch (\Exception $e) {
        Log::error('Failed to create post', [
            'user_id' => $request->user()->id,
            'error'   => $e->getMessage(),
        ]);

        return back()->withErrors(['general' => 'Failed to create post. Please try again.']);
    }
}
```

### 12.2 Inertia Error Pages

```php
// app/Exceptions/Handler.php (หรือ bootstrap/app.php ใน L12)
// Inertia จะ render error page components อัตโนมัติ

// resources/js/pages/errors/403.tsx  → Forbidden
// resources/js/pages/errors/404.tsx  → Not Found
// resources/js/pages/errors/500.tsx  → Server Error
```

### 12.3 React Error Boundary

```tsx
// resources/js/components/error-boundary.tsx
// Catch rendering errors in React components
// Wrap around page content in app layout

<ErrorBoundary fallback={<ErrorFallback />}>
    {children}
</ErrorBoundary>
```

### 12.4 API Error Response Format

```json
// Consistent error format สำหรับ REST API
{
    "message": "The given data was invalid.",
    "errors": {
        "title": ["The title field is required."],
        "image": ["The image must not be larger than 2MB."]
    }
}
```

---

## 13. Security Checklist

### 13.1 ป้องกันระดับ Application

| ภัยคุกคาม | มาตรการ | Implementation |
|-----------|---------|---------------|
| **Unauthorized access** | PostPolicy | `$this->authorize('update', $post)` |
| **CSRF** | Inertia auto-handles | CSRF token ใน every request |
| **Mass Assignment** | `$fillable` | ระบุ field ที่อนุญาตชัดเจน |
| **XSS** | React auto-escapes | ระวัง `dangerouslySetInnerHTML` (ใช้เฉพาะ pagination labels) |
| **File Upload Attack** | MIME whitelist | `'mimes:jpeg,png,gif,webp'` |
| **Oversized Upload** | Max size | `'max:2048'` (2MB) |
| **SQL Injection** | Eloquent ORM | ใช้ parameterized queries (default) |
| **Slug Collision** | Unique check + append | `generateUniqueSlug()` |
| **Rate Limiting** | Throttle middleware | `throttle:api` บน API routes |

### 13.2 Production Environment

| Item | Config |
|------|--------|
| `APP_DEBUG` | `false` |
| `APP_ENV` | `production` |
| `SESSION_SECURE_COOKIE` | `true` |
| `SESSION_HTTP_ONLY` | `true` |
| `SANCTUM_STATEFUL_DOMAINS` | กำหนดเฉพาะ domain ที่อนุญาต |
| HTTPS | enforce ผ่าน middleware หรือ server config |

---

## 14. Directory Structure

```
app/
├── Contracts/
│   └── PostServiceInterface.php          ← Service interface
├── Http/
│   ├── Controllers/
│   │   ├── PostController.php            ← Inertia (Web) controller
│   │   └── Api/
│   │       └── V1/
│   │           └── PostController.php    ← REST API controller
│   ├── Requests/
│   │   ├── StorePostRequest.php          ← Create validation
│   │   └── UpdatePostRequest.php         ← Update validation
│   └── Resources/
│       ├── PostResource.php              ← Single post resource
│       └── PostCollection.php            ← Paginated collection
├── Models/
│   ├── Post.php                          ← Eloquent model
│   └── User.php                          ← (existing, add hasMany)
├── Policies/
│   └── PostPolicy.php                    ← Authorization
├── Providers/
│   └── AppServiceProvider.php            ← Service binding
└── Services/
    └── PostService.php                   ← Business logic

database/
├── factories/
│   └── PostFactory.php                   ← Test factory
├── migrations/
│   └── xxxx_create_posts_table.php       ← Migration
└── seeders/
    └── PostSeeder.php                    ← Demo data

resources/js/
├── components/
│   ├── app-sidebar.tsx                   ← (modify: add Posts link)
│   ├── error-boundary.tsx                ← Error boundary
│   └── inertia-pagination.tsx            ← Pagination component
├── layouts/
│   └── app-layout.tsx                    ← (modify: add Toaster)
├── pages/
│   ├── dashboard.tsx                     ← (existing)
│   ├── posts/
│   │   ├── index.tsx                     ← List + search + pagination
│   │   ├── create.tsx                    ← Create form
│   │   └── edit.tsx                      ← Edit form
│   └── errors/
│       ├── 403.tsx                       ← Forbidden page
│       ├── 404.tsx                       ← Not found page
│       └── 500.tsx                       ← Server error page
└── types/
    └── post.ts                           ← TypeScript interfaces

routes/
├── web.php                               ← Inertia routes
└── api.php                               ← REST API routes

tests/
├── Feature/
│   ├── PostControllerTest.php            ← Web controller tests
│   └── Api/
│       └── V1/
│           └── PostControllerTest.php    ← API controller tests
└── Unit/
    └── Services/
        └── PostServiceTest.php           ← Service unit tests
```
