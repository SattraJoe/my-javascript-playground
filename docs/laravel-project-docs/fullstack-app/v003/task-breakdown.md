# Task Breakdown — Fullstack CRUD App Implementation

**Document:** Task Breakdown  
**Created:** March 31, 2026  
**Source:** [YouTube — Decode Mania](https://www.youtube.com/watch?v=-9HyHaveptU) (transcript)  
**Related Documents:**
- [requirements-analysis.md](requirements-analysis.md) — Requirements Analysis
- [architecture-design.md](architecture-design.md) — Scalable & Portable Architecture

---

## Overview

แบ่ง implementation เป็น **17 phases** จาก project setup จนถึง production prep  
แต่ละ phase ระบุ:
- ไฟล์ที่ต้องสร้าง/แก้ไข (path)
- Commands ที่ต้องรัน
- Packages ที่ต้องติดตั้ง
- Acceptance Criteria

**Estimated Total:** 3–5 วัน (solo developer, experienced)

---

## Table of Contents

| Phase | หัวข้อ | Priority | Est. Time |
|-------|--------|----------|-----------|
| 1 | [Project Setup](#phase-1-project-setup) | 🔴 Must | 30 min |
| 2 | [Database](#phase-2-database) | 🔴 Must | 45 min |
| 3 | [Service Layer](#phase-3-service-layer) | 🔴 Must | 1.5 hr |
| 4 | [Form Requests](#phase-4-form-requests) | 🔴 Must | 30 min |
| 5 | [API Resources](#phase-5-api-resources) | 🟡 Should | 30 min |
| 6 | [Policy & Authorization](#phase-6-policy--authorization) | 🟡 Should | 30 min |
| 7 | [Inertia Controllers (Web)](#phase-7-inertia-controllers-web) | 🔴 Must | 1.5 hr |
| 8 | [REST API Controllers](#phase-8-rest-api-controllers) | 🟡 Should | 1 hr |
| 9 | [Flash Messages & Toast](#phase-9-flash-messages--toast) | 🔴 Must | 30 min |
| 10 | [Frontend — Shared Types & Components](#phase-10-frontend--shared-types--components) | 🔴 Must | 45 min |
| 11 | [Frontend — Index Page](#phase-11-frontend--index-page) | 🔴 Must | 2 hr |
| 12 | [Frontend — Create Page](#phase-12-frontend--create-page) | 🔴 Must | 2 hr |
| 13 | [Frontend — Edit Page](#phase-13-frontend--edit-page) | 🔴 Must | 1.5 hr |
| 14 | [Frontend — Delete](#phase-14-frontend--delete) | 🔴 Must | 30 min |
| 15 | [Sidebar & Navigation](#phase-15-sidebar--navigation) | 🔴 Must | 15 min |
| 16 | [Testing & QA](#phase-16-testing--qa) | 🟡 Should | 2 hr |
| 17 | [Production Prep (Optional)](#phase-17-production-prep-optional) | 🟢 Nice | 2 hr |

**Legend:** 🔴 Must = MVP, 🟡 Should = Production-quality, 🟢 Nice = Optimization

---

## Phase 1: Project Setup

### Goal
สร้าง Laravel 12 project ด้วย React Starter Kit, configure database

### Commands

```bash
# 1. สร้าง Laravel project ด้วย React starter kit
laravel new myproject
# เลือก: react → Laravel auth → PHPUnit

# 2. เข้า project directory
cd myproject

# 3. Initialize git
git init
git add -A
git commit -m "Initial commit: Laravel 12 + React Starter Kit"

# 4. Start development servers
composer run dev          # PHP server + Vite
# หรือแยก:
# php artisan serve       # Backend
# npm run dev             # Vite (frontend)
```

### Files to Modify

| File | การเปลี่ยน |
|------|-----------|
| `.env` | Configure database (MySQL/PG) |

### .env Configuration

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=crud_app
DB_USERNAME=root
DB_PASSWORD=

# หรือ PostgreSQL:
# DB_CONNECTION=pgsql
# DB_PORT=5432
```

### Acceptance Criteria

- [ ] `http://localhost:8000` แสดง Laravel welcome page
- [ ] Register → Login → Dashboard ทำงานปกติ
- [ ] Settings (Profile, Password, Appearance) ทำงานปกติ
- [ ] Database connection สำเร็จ (ไม่มี error เมื่อ migrate)

---

## Phase 2: Database

### Goal
สร้าง posts table, Post model พร้อม relationships, Factory, Seeder

### Commands

```bash
# 1. สร้าง Model + Migration + Controller (Resource) + Factory + Seeder
php artisan make:model Post -mcr --factory --seed

# 2. รัน migration
php artisan migrate

# 3. (Optional) Seed demo data
php artisan db:seed --class=PostSeeder
```

### Files to Create/Modify

#### 2.1 Migration

**File:** `database/migrations/xxxx_create_posts_table.php`

```php
public function up(): void
{
    Schema::create('posts', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')
              ->constrained()
              ->cascadeOnDelete();
        $table->string('title');
        $table->string('slug')->unique();
        $table->text('content');
        $table->string('category');
        $table->boolean('status')->default(true);
        $table->string('image')->nullable();
        $table->timestamps();

        // Performance indexes
        $table->index(['user_id', 'created_at']);
    });
}
```

> **Note:** Full-text index เพิ่มทีหลังเมื่อ search เป็น bottleneck  
> MySQL 8+: `$table->fullText(['title', 'content']);`

#### 2.2 Post Model

**File:** `app/Models/Post.php`

```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Post extends Model
{
    use HasFactory;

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

#### 2.3 User Model (add relationship)

**File:** `app/Models/User.php` (modify)

```php
// เพิ่ม method:
public function posts(): HasMany
{
    return $this->hasMany(Post::class);
}
```

#### 2.4 PostFactory

**File:** `database/factories/PostFactory.php`

```php
namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class PostFactory extends Factory
{
    public function definition(): array
    {
        $title = fake()->sentence(3);

        return [
            'user_id'  => User::factory(),
            'title'    => $title,
            'slug'     => Str::slug($title) . '-' . fake()->unique()->randomNumber(4),
            'content'  => fake()->paragraphs(3, true),
            'category' => fake()->randomElement(['Marvel', 'DC']),
            'status'   => fake()->boolean(80), // 80% active
            'image'    => null,
        ];
    }
}
```

#### 2.5 PostSeeder

**File:** `database/seeders/PostSeeder.php`

```php
namespace Database\Seeders;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Seeder;

class PostSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::first() ?? User::factory()->create([
            'name'  => 'Demo User',
            'email' => 'demo@example.com',
        ]);

        Post::factory()->count(15)->create([
            'user_id' => $user->id,
        ]);
    }
}
```

### Acceptance Criteria

- [ ] `php artisan migrate` สำเร็จ ไม่มี error
- [ ] posts table มีทุก column ตาม schema
- [ ] `Post::factory()->create()` สร้าง record ได้
- [ ] `$user->posts` return collection ของ Post
- [ ] `$post->user` return User instance
- [ ] Seeder สร้าง 15 demo posts สำเร็จ

---

## Phase 3: Service Layer

### Goal
สร้าง PostServiceInterface + PostService + bind ใน AppServiceProvider

### Files to Create

#### 3.1 Interface

**File:** `app/Contracts/PostServiceInterface.php`

ดูโค้ดเต็มใน [architecture-design.md § 4.1](architecture-design.md#41-interface-definition)

```
Methods:
- list(int $userId, ?string $search, int $perPage): LengthAwarePaginator
- create(int $userId, array $data, ?UploadedFile $image): Post
- update(Post $post, array $data, ?UploadedFile $image): Post
- delete(Post $post): bool
```

#### 3.2 Service Implementation

**File:** `app/Services/PostService.php`

ดูโค้ดเต็มใน [architecture-design.md § 4.2](architecture-design.md#42-service-implementation)

```
Key features:
- list: scoped by user_id, LIKE search on title+content, paginate
- create: generate unique slug, store image
- update: swap image (store new, delete old)
- delete: cleanup image file
- generateUniqueSlug: handle collision
```

#### 3.3 Service Provider Binding

**File:** `app/Providers/AppServiceProvider.php` (modify)

```php
use App\Contracts\PostServiceInterface;
use App\Services\PostService;

public function register(): void
{
    $this->app->bind(PostServiceInterface::class, PostService::class);
}
```

### Acceptance Criteria

- [ ] `app()->make(PostServiceInterface::class)` return PostService instance
- [ ] `PostService::list()` return paginated posts ของ user
- [ ] `PostService::create()` สร้าง post + slug + image ได้
- [ ] `PostService::update()` update post + swap image ได้
- [ ] `PostService::delete()` ลบ post + image file ได้
- [ ] Slug collision: "iron-man" → "iron-man-1" → "iron-man-2"

---

## Phase 4: Form Requests

### Goal
สร้าง StorePostRequest + UpdatePostRequest สำหรับ validation

### Commands

```bash
php artisan make:request StorePostRequest
php artisan make:request UpdatePostRequest
```

### Files to Create

**File:** `app/Http/Requests/StorePostRequest.php`  
**File:** `app/Http/Requests/UpdatePostRequest.php`

ดูโค้ดเต็มใน [architecture-design.md § 5](architecture-design.md#5-form-request-classes)

### Validation Rules Summary

| Field | StorePostRequest | UpdatePostRequest |
|-------|-----------------|-------------------|
| title | required, string, max:255 | required, string, max:255 |
| content | required, string | required, string |
| category | required, string | required, string |
| status | required, string | required, string |
| image | **required**, image, mimes:jpeg,png,gif,webp, max:2048 | **nullable**, image, mimes:jpeg,png,gif,webp, max:2048 |

### Acceptance Criteria

- [ ] `StorePostRequest` reject ถ้าไม่มี title → 422 + error message
- [ ] `StorePostRequest` reject ถ้า image > 2MB → 422 + error message
- [ ] `StorePostRequest` reject ถ้า image เป็น .pdf → 422 + error message
- [ ] `UpdatePostRequest` อนุญาต image เป็น null (ไม่เปลี่ยนรูป)
- [ ] `UpdatePostRequest` authorize ตรวจ ownership ด้วย Policy

---

## Phase 5: API Resources

### Goal
สร้าง PostResource + PostCollection สำหรับ consistent JSON response

### Commands

```bash
php artisan make:resource PostResource
php artisan make:resource PostCollection --collection
```

### Files to Create

**File:** `app/Http/Resources/PostResource.php`  
**File:** `app/Http/Resources/PostCollection.php`

ดูโค้ดเต็มใน [architecture-design.md § 6](architecture-design.md#6-api-resources)

### Acceptance Criteria

- [ ] `PostResource` return `image_url` (full URL, ไม่ใช่ path)
- [ ] `PostResource` return `created_at` ใน ISO 8601 format
- [ ] `PostCollection` return `data`, `meta`, `links` structure

---

## Phase 6: Policy & Authorization

### Goal
สร้าง PostPolicy ป้องกัน user แก้ไข/ลบ post ของคนอื่น

### Commands

```bash
php artisan make:policy PostPolicy --model=Post
```

### Files to Create

**File:** `app/Policies/PostPolicy.php`

ดูโค้ดเต็มใน [architecture-design.md § 7](architecture-design.md#7-authorization-policy)

### Usage ใน Controller

```php
// ใน edit/update/destroy methods:
$this->authorize('update', $post);
$this->authorize('delete', $post);
```

### Acceptance Criteria

- [ ] User A ไม่สามารถ edit post ของ User B → 403
- [ ] User A ไม่สามารถ delete post ของ User B → 403
- [ ] User A สามารถ edit/delete post ของตัวเอง → 200

---

## Phase 7: Inertia Controllers (Web)

### Goal
สร้าง PostController (thin) ใช้ PostService, Resource routes

### Files to Modify

**File:** `app/Http/Controllers/PostController.php`

```php
namespace App\Http\Controllers;

use App\Contracts\PostServiceInterface;
use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Models\Post;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PostController extends Controller
{
    public function __construct(
        private PostServiceInterface $postService,
    ) {}

    public function index(Request $request)
    {
        $posts = $this->postService->list(
            $request->user()->id,
            $request->input('search'),
            perPage: 5,
        );

        return Inertia::render('posts/index', [
            'posts' => $posts,
        ]);
    }

    public function create()
    {
        return Inertia::render('posts/create');
    }

    public function store(StorePostRequest $request)
    {
        $this->postService->create(
            $request->user()->id,
            $request->validated(),
            $request->file('image'),
        );

        return to_route('posts.index')
            ->with('message', 'Post created successfully');
    }

    public function edit(Post $post)
    {
        $this->authorize('update', $post);

        return Inertia::render('posts/edit', [
            'postData' => $post,
        ]);
    }

    public function update(UpdatePostRequest $request, Post $post)
    {
        $this->postService->update(
            $post,
            $request->validated(),
            $request->file('image'),
        );

        return to_route('posts.index')
            ->with('message', 'Post updated successfully');
    }

    public function destroy(Post $post)
    {
        $this->authorize('delete', $post);

        $this->postService->delete($post);

        return to_route('posts.index')
            ->with('message', 'Post deleted successfully');
    }
}
```

### Routes

**File:** `routes/web.php` (modify)

```php
use App\Http\Controllers\PostController;

Route::middleware(['auth', 'verified'])->group(function () {
    // ... existing dashboard route ...

    Route::resource('posts', PostController::class)
        ->except(['show']); // ไม่มี show page ในวิดีโอ
});
```

### Acceptance Criteria

- [ ] `GET /posts` แสดง index page พร้อม data
- [ ] `GET /posts/create` แสดง create form
- [ ] `POST /posts` สร้าง post → redirect ไป index + flash
- [ ] `GET /posts/{id}/edit` แสดง edit form พร้อม pre-fill
- [ ] `PUT /posts/{id}` update post → redirect ไป index + flash
- [ ] `DELETE /posts/{id}` ลบ post → redirect ไป index + flash

---

## Phase 8: REST API Controllers

### Goal
สร้าง Api\V1\PostController + API routes สำหรับ Angular/Mobile/3rd-party

### Commands

```bash
php artisan make:controller Api/V1/PostController --api
```

### Files to Create

**File:** `app/Http/Controllers/Api/V1/PostController.php`

```php
namespace App\Http\Controllers\Api\V1;

use App\Contracts\PostServiceInterface;
use App\Http\Controllers\Controller;
use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Http\Resources\PostCollection;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function __construct(
        private PostServiceInterface $postService,
    ) {}

    public function index(Request $request)
    {
        $posts = $this->postService->list(
            $request->user()->id,
            $request->input('search'),
            perPage: $request->integer('per_page', 10),
        );

        return new PostCollection($posts);
    }

    public function store(StorePostRequest $request)
    {
        $post = $this->postService->create(
            $request->user()->id,
            $request->validated(),
            $request->file('image'),
        );

        return (new PostResource($post))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Post $post)
    {
        $this->authorize('view', $post);

        return new PostResource($post);
    }

    public function update(UpdatePostRequest $request, Post $post)
    {
        $post = $this->postService->update(
            $post,
            $request->validated(),
            $request->file('image'),
        );

        return new PostResource($post);
    }

    public function destroy(Post $post)
    {
        $this->authorize('delete', $post);

        $this->postService->delete($post);

        return response()->json(['message' => 'Post deleted successfully']);
    }
}
```

### Routes

**File:** `routes/api.php` (modify)

```php
use App\Http\Controllers\Api\V1\PostController;

Route::prefix('v1')->middleware(['auth:sanctum'])->group(function () {
    Route::apiResource('posts', PostController::class);
});
```

### Acceptance Criteria

- [ ] `GET /api/v1/posts` → JSON list with pagination meta
- [ ] `POST /api/v1/posts` → 201 + PostResource JSON
- [ ] `GET /api/v1/posts/{id}` → PostResource JSON
- [ ] `PUT /api/v1/posts/{id}` → Updated PostResource JSON
- [ ] `DELETE /api/v1/posts/{id}` → 200 + message
- [ ] ไม่มี token → 401 Unauthenticated
- [ ] User A access post ของ User B → 403

---

## Phase 9: Flash Messages & Toast

### Goal
ตั้งค่า Inertia flash messages + Sonner toast notification

### shadcn/ui Components to Install

```bash
npx shadcn@latest add sonner
```

### Files to Modify

#### 9.1 HandleInertiaRequests Middleware

**File:** `app/Http/Middleware/HandleInertiaRequests.php`

```php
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

#### 9.2 App Layout

**File:** `resources/js/layouts/app-layout.tsx` (modify)

```tsx
// เพิ่ม:
import { Toaster } from '@/components/ui/sonner';

// ใน JSX, เพิ่มหลัง closing tag หลัก:
<Toaster position="top-right" richColors />
```

### Acceptance Criteria

- [ ] หลัง create/update/delete → toast แสดงที่มุมขวาบน
- [ ] Toast มีสี (richColors): success = green
- [ ] Flash message ถูก clear หลัง display (ไม่ซ้ำเมื่อ navigate)

---

## Phase 10: Frontend — Shared Types & Components

### Goal
สร้าง TypeScript interfaces + shared components

### NPM Packages to Install

```bash
npm install lodash
npm install -D @types/lodash
```

### Files to Create

#### 10.1 TypeScript Interfaces

**File:** `resources/js/types/post.ts`

```typescript
export interface PostType {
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

export interface LinkType {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedPosts {
    data: PostType[];
    links: LinkType[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    last_page: number;
    per_page: number;
}

export interface FlashProps {
    flash: {
        message: string | null;
    };
}
```

#### 10.2 Pagination Component

**File:** `resources/js/components/inertia-pagination.tsx`

```tsx
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { PaginatedPosts, LinkType } from '@/types/post';

interface Props {
    posts: PaginatedPosts;
}

export default function InertiaPagination({ posts }: Props) {
    return (
        <div className="mt-4 flex flex-wrap items-center justify-between px-10">
            <span className="text-sm text-muted-foreground">
                Showing {posts.from} to {posts.to} of {posts.total}
            </span>
            <div className="flex flex-wrap items-center gap-2">
                {posts.links.map((link: LinkType, index: number) => {
                    if (!link.url) {
                        return (
                            <Button
                                key={index}
                                variant="outline"
                                disabled
                                className="pointer-events-none opacity-50"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        );
                    }

                    return (
                        <Button
                            key={index}
                            asChild
                            variant={link.active ? 'default' : 'outline'}
                        >
                            <Link
                                href={link.url}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        </Button>
                    );
                })}
            </div>
        </div>
    );
}
```

### Acceptance Criteria

- [ ] Types ไม่มี TypeScript error
- [ ] `InertiaPagination` แสดง page numbers + Previous/Next
- [ ] Disabled state ถูกต้อง (Previous ที่ page 1, Next ที่ last page)
- [ ] Active page ใช้ default variant (filled)

---

## Phase 11: Frontend — Index Page

### Goal
สร้าง posts index page: table, search, pagination, status badge

### shadcn/ui Components to Install

```bash
npx shadcn@latest add table
```

### Files to Create

**File:** `resources/js/pages/posts/index.tsx`

### Key Implementation Details

```
Structure:
├── Search input (debounced 500ms) + Create Post button
├── Card > Table
│   ├── TableHeader: #, Image, Title, Content, Category, Status, Actions
│   └── TableBody: map posts.data → TableRow
│       ├── Image thumbnail (w-14 rounded)
│       ├── Content substring(0, 50)
│       ├── Status Badge (green=active, red=inactive)
│       └── Actions: Edit (link) + Delete (button)
└── InertiaPagination component
```

### Search Implementation

```tsx
// useRef + debounce pattern
const handleSearch = useRef(
    debounce((query: string) => {
        router.get(
            route('posts.index'),
            { search: query },
            { preserveState: true, replace: true }
        );
    }, 500)
).current;
```

### Flash Message Handling

```tsx
const { flash } = usePage<FlashProps>().props;

useEffect(() => {
    if (flash?.message) {
        toast.success(flash.message);
    }
}, [flash]);
```

### Acceptance Criteria

- [ ] ตาราง แสดง posts ของ logged-in user
- [ ] Image thumbnail แสดงถูกต้อง (ต้องรัน `storage:link` ก่อน)
- [ ] Status badge: Active (green), Inactive (red)
- [ ] Search: พิมพ์ → debounce 500ms → filter results
- [ ] Search: URL อัพเดทเป็น `?search=xxx`
- [ ] Pagination: แสดง correct range + navigate ระหว่าง pages
- [ ] Flash message แสดง toast เมื่อ redirect จาก create/update/delete

---

## Phase 12: Frontend — Create Page

### Goal
สร้าง create post form พร้อม validation display + image preview

### shadcn/ui Components to Install

```bash
npx shadcn@latest add textarea
# (table, select, card, button, input, label, badge — ปกติมากับ starter kit)
```

### Files to Create

**File:** `resources/js/pages/posts/create.tsx`

### Key Implementation Details

```
Structure:
├── Breadcrumb: Posts > Create Post
├── Header: "Create Post" + "Go Back" button
└── Card > Form (onSubmit={handleFormSubmit})
    ├── Grid (2 cols)
    │   ├── Title (col-span-2): Input text
    │   ├── Category (col-span-1): Select (Marvel, DC)
    │   └── Status (col-span-1): Select (Active, Inactive)
    ├── Content: Textarea (rows=6)
    ├── Image: Input file + Preview (createObjectURL)
    └── Submit Button (disabled={processing}, Loader2 spinner)
```

### useForm Setup

```tsx
const { data, setData, post, errors, processing } = useForm<{
    title: string;
    category: string;
    status: string;
    content: string;
    image: File | null;
}>({
    title: '',
    category: '',
    status: '',
    content: '',
    image: null,
});
```

### Form Submit

```tsx
function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    post(route('posts.store'));
}
```

### Acceptance Criteria

- [ ] Form แสดง 5 fields: title, category, status, content, image
- [ ] Category select มี: Marvel, DC
- [ ] Status select มี: Active, Inactive
- [ ] Image preview แสดงเมื่อเลือกไฟล์
- [ ] Submit ไม่กรอก → validation errors แสดงทุก field + red border
- [ ] Submit กรอกครบ → redirect ไป index + flash message
- [ ] ปุ่ม disabled + spinner ขณะ processing

---

## Phase 13: Frontend — Edit Page

### Goal
สร้าง edit post form พร้อม pre-filled data + image update

### Files to Create

**File:** `resources/js/pages/posts/edit.tsx`

### Key Implementation Details

```
Structure: เหมือน create.tsx แต่:
├── Breadcrumb: Posts > Edit Post
├── Header: "Edit Post" + "Go Back" button
├── Form pre-filled from postData prop
├── Image: แสดง current image + เปลี่ยนได้
└── Submit: "Update Post" button
```

### Pre-fill Logic

```tsx
// Props
interface Props {
    postData: PostType;
}

// useForm pre-fill
const { data, setData, processing } = useForm({
    title: postData.title,
    category: postData.category,
    status: postData.status == 1 ? 'active' : 'inactive',
    content: postData.content,
    image: null as File | null,
});
```

### Submit (Method Spoofing)

```tsx
function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.post(route('posts.update', postData.id), {
        _method: 'put',
        ...data,
    });
}
```

> **Note:** ใช้ `router.post` + `_method: 'put'` เพราะ PUT ไม่รองรับ file upload  
> (multipart/form-data ต้องใช้ POST + method spoofing)

### Image Display Logic

```
if (new image selected):
    show createObjectURL(newImage)    ← preview ไฟล์ใหม่
else if (post has existing image):
    show /storage/{post.image}        ← รูปเดิม
else:
    show nothing
```

### Acceptance Criteria

- [ ] ทุก field pre-filled จาก post data
- [ ] Category + Status select แสดงค่าที่ถูกต้อง
- [ ] Current image แสดงเป็น preview
- [ ] เลือก image ใหม่ → preview เปลี่ยนเป็นไฟล์ใหม่
- [ ] Submit → image เก่าถูกลบ, image ใหม่ถูก store
- [ ] Submit โดยไม่เปลี่ยน image → image เดิมยังอยู่

---

## Phase 14: Frontend — Delete

### Goal
เพิ่ม delete functionality ใน index page

### Implementation

```tsx
// ใน index.tsx

function deletePost(id: number) {
    if (confirm('Are you sure want to delete this post?')) {
        router.delete(route('posts.destroy', id));
        toast.success('Post deleted successfully');
    }
}

// ในปุ่ม Delete:
<Button
    variant="destructive"
    size="sm"
    onClick={() => deletePost(post.id)}
>
    Delete
</Button>
```

> **Note จากวิดีโอ:** Delete ใช้ client-side `toast.success()` ตรงๆ (ไม่ผ่าน flash)  
> Production ควรรอ response สำเร็จก่อน toast:

```tsx
function deletePost(id: number) {
    if (confirm('Are you sure want to delete this post?')) {
        router.delete(route('posts.destroy', id), {
            onSuccess: () => toast.success('Post deleted successfully'),
        });
    }
}
```

### Acceptance Criteria

- [ ] Click Delete → Confirm dialog "Are you sure want to delete this post?"
- [ ] Cancel → ไม่ลบ
- [ ] OK → post ถูกลบ + image file ถูกลบ + toast notification
- [ ] ตาราง update ทันที (Inertia auto-reload)

---

## Phase 15: Sidebar & Navigation

### Goal
เพิ่ม Posts link ใน sidebar

### Files to Modify

**File:** `resources/js/components/app-sidebar.tsx`

```tsx
// เพิ่มใน mainNavItems array:
import { NotebookPen } from 'lucide-react';

const mainNavItems = [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
    { title: 'Posts', href: '/posts', icon: NotebookPen },  // ← เพิ่ม
];
```

### Acceptance Criteria

- [ ] Sidebar แสดง "Posts" link พร้อม NotebookPen icon
- [ ] Click → navigate ไป `/posts`
- [ ] Active state highlight เมื่ออยู่ที่ `/posts`

---

## Phase 16: Testing & QA

### Goal
เขียน automated tests + manual testing checklist

### Commands

```bash
# PHP tests
php artisan test

# JavaScript tests (ถ้า setup Vitest)
npm run test
```

### 16.1 PHPUnit Feature Tests

**File:** `tests/Feature/PostControllerTest.php`

```
Test cases:
- test_guest_cannot_access_posts → redirect to login
- test_user_can_see_own_posts → 200 + posts in props
- test_user_cannot_see_other_users_posts → only own posts
- test_user_can_create_post → 302 + record in DB
- test_create_requires_title → 422 + validation error
- test_create_requires_image → 422 + validation error
- test_user_can_update_own_post → 302 + record updated
- test_user_cannot_update_others_post → 403
- test_user_can_delete_own_post → 302 + record deleted
- test_user_cannot_delete_others_post → 403
- test_search_filters_posts → only matching posts
- test_pagination_works → correct per_page count
```

**File:** `tests/Feature/Api/V1/PostControllerTest.php`

```
Test cases:
- test_unauthenticated_request_returns_401
- test_list_posts_returns_json_with_pagination
- test_create_post_returns_201
- test_show_post_returns_json
- test_update_post_returns_updated_resource
- test_delete_post_returns_success_message
```

### 16.2 Service Unit Tests

**File:** `tests/Unit/Services/PostServiceTest.php`

```
Test cases:
- test_list_returns_paginated_results
- test_list_filters_by_search
- test_create_generates_unique_slug
- test_create_stores_image_file
- test_update_swaps_image_and_deletes_old
- test_delete_removes_image_file
- test_slug_collision_appends_number
```

### 16.3 Manual Testing Checklist

| # | Test Case | Expected Result | ✓ |
|---|-----------|----------------|---|
| 1 | Register new user | Redirect to dashboard | |
| 2 | Login with existing user | Redirect to dashboard | |
| 3 | Click "Posts" in sidebar | Navigate to posts index | |
| 4 | Click "Create Post" | Navigate to create form | |
| 5 | Submit empty form | All 5 fields show error + red border | |
| 6 | Fill partial fields, submit | Only empty fields show error | |
| 7 | Select image | Preview shows below input | |
| 8 | Fill all fields + image, submit | Redirect to index + toast "Post created successfully" | |
| 9 | Verify post in table | Image, title, content, category, status correct | |
| 10 | Click Edit on a post | Navigate to edit form, all fields pre-filled | |
| 11 | Change title + submit | Updated title in index table + toast | |
| 12 | Change image + submit | New image shown, old image file deleted | |
| 13 | Click Delete on a post | Confirm dialog appears | |
| 14 | Click Cancel on confirm | Post not deleted | |
| 15 | Click OK on confirm | Post deleted + toast | |
| 16 | Type in search box | Debounce → filtered results after 500ms | |
| 17 | Clear search | All posts shown | |
| 18 | Navigate pagination pages | Correct posts per page, buttons enabled/disabled | |
| 19 | Search + pagination combo | Search results paginated correctly | |
| 20 | Create post with duplicate title | Slug auto-appended with -1 | |

### Acceptance Criteria

- [ ] All PHPUnit tests pass: `php artisan test`
- [ ] All 20 manual test cases ผ่าน
- [ ] ไม่มี TypeScript errors: `npx tsc --noEmit`
- [ ] ไม่มี console errors ใน browser

---

## Phase 17: Production Prep (Optional)

### Goal
เตรียม project สำหรับ production deployment

### 17.1 Storage → S3

```env
# .env
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=xxx
AWS_SECRET_ACCESS_KEY=xxx
AWS_DEFAULT_REGION=ap-southeast-1
AWS_BUCKET=my-crud-app
```

### 17.2 Cache → Redis

```env
CACHE_STORE=redis
QUEUE_CONNECTION=redis
REDIS_HOST=127.0.0.1
```

### 17.3 Image Processing Queue

```bash
php artisan make:job ResizeImageJob
```

```
Flow:
PostService::create() → store original → dispatch(new ResizeImageJob($path))
Queue worker → resize to 800x600 + 200x200 → optimize → update DB path
```

### 17.4 Full-text Search Index

```php
// Add to migration:
$table->fullText(['title', 'content']);

// Update PostService::list():
$query->whereFullText(['title', 'content'], $search);
```

### 17.5 CI/CD Pipeline

**File:** `.github/workflows/ci.yml`

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: shivammathur/setup-php@v2
        with: { php-version: '8.3' }
      - run: composer install --no-interaction
      - run: npm ci && npm run build
      - run: php artisan test
      - run: npx tsc --noEmit
```

### 17.6 Deployment Checklist

- [ ] `APP_ENV=production`, `APP_DEBUG=false`
- [ ] `php artisan config:cache`
- [ ] `php artisan route:cache`
- [ ] `php artisan view:cache`
- [ ] `php artisan storage:link`
- [ ] `npm run build`
- [ ] Database migrated
- [ ] Queue worker running: `php artisan queue:work`
- [ ] HTTPS enforced
- [ ] Sanctum stateful domains configured
- [ ] Rate limiting configured

### Acceptance Criteria

- [ ] App runs with MySQL/PG in production mode
- [ ] Images stored on S3 (or configurable disk)
- [ ] CI pipeline passes on push
- [ ] All environment variables documented

---

## Quick Reference: All Commands

```bash
# Phase 1: Setup
laravel new myproject                               # Create project
git init && git add -A && git commit -m "init"      # Git init

# Phase 2: Database
php artisan make:model Post -mcr --factory --seed   # Model + Migration + Controller + Factory + Seeder
php artisan migrate                                 # Run migration
php artisan db:seed --class=PostSeeder              # Seed data

# Phase 4: Form Requests
php artisan make:request StorePostRequest
php artisan make:request UpdatePostRequest

# Phase 5: API Resources
php artisan make:resource PostResource
php artisan make:resource PostCollection --collection

# Phase 6: Policy
php artisan make:policy PostPolicy --model=Post

# Phase 8: API Controller
php artisan make:controller Api/V1/PostController --api

# Phase 9-12: Frontend packages
npx shadcn@latest add sonner table textarea
npm install lodash && npm install -D @types/lodash

# Phase misc
php artisan storage:link                             # Symlink storage
php artisan test                                     # Run tests
```

---

## Quick Reference: All Files to Create

```
app/
├── Contracts/PostServiceInterface.php         ← Phase 3
├── Services/PostService.php                   ← Phase 3
├── Http/
│   ├── Controllers/
│   │   ├── PostController.php                 ← Phase 7 (modify existing)
│   │   └── Api/V1/PostController.php          ← Phase 8
│   ├── Requests/
│   │   ├── StorePostRequest.php               ← Phase 4
│   │   └── UpdatePostRequest.php              ← Phase 4
│   └── Resources/
│       ├── PostResource.php                   ← Phase 5
│       └── PostCollection.php                 ← Phase 5
├── Models/
│   ├── Post.php                               ← Phase 2 (modify)
│   └── User.php                               ← Phase 2 (modify)
├── Policies/PostPolicy.php                    ← Phase 6
└── Providers/AppServiceProvider.php           ← Phase 3 (modify)

database/
├── factories/PostFactory.php                  ← Phase 2
├── migrations/xxxx_create_posts_table.php     ← Phase 2
└── seeders/PostSeeder.php                     ← Phase 2

resources/js/
├── types/post.ts                              ← Phase 10
├── components/
│   ├── app-sidebar.tsx                        ← Phase 15 (modify)
│   └── inertia-pagination.tsx                 ← Phase 10
├── layouts/app-layout.tsx                     ← Phase 9 (modify)
└── pages/posts/
    ├── index.tsx                              ← Phase 11
    ├── create.tsx                             ← Phase 12
    └── edit.tsx                               ← Phase 13

routes/
├── web.php                                    ← Phase 7 (modify)
└── api.php                                    ← Phase 8 (modify)

tests/
├── Feature/
│   ├── PostControllerTest.php                 ← Phase 16
│   └── Api/V1/PostControllerTest.php          ← Phase 16
└── Unit/Services/PostServiceTest.php          ← Phase 16
```
