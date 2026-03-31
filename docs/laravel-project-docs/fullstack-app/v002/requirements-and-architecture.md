# Fullstack CRUD App — Requirements Analysis & System Architecture

> **Source**: YouTube video transcript — "Build a Fullstack CRUD App with Laravel 12, InertiaJS 2.0 & React"
> **Date**: 2026-03-31
> **Goal**: วิเคราะห์ requirements จาก transcript, ออกแบบ architecture ที่ scale ได้ และรองรับการเปลี่ยน frontend framework ในอนาคต

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Functional Requirements](#2-functional-requirements)
3. [Non-Functional Requirements](#3-non-functional-requirements)
4. [Database Design](#4-database-design)
5. [Backend Architecture](#5-backend-architecture)
6. [API Design — Request / Response Contracts](#6-api-design--request--response-contracts)
7. [Frontend Architecture](#7-frontend-architecture)
8. [Implementation Roadmap](#8-implementation-roadmap)
9. [Framework Swapping Strategy](#9-framework-swapping-strategy)
10. [Future Enhancements](#10-future-enhancements)

---

## 1. Project Overview

### 1.1 What We're Building

Post Management CRUD Application — ระบบจัดการบทความ (Posts) แบบ fullstack ที่รองรับ:

- สร้าง / อ่าน / แก้ไข / ลบ posts
- อัปโหลดรูปภาพ พร้อม preview
- ค้นหา posts แบบ server-side พร้อม debounce
- Pagination แบบ server-side
- Validation ทั้ง server-side และ client-side feedback
- Flash message notifications

### 1.2 Tech Stack

| Layer | Technology | Version | หมายเหตุ |
|-------|-----------|---------|----------|
| **Backend Framework** | Laravel | 12.x | PHP framework |
| **SPA Bridge** | InertiaJS | 2.0 | เชื่อม Laravel ↔ React แบบ monolith |
| **Frontend Framework** | React | 19.x | via Laravel React Starter Kit |
| **Language** | TypeScript | 5.x | Type safety สำหรับ frontend |
| **UI Components** | ShadCN/UI | latest | Radix-based component library |
| **CSS** | TailwindCSS | 4.x | Utility-first CSS |
| **Icons** | Lucide React | latest | Icon library |
| **Notifications** | Sonner | latest | Toast notification (ShadCN wrapper) |
| **Database** | SQLite | default | เปลี่ยนเป็น MySQL/PostgreSQL ได้ง่าย |
| **Auth** | Laravel React Starter Kit | built-in | Login / Register / Profile |
| **Build Tool** | Vite | 6.x | Frontend bundler |

### 1.3 Architecture Philosophy

> **"Backend ที่ไม่สนใจว่า frontend เป็นอะไร"**

ออกแบบ backend ให้ business logic อยู่ใน Service Layer, data access อยู่ใน Repository Pattern และ response shape ถูกควบคุมผ่าน API Resources — เพื่อให้ controller เป็นแค่ "adapter" ที่ส่งข้อมูลไป Inertia หรือ REST API ก็ได้

---

## 2. Functional Requirements

### 2.1 Authentication (มาพร้อม Starter Kit)

| ID | Requirement | รายละเอียด |
|----|-------------|-----------|
| AUTH-01 | User Registration | ลงทะเบียนด้วย name, email, password |
| AUTH-02 | User Login | เข้าสู่ระบบด้วย email + password |
| AUTH-03 | User Profile | แก้ไข name, email, password, ลบ account |
| AUTH-04 | Appearance Settings | สลับ light/dark theme |
| AUTH-05 | Protected Routes | ทุก route ของ Post ต้อง login ก่อน |

> **Note**: ทั้งหมดนี้มาพร้อม React Starter Kit ไม่ต้อง implement เอง

### 2.2 Post CRUD

#### 2.2.1 Index — List Posts

| ID | Requirement | รายละเอียด |
|----|-------------|-----------|
| POST-IDX-01 | List Posts | แสดง posts ของ user ที่ login อยู่ในรูปแบบตาราง |
| POST-IDX-02 | Table Columns | Serial No, Image (thumbnail), Title, Content (ตัด 50 chars), Category, Status (badge), Actions |
| POST-IDX-03 | Status Badge | `Active` = green badge, `Inactive` = red badge |
| POST-IDX-04 | Action Buttons | Edit button (link ไปหน้า edit) + Delete button (red, confirm ก่อนลบ) |
| POST-IDX-05 | Search | Input field ค้นหาจาก title และ content ด้วย `LIKE %keyword%` |
| POST-IDX-06 | Debounce Search | Debounce 500ms ก่อนส่ง request ไป server |
| POST-IDX-07 | Pagination | Server-side pagination, แสดง Previous / Page Numbers / Next |
| POST-IDX-08 | Pagination State | Disable Previous ที่หน้าแรก, Disable Next ที่หน้าสุดท้าย |
| POST-IDX-09 | Create Button | ปุ่ม "Create Post" ที่ prefetch หน้า create ตอน hover |
| POST-IDX-10 | Flash Notification | แสดง toast เมื่อ create/update/delete สำเร็จ |

#### 2.2.2 Create — สร้าง Post ใหม่

| ID | Requirement | รายละเอียด |
|----|-------------|-----------|
| POST-CRT-01 | Form Fields | Title (text), Category (select: Marvel/DC), Status (select: Active/Inactive), Content (textarea, 6 rows), Image (file input) |
| POST-CRT-02 | Image Preview | แสดง preview ทันทีหลังเลือกไฟล์ ด้วย `URL.createObjectURL()` |
| POST-CRT-03 | Validation | Server-side: title (required, string, max:255), content (required, string), category (required, string), status (required, string), image (required, image, max:2048KB) |
| POST-CRT-04 | Validation Feedback | แสดง error message ใต้แต่ละ field + red border ผ่าน `aria-invalid` |
| POST-CRT-05 | Loading State | Disable submit button + แสดง spinner (Loader2 animate-spin) ระหว่าง processing |
| POST-CRT-06 | Auto Slug | สร้าง slug อัตโนมัติจาก title ด้วย `Str::slug()` |
| POST-CRT-07 | Image Storage | เก็บที่ `storage/app/public/posts/`, เข้าถึงผ่าน `/storage/posts/filename` |
| POST-CRT-08 | User Linking | ผูก post กับ user ที่ login อยู่อัตโนมัติ (`auth()->id()`) |
| POST-CRT-09 | Redirect | หลัง create สำเร็จ redirect ไปหน้า index พร้อม flash message |
| POST-CRT-10 | Go Back Button | ปุ่มกลับไปหน้า index |

#### 2.2.3 Edit — แก้ไข Post

| ID | Requirement | รายละเอียด |
|----|-------------|-----------|
| POST-EDT-01 | Pre-fill Form | โหลดข้อมูลเดิมทุก field (title, category, status, content) |
| POST-EDT-02 | Current Image | แสดงรูปเดิมจาก storage |
| POST-EDT-03 | Replace Image | เลือกรูปใหม่ได้ → แสดง preview รูปใหม่ |
| POST-EDT-04 | Image Cleanup | ถ้าเปลี่ยนรูป → ลบรูปเก่าจาก storage อัตโนมัติ |
| POST-EDT-05 | Validation | เหมือน Create แต่ image เป็น `nullable` (ไม่จำเป็นต้องเปลี่ยนรูป) |
| POST-EDT-06 | Slug Unchanged | ไม่อัปเดต slug ตอนแก้ไข (design decision จาก video) |
| POST-EDT-07 | Redirect | หลัง update สำเร็จ redirect ไปหน้า index พร้อม flash message |

#### 2.2.4 Delete — ลบ Post

| ID | Requirement | รายละเอียด |
|----|-------------|-----------|
| POST-DEL-01 | Confirm Dialog | Browser `confirm()` ก่อนลบ — "Are you sure want to delete this post?" |
| POST-DEL-02 | Image Cleanup | ลบรูปจาก storage ก่อนลบ record |
| POST-DEL-03 | Redirect | อยู่หน้า index เดิม + flash message "Post deleted successfully" |

### 2.3 Navigation

| ID | Requirement | รายละเอียด |
|----|-------------|-----------|
| NAV-01 | Sidebar Link | เพิ่ม "Posts" link ใน sidebar ด้วย NotebookPen icon |
| NAV-02 | Breadcrumbs | แสดง breadcrumb ในทุกหน้าของ Posts |

### 2.4 Flash Messages

| ID | Requirement | รายละเอียด |
|----|-------------|-----------|
| FLASH-01 | Inertia Shared Data | ส่ง flash message ผ่าน `HandleInertiaRequests` middleware |
| FLASH-02 | Toast Position | Top-right ด้วย Sonner component |
| FLASH-03 | Toast Style | Rich colors (success = green) |
| FLASH-04 | Trigger | แสดงอัตโนมัติเมื่อได้รับ flash.message ผ่าน `useEffect` |

---

## 3. Non-Functional Requirements

| ID | Requirement | รายละเอียด |
|----|-------------|-----------|
| NFR-01 | Scalable Architecture | Service Layer + Repository Pattern แยก business logic ออกจาก controller |
| NFR-02 | Frontend-Agnostic API | Dual-Mode API: Inertia + REST JSON รองรับ framework swap |
| NFR-03 | Consistent Response Shape | ใช้ API Resources ทำให้ response format เหมือนกันทั้ง Inertia และ REST |
| NFR-04 | Type Safety | TypeScript interfaces สำหรับ Post, Pagination, Form data |
| NFR-05 | Code Reusability | Shared PostForm component ใช้ทั้ง Create และ Edit page |
| NFR-06 | Image Size Limit | สูงสุด 2MB per image |
| NFR-07 | Database Flexibility | ใช้ Eloquent ORM + migration — เปลี่ยน DB driver ได้ง่าย |
| NFR-08 | Auth Security | ทุก post route อยู่ภายใต้ `auth` middleware group |
| NFR-09 | Data Ownership | User เห็นเฉพาะ posts ของตัวเอง |
| NFR-10 | Cascade Delete | ลบ user → ลบ posts ทั้งหมดของ user ตาม |

---

## 4. Database Design

### 4.1 Entity Relationship Diagram

```
┌──────────────┐         ┌──────────────────┐
│    users      │         │      posts        │
├──────────────┤         ├──────────────────┤
│ id (PK)       │◄───────┤ user_id (FK)      │
│ name          │    1:N  │ id (PK)           │
│ email         │         │ title             │
│ password      │         │ slug (unique)     │
│ created_at    │         │ content (text)    │
│ updated_at    │         │ image (nullable)  │
│               │         │ category          │
│               │         │ status (bool)     │
│               │         │ created_at        │
│               │         │ updated_at        │
└──────────────┘         └──────────────────┘
```

### 4.2 Migration Schema

```php
// database/migrations/xxxx_xx_xx_create_posts_table.php

Schema::create('posts', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')
          ->constrained(User::class)
          ->cascadeOnDelete();
    $table->string('title');
    $table->string('slug')->unique();
    $table->text('content');
    $table->string('image')->nullable();
    $table->string('category');
    $table->boolean('status')->default(true);
    $table->timestamps();
});
```

### 4.3 Model Relationships

```php
// Post.php
class Post extends Model
{
    protected $guarded = [];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

// User.php — เพิ่ม relationship
public function posts(): HasMany
{
    return $this->hasMany(Post::class);
}
```

---

## 5. Backend Architecture

### 5.1 Architecture Overview — Layered Design

```
Request Flow:
                                                    ┌─────────────────┐
Browser ─► Route ─► Middleware (auth) ─► Controller ─┤ Inertia::render │
                                            │        └─────────────────┘
                                            │        ┌─────────────────┐
API Client ─► Route ─► Middleware ─► Controller ─────┤ JSON Response   │
                                            │        └─────────────────┘
                                            ▼
                                    ┌───────────────┐
                                    │  Form Request  │ ← Validation
                                    └───────┬───────┘
                                            ▼
                                    ┌───────────────┐
                                    │    Service     │ ← Business Logic
                                    │  (PostService) │   (slug, image, user link)
                                    └───────┬───────┘
                                            ▼
                                    ┌───────────────┐
                                    │  Repository    │ ← Data Access
                                    │ (PostRepo)     │   (queries, search, paginate)
                                    └───────┬───────┘
                                            ▼
                                    ┌───────────────┐
                                    │   Eloquent     │ ← ORM
                                    │  (Post Model)  │
                                    └───────────────┘
                                            ▼
                                    ┌───────────────┐
                                    │   Database     │
                                    └───────────────┘
```

### 5.2 Directory Structure (เสริมจาก Laravel defaults)

```
app/
├── Http/
│   ├── Controllers/
│   │   ├── PostController.php                  ← Inertia CRUD (render pages)
│   │   └── Api/
│   │       └── PostController.php              ← REST JSON CRUD
│   ├── Requests/
│   │   ├── StorePostRequest.php                ← validation สำหรับ create
│   │   └── UpdatePostRequest.php               ← validation สำหรับ edit
│   └── Resources/
│       └── PostResource.php                    ← consistent JSON shape
├── Models/
│   ├── User.php
│   └── Post.php
├── Services/
│   └── PostService.php                         ← business logic
├── Repositories/
│   ├── Contracts/
│   │   └── PostRepositoryInterface.php         ← interface
│   └── Eloquent/
│       └── PostRepository.php                  ← implementation
└── Providers/
    └── RepositoryServiceProvider.php           ← DI binding
```

### 5.3 Layer Details

#### 5.3.1 Form Requests — Validation

```php
// app/Http/Requests/StorePostRequest.php
class StorePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // auth middleware จัดการแล้ว
    }

    public function rules(): array
    {
        return [
            'title'    => ['required', 'string', 'max:255'],
            'content'  => ['required', 'string'],
            'category' => ['required', 'string'],
            'status'   => ['required', 'string'],
            'image'    => ['required', 'image', 'max:2048'],
        ];
    }
}

// app/Http/Requests/UpdatePostRequest.php
class UpdatePostRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title'    => ['required', 'string', 'max:255'],
            'content'  => ['required', 'string'],
            'category' => ['required', 'string'],
            'status'   => ['required', 'string'],
            'image'    => ['nullable', 'image', 'max:2048'],
        ];
    }
}
```

#### 5.3.2 Repository — Data Access

```php
// app/Repositories/Contracts/PostRepositoryInterface.php
interface PostRepositoryInterface
{
    public function paginateForUser(int $userId, ?string $search, int $perPage = 5): LengthAwarePaginator;
    public function findOrFail(int $id): Post;
    public function create(array $data): Post;
    public function update(Post $post, array $data): Post;
    public function delete(Post $post): bool;
}

// app/Repositories/Eloquent/PostRepository.php
class PostRepository implements PostRepositoryInterface
{
    public function paginateForUser(int $userId, ?string $search, int $perPage = 5): LengthAwarePaginator
    {
        $query = Post::where('user_id', $userId)->latest();

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%");
            });
        }

        return $query->paginate($perPage)->withQueryString();
    }

    public function findOrFail(int $id): Post
    {
        return Post::findOrFail($id);
    }

    public function create(array $data): Post
    {
        return Post::create($data);
    }

    public function update(Post $post, array $data): Post
    {
        $post->update($data);
        return $post->fresh();
    }

    public function delete(Post $post): bool
    {
        return $post->delete();
    }
}
```

#### 5.3.3 Service — Business Logic

```php
// app/Services/PostService.php
class PostService
{
    public function __construct(
        private PostRepositoryInterface $repository
    ) {}

    public function listPosts(int $userId, ?string $search, int $perPage = 5): LengthAwarePaginator
    {
        return $this->repository->paginateForUser($userId, $search, $perPage);
    }

    public function createPost(StorePostRequest $request): Post
    {
        $imagePath = $this->storeImage($request);

        return $this->repository->create([
            'user_id'  => auth()->id(),
            'title'    => $request->title,
            'slug'     => Str::slug($request->title),
            'content'  => $request->content,
            'category' => $request->category,
            'status'   => $request->status,
            'image'    => $imagePath,
        ]);
    }

    public function updatePost(UpdatePostRequest $request, Post $post): Post
    {
        $data = [
            'title'    => $request->title,
            'content'  => $request->content,
            'category' => $request->category,
            'status'   => $request->status,
        ];

        if ($request->hasFile('image')) {
            $this->deleteImage($post->image);
            $data['image'] = $this->storeImage($request);
        }

        return $this->repository->update($post, $data);
    }

    public function deletePost(Post $post): bool
    {
        if ($post->image) {
            $this->deleteImage($post->image);
        }
        return $this->repository->delete($post);
    }

    private function storeImage(FormRequest $request): ?string
    {
        if (!$request->hasFile('image')) return null;
        return $request->file('image')->store('posts', 'public');
    }

    private function deleteImage(?string $path): void
    {
        if ($path) {
            Storage::disk('public')->delete($path);
        }
    }
}
```

#### 5.3.4 API Resource — Consistent Response Shape

```php
// app/Http/Resources/PostResource.php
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
            'image'      => $this->image,
            'image_url'  => $this->image ? Storage::url($this->image) : null,
            'created_at' => $this->created_at->toISOString(),
            'updated_at' => $this->updated_at->toISOString(),
        ];
    }
}
```

#### 5.3.5 Service Provider — Dependency Injection

```php
// app/Providers/RepositoryServiceProvider.php
class RepositoryServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(
            PostRepositoryInterface::class,
            PostRepository::class
        );
    }
}

// bootstrap/providers.php — เพิ่ม
return [
    // ...existing providers
    App\Providers\RepositoryServiceProvider::class,
];
```

### 5.4 Controllers — Dual-Mode

#### 5.4.1 Inertia Controller (สำหรับ React/Vue/Svelte)

```php
// app/Http/Controllers/PostController.php
class PostController extends Controller
{
    public function __construct(private PostService $postService) {}

    public function index(Request $request)
    {
        $posts = $this->postService->listPosts(
            auth()->id(),
            $request->search,
            perPage: 5
        );

        return Inertia::render('Posts/Index', [
            'posts' => PostResource::collection($posts),
        ]);
    }

    public function create()
    {
        return Inertia::render('Posts/Create');
    }

    public function store(StorePostRequest $request)
    {
        $this->postService->createPost($request);

        return to_route('posts.index')
            ->with('message', 'Post created successfully.');
    }

    public function edit(Post $post)
    {
        return Inertia::render('Posts/Edit', [
            'postData' => new PostResource($post),
        ]);
    }

    public function update(UpdatePostRequest $request, Post $post)
    {
        $this->postService->updatePost($request, $post);

        return to_route('posts.index')
            ->with('message', 'Post updated successfully.');
    }

    public function destroy(Post $post)
    {
        $this->postService->deletePost($post);

        return to_route('posts.index')
            ->with('message', 'Post deleted successfully.');
    }
}
```

#### 5.4.2 REST API Controller (สำหรับ Angular / standalone SPA)

```php
// app/Http/Controllers/Api/PostController.php
class PostController extends Controller
{
    public function __construct(private PostService $postService) {}

    public function index(Request $request)
    {
        $posts = $this->postService->listPosts(
            auth()->id(),
            $request->search,
            perPage: $request->integer('per_page', 5)
        );

        return PostResource::collection($posts);
    }

    public function store(StorePostRequest $request)
    {
        $post = $this->postService->createPost($request);

        return (new PostResource($post))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Post $post)
    {
        return new PostResource($post);
    }

    public function update(UpdatePostRequest $request, Post $post)
    {
        $post = $this->postService->updatePost($request, $post);

        return new PostResource($post);
    }

    public function destroy(Post $post)
    {
        $this->postService->deletePost($post);

        return response()->json(['message' => 'Post deleted successfully.'], 200);
    }
}
```

### 5.5 Routes

```php
// routes/web.php
Route::middleware('auth')->group(function () {
    Route::resource('posts', PostController::class);
});

// routes/api.php
Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('posts', Api\PostController::class);
});
```

### 5.6 Flash Message Middleware

```php
// app/Http/Middleware/HandleInertiaRequests.php — เพิ่มใน share()
public function share(Request $request): array
{
    return [
        ...parent::share($request),
        'flash' => [
            'message' => fn () => $request->session()->get('message'),
        ],
    ];
}
```

---

## 6. API Design — Request / Response Contracts

### 6.1 Route Table

| Method | Inertia Route | API Route | Action | Description |
|--------|--------------|-----------|--------|-------------|
| `GET` | `/posts` | `/api/posts` | index | รายการ posts + search + paginate |
| `GET` | `/posts/create` | — | create | แสดงฟอร์มสร้าง (Inertia only) |
| `POST` | `/posts` | `/api/posts` | store | บันทึก post ใหม่ |
| `GET` | `/posts/{post}/edit` | — | edit | แสดงฟอร์มแก้ไข (Inertia only) |
| `GET` | — | `/api/posts/{post}` | show | ดูรายละเอียด post (API only) |
| `PUT/PATCH` | `/posts/{post}` | `/api/posts/{post}` | update | อัปเดต post |
| `DELETE` | `/posts/{post}` | `/api/posts/{post}` | destroy | ลบ post |

### 6.2 Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `search` | string | `null` | ค้นหาจาก title, content |
| `page` | int | `1` | หน้าปัจจุบัน |
| `per_page` | int | `5` | จำนวนต่อหน้า (API only) |

### 6.3 Request Body — Store / Update

```
POST /posts (multipart/form-data)
{
    "title":    "Iron Man",        // required, string, max:255
    "category": "Marvel",          // required, string
    "status":   "1",               // required, string ("1" = active, "0" = inactive)
    "content":  "Demo content...", // required, string
    "image":    <File>             // required (store) / nullable (update), image, max:2048KB
}
```

### 6.4 Response Shape — Paginated List

```jsonc
{
    "data": [
        {
            "id": 1,
            "title": "Iron Man",
            "slug": "iron-man",
            "content": "Demo content...",
            "category": "Marvel",
            "status": true,
            "image": "posts/abc123.jpg",
            "image_url": "/storage/posts/abc123.jpg",
            "created_at": "2026-03-31T10:00:00.000Z",
            "updated_at": "2026-03-31T10:00:00.000Z"
        }
        // ...more posts
    ],
    "links": [
        { "url": null,                       "label": "&laquo; Previous", "active": false },
        { "url": "/posts?page=1",            "label": "1",               "active": true  },
        { "url": "/posts?page=2",            "label": "2",               "active": false },
        { "url": "/posts?page=2",            "label": "Next &raquo;",    "active": false }
    ],
    "meta": {
        "current_page": 1,
        "last_page": 2,
        "per_page": 5,
        "total": 6,
        "from": 1,
        "to": 5
    }
}
```

### 6.5 Response Shape — Single Post

```jsonc
{
    "data": {
        "id": 1,
        "title": "Iron Man",
        "slug": "iron-man",
        "content": "Demo content for Iron Man post...",
        "category": "Marvel",
        "status": true,
        "image": "posts/abc123.jpg",
        "image_url": "/storage/posts/abc123.jpg",
        "created_at": "2026-03-31T10:00:00.000Z",
        "updated_at": "2026-03-31T10:00:00.000Z"
    }
}
```

### 6.6 Error Responses

```jsonc
// Validation Error (422)
{
    "message": "The title field is required.",
    "errors": {
        "title": ["The title field is required."],
        "image": ["The image field is required.", "The image must not be greater than 2048 kilobytes."]
    }
}

// Not Found (404)
{
    "message": "No query results for model [App\\Models\\Post] 999."
}

// Unauthorized (401)
{
    "message": "Unauthenticated."
}
```

---

## 7. Frontend Architecture

### 7.1 Component Tree

```
resources/js/
├── types/
│   └── post.ts                         ← TypeScript interfaces
├── Pages/
│   └── Posts/
│       ├── Index.tsx                    ← list + search + pagination
│       ├── Create.tsx                   ← create form
│       └── Edit.tsx                     ← edit form
├── Components/
│   ├── Posts/
│   │   ├── PostForm.tsx                ← ♻️ shared form (create & edit)
│   │   ├── PostTable.tsx               ← table with columns
│   │   ├── PostStatusBadge.tsx         ← active/inactive badge
│   │   └── SearchBar.tsx               ← search input + debounce
│   └── Pagination/
│       └── InertiaPagination.tsx        ← pagination controls
├── Layouts/
│   └── AppLayout.tsx                   ← sidebar + Sonner toaster
└── Components/ui/                      ← ShadCN components (auto-generated)
    ├── button.tsx
    ├── card.tsx
    ├── input.tsx
    ├── select.tsx
    ├── table.tsx
    ├── textarea.tsx
    ├── badge.tsx
    ├── label.tsx
    └── sonner.tsx
```

### 7.2 TypeScript Types

```typescript
// resources/js/types/post.ts

export interface Post {
    id: number;
    title: string;
    slug: string;
    content: string;
    category: string;
    status: boolean;
    image: string | null;
    image_url: string | null;
    created_at: string;
    updated_at: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export interface PaginatedResponse<T> {
    data: T[];
    links: PaginationLink[];
    meta: PaginationMeta;
}

export type PaginatedPosts = PaginatedResponse<Post>;

export interface PostFormData {
    title: string;
    category: string;
    status: string;
    content: string;
    image: File | null;
}
```

### 7.3 Key Component Designs

#### 7.3.1 PostForm — Shared Form Component

ลดการ duplicate code โดยแยก form logic เป็น shared component:

```tsx
// การใช้งาน

// Create page
<PostForm
    mode="create"
    onSubmit={(data) => post(route('posts.store'), { data })}
/>

// Edit page
<PostForm
    mode="edit"
    initialData={postData}
    onSubmit={(data) => router.post(`/posts/${postData.id}`, { _method: 'put', ...data })}
/>
```

**Props**:
- `mode: 'create' | 'edit'` — กำหนดว่าอยู่ mode ไหน
- `initialData?: Post` — ข้อมูลเดิมสำหรับ edit mode
- `onSubmit: (data: PostFormData) => void` — callback เมื่อ submit

**ข้อดีเทียบกับ transcript**:
- Transcript copy-paste ทั้ง create.tsx ไปเป็น edit.tsx แล้วแก้ → duplicate code ~200 lines
- Shared component ทำให้แก้ form layout/validation ที่เดียวมีผลทั้ง 2 หน้า

#### 7.3.2 SearchBar — Debounced Search

```tsx
// ใช้ useMemo + lodash.debounce + router.get
const handleSearch = useMemo(
    () => debounce((query: string) => {
        router.get('/posts', { search: query }, {
            preserveState: true,
            replace: true,
        });
    }, 500),
    []
);
```

#### 7.3.3 InertiaPagination — Reusable Pagination

```tsx
interface Props {
    links: PaginationLink[];
    from: number;
    to: number;
    total: number;
}
```

- Render Previous / Page Numbers / Next
- Disable buttons เมื่อ `url === null`
- Active page ใช้ `variant="default"`, อื่นๆ ใช้ `variant="outline"`
- ใช้ `dangerouslySetInnerHTML` สำหรับ label (เพราะ Laravel ส่ง HTML entities)

### 7.4 ShadCN Components ที่ต้องติดตั้ง

```bash
npx shadcn@latest add button card input select table textarea badge label
npx shadcn@latest add sonner  # สำหรับ toast notification
```

### 7.5 Additional NPM Packages

```bash
npm install lodash
npm install -D @types/lodash
```

---

## 8. Implementation Roadmap

### Phase 1 — Foundation (Backend Core)

| Step | Task | Verification |
|------|------|-------------|
| 1.1 | Install Laravel 12 `laravel new crud-inertia --react` | `localhost:8000` แสดง welcome page |
| 1.2 | Register user ทดสอบ auth | Login/register ทำงาน |
| 1.3 | Initialize git: `git init && git add . && git commit -m "initial"` | Clean git history |
| 1.4 | Create model + migration + controller: `php artisan make:model Post -mcr` | ได้ 3 files |
| 1.5 | Define migration schema (ตาม section 4.2) | `php artisan migrate` สำเร็จ |
| 1.6 | Setup model relationships + guarded (ตาม section 4.3) | Tinker test relationship |
| 1.7 | Create storage symlink: `php artisan storage:link` | `/storage` → `public/storage` |
| 1.8 | **Git commit**: "feat: post model, migration, relationships" | — |

### Phase 2 — Backend Layers

| Step | Task | Verification |
|------|------|-------------|
| 2.1 | Create `PostRepositoryInterface` + `PostRepository` | — |
| 2.2 | Create `PostService` | — |
| 2.3 | Create `StorePostRequest` + `UpdatePostRequest` | — |
| 2.4 | Create `PostResource` | — |
| 2.5 | Create `RepositoryServiceProvider` + register | — |
| 2.6 | Implement Inertia `PostController` (ใช้ service injection) | — |
| 2.7 | Define resource route ใน `web.php` | `php artisan route:list` แสดง post routes |
| 2.8 | Add flash message sharing ใน `HandleInertiaRequests` | — |
| 2.9 | **Git commit**: "feat: backend layers — service, repository, form requests" | — |

### Phase 3 — Frontend Pages

| Step | Task | Verification |
|------|------|-------------|
| 3.1 | Install ShadCN components (button, card, input, select, table, textarea, badge, label, sonner) | Components available |
| 3.2 | Install lodash + @types/lodash | — |
| 3.3 | Create TypeScript types (`types/post.ts`) | No TS errors |
| 3.4 | Add Posts link to sidebar (`app-sidebar.tsx`) | Sidebar shows Posts |
| 3.5 | Add Sonner Toaster to `AppLayout.tsx` | — |
| 3.6 | Build `InertiaPagination` component | — |
| 3.7 | Build `PostStatusBadge` component | — |
| 3.8 | Build `SearchBar` component | — |
| 3.9 | Build `PostTable` component | — |
| 3.10 | Build `PostForm` shared component | — |
| 3.11 | Build `Posts/Index.tsx` page | `/posts` แสดงตาราง + search + pagination |
| 3.12 | Build `Posts/Create.tsx` page | ฟอร์ม + validation + image preview |
| 3.13 | Build `Posts/Edit.tsx` page | Pre-fill + image replace |
| 3.14 | **Git commit**: "feat: frontend pages — index, create, edit" | — |

### Phase 4 — UX Polish & Testing

| Step | Task | Verification |
|------|------|-------------|
| 4.1 | Flash message → toast notification (useEffect + Sonner) | Toast แสดงหลัง create/update/delete |
| 4.2 | Validation error display + aria-invalid red borders | Submit empty → red borders + messages |
| 4.3 | Image preview on create (createObjectURL) | เลือกไฟล์ → แสดง preview |
| 4.4 | Image preview on edit (current + new) | เห็นรูปเดิม + เปลี่ยนได้ |
| 4.5 | Delete confirmation dialog | Confirm → ลบ, Cancel → ไม่ลบ |
| 4.6 | Loading spinner on form submit | ปุ่ม disabled + spinner ระหว่าง processing |
| 4.7 | Prefetch create page on hover | Hover ปุ่ม → preload page |
| 4.8 | Test Search ค้นหาทำงานถูกต้อง + debounce | — |
| 4.9 | Test Pagination ทุก page + disabled states | — |
| 4.10 | Test CRUD ครบทุก operation | — |
| 4.11 | **Git commit**: "feat: UX polish — toasts, validation, image preview" | — |

### Phase 5 — REST API Layer (Framework Swap Ready)

| Step | Task | Verification |
|------|------|-------------|
| 5.1 | Create `Api\PostController` (inject same PostService) | — |
| 5.2 | Define API routes ใน `api.php` with Sanctum | `php artisan route:list --path=api` |
| 5.3 | Test API: `GET /api/posts` | JSON response ถูกต้อง |
| 5.4 | Test API: `POST /api/posts` (multipart) | Status 201 + post created |
| 5.5 | Test API: `PUT /api/posts/{id}` | Post updated |
| 5.6 | Test API: `DELETE /api/posts/{id}` | Post deleted |
| 5.7 | ทดสอบว่า Inertia routes ยังทำงานปกติ | ไม่กระทบ |
| 5.8 | **Git commit**: "feat: REST API layer — framework swap ready" | — |

### Phase 6 — Final Verification

| Step | Task | Verification |
|------|------|-------------|
| 6.1 | `php artisan test` | All tests pass |
| 6.2 | Full manual test: Register → Login → CRUD → Search → Paginate → Logout | ทุก feature ทำงาน |
| 6.3 | Verify API works standalone (Postman / curl) | ใช้ได้โดยไม่ต้องมี frontend |
| 6.4 | **Git tag**: `v1.0.0` | — |

---

## 9. Framework Swapping Strategy

### 9.1 Overview

```
                        ┌─────────────────────────────────────────────┐
                        │              Backend (Laravel 12)           │
                        │                                             │
                        │  PostService → PostRepository → Eloquent   │
                        │        ▲                ▲                    │
                        │        │                │                    │
                        │  ┌─────┴─────┐   ┌─────┴──────┐            │
                        │  │  Inertia   │   │  REST API  │            │
                        │  │ Controller │   │ Controller │            │
                        │  └─────┬─────┘   └─────┬──────┘            │
                        └────────┼───────────────┼────────────────────┘
                                 │               │
                    ┌────────────┼──┐        ┌───┼────────────┐
                    │  Inertia SPA  │        │  Standalone    │
                    │  (monolith)   │        │  SPA / Mobile  │
                    ├───────────────┤        ├────────────────┤
                    │ ✅ React       │        │ ✅ Angular      │
                    │ ✅ Vue         │        │ ✅ Svelte       │
                    │ ✅ Svelte      │        │ ✅ React Native │
                    └───────────────┘        │ ✅ Flutter      │
                                             └────────────────┘
```

### 9.2 Scenario A: เปลี่ยนเป็น Vue / Svelte (ภายใน Inertia)

**ความยากง่าย**: ⭐ ง่าย — Inertia มี official adapter สำหรับ Vue และ Svelte

**สิ่งที่ต้องทำ**:
1. ติดตั้ง Inertia Vue/Svelte adapter
2. Rewrite pages/components ด้วย framework ใหม่
3. Backend **ไม่ต้องเปลี่ยนแม้แต่บรรทัดเดียว**

**สิ่งที่ไม่ต้องเปลี่ยน** (เพราะ architecture ที่ออกแบบ):
- ❌ Service Layer
- ❌ Repository
- ❌ Form Requests
- ❌ API Resources
- ❌ Routes
- ❌ Middleware
- ❌ Database

### 9.3 Scenario B: เปลี่ยนเป็น Angular (standalone SPA)

**ความยากง่าย**: ⭐⭐ ปานกลาง — ใช้ REST API แทน Inertia

**สิ่งที่ต้องทำ**:
1. สร้าง Angular project แยก (เช่น `ng new posts-app`)
2. ใช้ REST API routes (`/api/posts`) ที่เตรียมไว้ใน Phase 5
3. ตั้งค่า auth ผ่าน Laravel Sanctum SPA Authentication
4. Implement Angular components (table, form, pagination)
5. Configure CORS ใน Laravel ถ้า frontend อยู่คนละ domain

**สิ่งที่ไม่ต้องเปลี่ยน** (เพราะ Dual-Mode):
- ❌ PostService
- ❌ PostRepository
- ❌ Form Requests (validation rules เดิม)
- ❌ PostResource (response shape เดิม)
- ❌ Database / Migrations

**สิ่งที่ต้องเพิ่ม**:
- ✅ CORS configuration
- ✅ Sanctum SPA config (`SANCTUM_STATEFUL_DOMAINS`)
- ✅ Angular HttpClient service
- ✅ Angular components & routing

### 9.4 Scenario C: Mobile App (React Native / Flutter)

**ความยากง่าย**: ⭐⭐ ปานกลาง — ใช้ REST API + token-based auth

**สิ่งที่ต้องทำ**:
1. ใช้ REST API routes (`/api/posts`)
2. เปลี่ยนจาก Sanctum SPA auth เป็น Sanctum token auth
3. Build mobile app ที่ consume API

### 9.5 Key Design Decisions ที่ทำให้ Swap ได้ง่าย

| Decision | ทำไม |
|----------|------|
| Service Layer | Business logic อยู่ที่เดียว — controller เป็นแค่ adapter |
| Repository Interface | เปลี่ยน data source ได้โดยไม่กระทบ service |
| Form Requests | Validation rules แยกจาก controller — ใช้ร่วมได้ทั้ง Inertia + API |
| API Resources | Response shape เหมือนกัน 100% ไม่ว่าจะเรียกจาก Inertia หรือ REST |
| Dual Controllers | Controller แยกตาม transport (Inertia vs JSON) แต่ share service เดียวกัน |

---

## 10. Future Enhancements

เมื่อ MVP เสร็จแล้ว สามารถเพิ่ม features เหล่านี้ได้โดย architecture รองรับอยู่แล้ว:

### 10.1 Short-term

| Feature | รายละเอียด | Layer ที่ต้องแก้ |
|---------|-----------|----------------|
| **Category as Model** | ยกออกจาก string เป็น `Category` model + FK | Migration, Repository, Service |
| **Rich Text Editor** | ใช้ TipTap/Quill สำหรับ content | Frontend only |
| **Image Optimization** | Resize/compress ด้วย Intervention Image | Service only |
| **Sorting** | Sort by title, date, status | Repository |
| **Filters** | Filter by category, status | Repository |
| **Soft Deletes** | ใช้ SoftDeletes trait + trash/restore | Model, Repository, Service |

### 10.2 Medium-term

| Feature | รายละเอียด | Layer ที่ต้องแก้ |
|---------|-----------|----------------|
| **Authorization** | Policy-based access control | Policy + Controller |
| **Multi-image Upload** | หลายรูปต่อ post | Migration, Service, Frontend |
| **Tags** | Many-to-many relationship | New Model + Migration |
| **API Rate Limiting** | Throttle API requests | Route middleware |
| **Caching** | Cache query results | Repository |
| **Testing** | Feature + Unit tests | New test files |

### 10.3 Long-term

| Feature | รายละเอียด | Layer ที่ต้องแก้ |
|---------|-----------|----------------|
| **Multi-tenancy** | หลาย organization | Middleware, Repository |
| **Queue** | Image processing แบบ async | Queue Job + Service |
| **Full-text Search** | ใช้ Laravel Scout + Meilisearch | Repository |
| **Audit Log** | ติดตามการเปลี่ยนแปลง | Observer / Event |
| **Notification System** | Email/push เมื่อมี post ใหม่ | Notification, Event |

---

## Appendix A: Differences from Transcript

จุดที่ architecture นี้ **แตกต่าง** จากที่ทำใน video (และทำไม):

| Transcript (Video) | Architecture นี้ | เหตุผล |
|--------------------|-----------------|--------|
| Validation อยู่ใน controller | แยกเป็น Form Request classes | Reusable, testable, DRY |
| Business logic อยู่ใน controller | แยกเป็น Service Layer | Controller ไม่ควรมี logic |
| Query อยู่ใน controller | แยกเป็น Repository | Abstraction + testability |
| Copy-paste create.tsx → edit.tsx | Shared `PostForm` component | DRY, แก้ที่เดียว |
| ไม่มี API Resource | มี `PostResource` | Consistent response shape |
| ไม่มี REST API | มี Dual-Mode (Inertia + REST) | รองรับ framework swap |
| `any` type ใน TypeScript | Proper interfaces ใน `types/post.ts` | Type safety |
| Browser `confirm()` สำหรับ delete | เริ่มจาก `confirm()` (เหมือน video) | เปลี่ยนเป็น AlertDialog ภายหลังได้ |
| `console.log` debug | ลบออก ใช้ proper error handling | Production ready |

---

## Appendix B: Commands Cheat Sheet

```bash
# === Installation ===
laravel new crud-inertia                    # เลือก: react, laravel, phpunit
cd crud-inertia
composer run dev                            # Start dev server

# === Model + Migration ===
php artisan make:model Post -mcr            # Model + Migration + Resource Controller
php artisan migrate                         # Run migrations
php artisan storage:link                    # Symlink storage → public

# === Backend Layers (manual create) ===
mkdir -p app/Services
mkdir -p app/Repositories/Contracts
mkdir -p app/Repositories/Eloquent
mkdir -p app/Http/Controllers/Api

# === ShadCN Components ===
npx shadcn@latest add button card input select table textarea badge label
npx shadcn@latest add sonner

# === NPM Packages ===
npm install lodash
npm install -D @types/lodash

# === Routes Check ===
php artisan route:list --path=posts

# === Testing ===
php artisan test
```

---

> **สร้างเอกสารนี้จาก**: YouTube transcript analysis + scalable architecture design
> **Author**: GitHub Copilot
> **Last Updated**: 2026-03-31
