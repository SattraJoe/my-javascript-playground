```markdown
# Fullstack CRUD App — Task Breakdown (v2.0 — Enhanced)

**Document Version:** 2.0  
**Last Updated:** March 31, 2026  
**Previous Version:** [v000/task-breakdown.md](../v000/task-breakdown.md)  
**Related Documents:**
- [fullstack-crud-app.md](fullstack-crud-app.md) — Requirements & System Design
- [architecture-design.md](architecture-design.md) — Architecture Design

**Purpose:** Task breakdown ทั้งหมดตั้งแต่เริ่มต้นจนถึง production-ready  
**Total Tasks:** ~138 tasks ใน 16 phases  
**Prerequisite:** PHP 8.2+, Composer, Node.js 18+, npm, MySQL 8+ / PostgreSQL 15+, Redis 7+

---

## สารบัญ

| Phase | หัวข้อ | Tasks | ระดับ |
|-------|--------|-------|-------|
| 1 | Project Installation & Setup | 8 | ⭐ Easy |
| 2 | Database — Model, Migration, Relationships | 9 | ⭐ Easy |
| 3 | Routing & Navigation | 5 | ⭐ Easy |
| 4 | Index Page — Table & Layout | 10 | ⭐⭐ Medium |
| 5 | Create Page — Form & Validation | 14 | ⭐⭐⭐ Hard |
| 6 | Flash Messages & Toast Notification | 6 | ⭐⭐ Medium |
| 7 | Search & Pagination | 11 | ⭐⭐⭐ Hard |
| 8 | Edit Page — Pre-fill & Update | 10 | ⭐⭐⭐ Hard |
| 9 | Delete Functionality | 5 | ⭐⭐ Medium |
| 10 | Final Testing (Manual) | — | ⭐⭐ Medium |
| **11** | **Authorization & Security Hardening** | **8** | **⭐⭐ Medium** |
| **12** | **Service Layer Refactor** | **10** | **⭐⭐ Medium** |
| **13** | **REST API Layer** | **12** | **⭐⭐⭐ Hard** |
| **14** | **Error Handling & UX** | **8** | **⭐⭐ Medium** |
| **15** | **Automated Testing** | **12** | **⭐⭐⭐ Hard** |
| **16** | **Production & DevOps** | **10** | **⭐⭐ Medium** |

---

## Phases 1–10: Core CRUD

> **เหมือน v1.0 ทุกประการ** — ดูรายละเอียดที่ [v000/task-breakdown.md](../v000/task-breakdown.md)
>
> **ข้อแตกต่างเดียว:** Phase 2 task 2.3 — ใช้ MySQL/PostgreSQL แทน SQLite สำหรับ production  
> (สำหรับ development สามารถใช้ SQLite ตาม transcript ได้เหมือนเดิม แล้วเปลี่ยนเป็น MySQL/PG ใน Phase 16)

### Quick Reference — คำสั่ง Phases 1–10

```bash
# Phase 1
laravel new crud-inertia          # เลือก: react → Laravel → PHPUnit
composer run dev

# Phase 2
php artisan make:model Post -mcr
php artisan migrate

# Phase 4
php artisan storage:link
npx shadcn@latest add table

# Phase 5
npx shadcn@latest add select
npx shadcn@latest add textarea

# Phase 6
npx shadcn@latest add sonner

# Phase 7
npm i lodash.debounce
npm i -D @types/lodash
```

---

## Phase 11: Authorization & Security Hardening 🆕

> **เป้าหมาย:** ป้องกัน user แก้ไข/ลบ post ของคนอื่น, เพิ่ม image MIME validation, แก้ slug collision, ใช้ $fillable explicit

### Tasks

- [ ] **11.1** สร้าง PostPolicy:
  ```bash
  php artisan make:policy PostPolicy --model=Post
  ```

- [ ] **11.2** เพิ่ม 3 methods ใน `PostPolicy.php`:
  ```php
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
  ```

- [ ] **11.3** Register policy ใน `AppServiceProvider`:
  ```php
  use Illuminate\Support\Facades\Gate;
  Gate::policy(Post::class, PostPolicy::class);
  ```

- [ ] **11.4** เพิ่ม `$this->authorize()` ใน `PostController` methods:
  - `edit()`: `$this->authorize('update', $post);`
  - `update()`: `$this->authorize('update', $post);`
  - `destroy()`: `$this->authorize('delete', $post);`

- [ ] **11.5** เปลี่ยน Post model จาก `$guarded = []` เป็น `$fillable`:
  ```php
  protected $fillable = [
      'user_id', 'title', 'slug', 'content',
      'image', 'category', 'status',
  ];
  ```

- [ ] **11.6** เพิ่ม MIME type whitelist ใน validation:
  ```php
  // เปลี่ยนจาก: 'image' => ['required', 'image', 'max:2048']
  // เป็น:
  'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
  ```

- [ ] **11.7** เพิ่ม slug collision resolution ใน store/update:
  ```php
  private function generateUniqueSlug(string $title, ?int $excludeId = null): string
  {
      $slug = Str::slug($title);
      $original = $slug;
      $counter = 2;
      while (Post::where('slug', $slug)
          ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
          ->exists()) {
          $slug = "{$original}-{$counter}";
          $counter++;
      }
      return $slug;
  }
  ```

- [ ] **11.8** ทดสอบ authorization:
  - สร้าง user 2 คน, user A สร้าง post
  - Login เป็น user B → พยายามเข้า `/posts/{postA}/edit` → ต้องได้ 403

### ✅ Checkpoint Phase 11
- User B ไม่สามารถ edit/delete post ของ User A (returns 403)
- สร้าง 2 posts ชื่อเดียวกัน → slug ไม่ซ้ำ (เช่น `thor`, `thor-2`)
- Upload file ที่ไม่ใช่ image (เช่น .txt) → validation error

---

## Phase 12: Service Layer Refactor 🆕

> **เป้าหมาย:** Extract business logic จาก controller ไปอยู่ใน `PostService`, สร้าง Form Request classes

### Tasks

- [ ] **12.1** สร้าง `app/Services/PostService.php` (ดูโค้ดเต็มใน [fullstack-crud-app.md](fullstack-crud-app.md) Section 4.2)

- [ ] **12.2** ย้าย logic จาก `PostController@index` → `PostService::list()`:
  ```php
  public function list(User $user, ?string $search = null, int $perPage = 5): LengthAwarePaginator
  ```

- [ ] **12.3** ย้าย logic จาก `PostController@store` → `PostService::create()`:
  ```php
  public function create(User $user, array $data, ?UploadedFile $image = null): Post
  ```

- [ ] **12.4** ย้าย logic จาก `PostController@update` → `PostService::update()`:
  ```php
  public function update(Post $post, array $data, ?UploadedFile $image = null): Post
  ```

- [ ] **12.5** ย้าย logic จาก `PostController@destroy` → `PostService::delete()`:
  ```php
  public function delete(Post $post): void
  ```

- [ ] **12.6** สร้าง `StorePostRequest`:
  ```bash
  php artisan make:request StorePostRequest
  ```
  เพิ่ม validation rules (ดู [fullstack-crud-app.md](fullstack-crud-app.md) Section 4.3)

- [ ] **12.7** สร้าง `UpdatePostRequest`:
  ```bash
  php artisan make:request UpdatePostRequest
  ```
  เพิ่ม validation rules + authorize method

- [ ] **12.8** Refactor `PostController` ให้ inject `PostService` + ใช้ Form Request classes:
  ```php
  public function __construct(private PostService $postService) {}
  ```

- [ ] **12.9** ย้าย `generateUniqueSlug()` จาก controller (Phase 11) → `PostService`

- [ ] **12.10** ทดสอบ — ทุก CRUD operation ยังทำงานเหมือนเดิมหลัง refactor

### ✅ Checkpoint Phase 12
- ทุก CRUD operation ทำงานเหมือนเดิม (regression test)
- `PostController` ไม่มี business logic — แค่เรียก service + return response
- Validation rules อยู่ใน Form Request (ไม่อยู่ใน controller)
- `PostService` มี 4 public methods: `list`, `create`, `update`, `delete`

---

## Phase 13: REST API Layer 🆕

> **เป้าหมาย:** สร้าง REST API endpoints ที่ share `PostService` เดียวกับ Inertia controller

### Tasks

- [ ] **13.1** ติดตั้ง Sanctum:
  ```bash
  php artisan install:api
  php artisan migrate
  ```

- [ ] **13.2** สร้าง API controller:
  ```bash
  php artisan make:controller Api/V1/PostController --api
  ```

- [ ] **13.3** สร้าง PostResource:
  ```bash
  php artisan make:resource PostResource
  ```
  เพิ่ม `toArray()` method (ดูที่ [fullstack-crud-app.md](fullstack-crud-app.md) Section 6.1)

- [ ] **13.4** กำหนด API routes ใน `routes/api.php`:
  ```php
  Route::prefix('v1')->middleware(['auth:sanctum'])->group(function () {
      Route::apiResource('posts', \App\Http\Controllers\Api\V1\PostController::class);
  });
  ```

- [ ] **13.5** Implement `Api\V1\PostController` — ทุก method เรียก `PostService` + return `PostResource`
  (ดูโค้ดเต็มใน [fullstack-crud-app.md](fullstack-crud-app.md) Section 5.2)

- [ ] **13.6** กำหนด rate limiting:
  ```php
  RateLimiter::for('api', fn (Request $request) =>
      Limit::perMinute(60)->by($request->user()?->id ?: $request->ip())
  );
  ```

- [ ] **13.7** ทดสอบ API ด้วย curl/Postman:
  ```bash
  # สร้าง token
  curl -X POST http://localhost:8000/api/v1/auth/token \
    -d "email=test@test.com&password=password"

  # List posts
  curl http://localhost:8000/api/v1/posts \
    -H "Authorization: Bearer {token}"

  # Create post (multipart)
  curl -X POST http://localhost:8000/api/v1/posts \
    -H "Authorization: Bearer {token}" \
    -F "title=Test" -F "content=Content" \
    -F "category=Marvel" -F "status=active" \
    -F "image=@photo.jpg"
  ```

- [ ] **13.8** ทดสอบ authorization — API ต้อง return 403 เมื่อ user พยายามแก้ post คนอื่น

- [ ] **13.9** ทดสอบ validation — API ต้อง return 422 + JSON errors เมื่อ validation fail

- [ ] **13.10** ติดตั้ง Scramble สำหรับ API documentation:
  ```bash
  composer require dedoc/scramble
  ```
  เข้าถึงที่ `/docs/api`

- [ ] **13.11** สร้าง API token generation endpoint (optional):
  ```php
  Route::post('v1/auth/token', function (Request $request) {
      $request->validate(['email' => 'required', 'password' => 'required']);
      $user = User::where('email', $request->email)->first();
      if (!$user || !Hash::check($request->password, $user->password)) {
          return response()->json(['message' => 'Invalid credentials'], 401);
      }
      return response()->json(['token' => $user->createToken('api')->plainTextToken]);
  });
  ```

- [ ] **13.12** ตรวจสอบ `php artisan route:list --path=api` → แสดง routes ครบ 5 เส้น

### ✅ Checkpoint Phase 13
- `GET /api/v1/posts` → returns paginated JSON
- `POST /api/v1/posts` → creates post, returns JSON
- `GET /api/v1/posts/{id}` → returns single post JSON
- `PUT /api/v1/posts/{id}` → updates post, returns JSON
- `DELETE /api/v1/posts/{id}` → returns 204
- Unauthorized access → 401
- Access other user's post → 403
- Invalid data → 422 with error messages
- `/docs/api` → OpenAPI documentation

---

## Phase 14: Error Handling & UX 🆕

> **เป้าหมาย:** เพิ่ม Inertia error pages (403/404/500), React Error Boundary, error callbacks ใน frontend

### Tasks

- [ ] **14.1** สร้าง `resources/js/pages/errors/error.tsx`:
  (ดูโค้ดใน [fullstack-crud-app.md](fullstack-crud-app.md) Section 7.5)

- [ ] **14.2** สร้าง `resources/js/components/error-boundary.tsx`:
  (ดูโค้ดใน [fullstack-crud-app.md](fullstack-crud-app.md) Section 7.6)

- [ ] **14.3** ครอบ children ด้วย `<ErrorBoundary>` ใน `app-layout.tsx`

- [ ] **14.4** เพิ่ม try-catch ใน `PostService::create()` — cleanup uploaded file ถ้า DB write fail

- [ ] **14.5** เพิ่ม try-catch ใน `PostService::update()` — cleanup ถ้า DB write fail

- [ ] **14.6** เพิ่ม `onError` + `onFinish` callbacks ใน frontend:
  ```tsx
  // index.tsx — delete
  router.delete(`/posts/${id}`, {}, {
      onSuccess: () => toast.success('Post deleted successfully.'),
      onError: () => toast.error('Failed to delete post.'),
      onFinish: () => setDeleting(null),
  });
  ```

- [ ] **14.7** เพิ่ม `onError` callback ใน create/edit form submit

- [ ] **14.8** ทดสอบ:
  - เข้า URL ที่ไม่มีอยู่ → แสดง 404 error page
  - เข้า post ของ user อื่น → แสดง 403 error page
  - Error Boundary: inject error ใน component → แสดง fallback UI

### ✅ Checkpoint Phase 14
- 403/404/500 pages แสดงถูกต้อง (ไม่ใช่ Laravel default)
- Error Boundary จับ React crash ได้ → แสดง "Something went wrong" + "Try again"
- Delete/Create/Update failure → toast error message แสดง
- Service layer cleanup: ถ้า DB fail หลัง upload → uploaded file ถูกลบ

---

## Phase 15: Automated Testing 🆕

> **เป้าหมาย:** เพิ่ม PHPUnit feature tests, Vitest component tests, PostFactory

### Tasks

- [ ] **15.1** สร้าง PostFactory:
  ```bash
  php artisan make:factory PostFactory
  ```
  ```php
  public function definition(): array
  {
      return [
          'user_id'  => User::factory(),
          'title'    => fake()->sentence(3),
          'slug'     => fake()->unique()->slug(),
          'content'  => fake()->paragraphs(2, true),
          'image'    => 'posts/' . fake()->uuid() . '.jpg',
          'category' => fake()->randomElement(['Marvel', 'DC']),
          'status'   => fake()->boolean(),
      ];
  }
  ```

- [ ] **15.2** สร้าง PostSeeder:
  ```bash
  php artisan make:seeder PostSeeder
  ```
  ```php
  public function run(): void
  {
      $user = User::factory()->create();
      Post::factory()->count(20)->create(['user_id' => $user->id]);
  }
  ```

- [ ] **15.3** สร้าง PostControllerTest:
  ```bash
  php artisan make:test PostControllerTest
  ```

- [ ] **15.4** เขียน test: index page แสดง posts ของ user ที่ login:
  ```php
  public function test_index_displays_user_posts(): void
  {
      $user = User::factory()->create();
      Post::factory()->count(3)->create(['user_id' => $user->id]);

      $response = $this->actingAs($user)->get('/posts');
      $response->assertOk();
      $response->assertInertia(fn ($page) =>
          $page->component('posts/index')
               ->has('posts.data', 3)
      );
  }
  ```

- [ ] **15.5** เขียน test: store post สำเร็จ:
  ```php
  public function test_store_creates_post(): void
  {
      $user = User::factory()->create();
      $response = $this->actingAs($user)->post('/posts', [
          'title' => 'Test Post',
          'content' => 'Test content',
          'category' => 'Marvel',
          'status' => 'active',
          'image' => UploadedFile::fake()->image('test.jpg'),
      ]);
      $response->assertRedirect('/posts');
      $this->assertDatabaseHas('posts', ['title' => 'Test Post']);
  }
  ```

- [ ] **15.6** เขียน test: store validation fails (empty form):
  ```php
  public function test_store_validates_required_fields(): void
  {
      $user = User::factory()->create();
      $response = $this->actingAs($user)->post('/posts', []);
      $response->assertSessionHasErrors(['title', 'content', 'category', 'status', 'image']);
  }
  ```

- [ ] **15.7** เขียน test: update post สำเร็จ (change title, keep image)

- [ ] **15.8** เขียน test: destroy ลบ post + image จาก storage

- [ ] **15.9** เขียน test: authorization — user ไม่สามารถ edit/delete post ของคนอื่น:
  ```php
  public function test_user_cannot_edit_others_post(): void
  {
      $owner = User::factory()->create();
      $other = User::factory()->create();
      $post = Post::factory()->create(['user_id' => $owner->id]);

      $response = $this->actingAs($other)->get("/posts/{$post->id}/edit");
      $response->assertForbidden();
  }
  ```

- [ ] **15.10** เขียน test: API endpoints (index, store, show, update, destroy)

- [ ] **15.11** ตั้งค่า Vitest สำหรับ frontend:
  ```bash
  npm i -D vitest @testing-library/react @testing-library/jest-dom jsdom
  ```
  เพิ่ม `vitest.config.ts`

- [ ] **15.12** เขียน component test ตัวอย่าง (pagination component):
  ```tsx
  // __tests__/inertia-pagination.test.tsx
  import { render, screen } from '@testing-library/react';
  import InertiaPagination from '@/components/inertia-pagination';

  test('displays total count', () => {
      render(<InertiaPagination posts={mockPosts} />);
      expect(screen.getByText(/of 10/)).toBeInTheDocument();
  });
  ```

### ✅ Checkpoint Phase 15
- `php artisan test` → ทุก test pass (minimum 8 tests)
- Coverage ≥ 70% สำหรับ `PostController` + `PostService`
- `npx vitest run` → component tests pass
- `PostFactory` สร้าง test data ได้

---

## Phase 16: Production & DevOps 🆕

> **เป้าหมาย:** เตรียมระบบสำหรับ production — MySQL/PG, Redis, S3, CI/CD, deployment

### Tasks

- [ ] **16.1** ตั้งค่า `.env.production` template:
  ```env
  APP_ENV=production
  APP_DEBUG=false
  APP_URL=https://example.com
  DB_CONNECTION=mysql
  DB_HOST=db.internal
  DB_DATABASE=crud_app
  FILESYSTEM_DISK=s3
  CACHE_STORE=redis
  SESSION_DRIVER=redis
  QUEUE_CONNECTION=redis
  ```

- [ ] **16.2** สร้าง fulltext index migration:
  ```bash
  php artisan make:migration add_fulltext_index_to_posts
  ```
  ```php
  $table->fullText(['title', 'content']);
  ```

- [ ] **16.3** สร้าง composite index migration:
  ```bash
  php artisan make:migration add_composite_index_to_posts
  ```
  ```php
  $table->index(['user_id', 'created_at']);
  ```

- [ ] **16.4** สร้าง `ProcessPostImage` job:
  ```bash
  php artisan make:job ProcessPostImage
  ```
  Implement resize + thumbnail (ดู [architecture-design.md](architecture-design.md) Section 8)

- [ ] **16.5** เพิ่ม cache logic ใน `PostService::list()`:
  ```php
  Cache::tags(["user:{$user->id}:posts"])->remember(...)
  ```
  เพิ่ม cache invalidation ใน create/update/delete

- [ ] **16.6** ติดตั้ง + ตั้งค่า Laravel Pint:
  ```bash
  # Pint มากับ Laravel อยู่แล้ว
  ./vendor/bin/pint --test  # check only
  ./vendor/bin/pint          # fix
  ```

- [ ] **16.7** ติดตั้ง Larastan:
  ```bash
  composer require --dev larastan/larastan
  ```
  สร้าง `phpstan.neon`:
  ```neon
  includes:
      - vendor/larastan/larastan/extension.neon
  parameters:
      level: 5
      paths:
          - app/
  ```

- [ ] **16.8** สร้าง GitHub Actions CI workflow (`.github/workflows/ci.yml`):
  (ดูที่ [architecture-design.md](architecture-design.md) Section 11.1)

- [ ] **16.9** สร้าง deployment script:
  ```bash
  #!/bin/bash
  composer install --no-dev --optimize-autoloader
  npm ci && npm run build
  php artisan config:cache
  php artisan route:cache
  php artisan view:cache
  php artisan event:cache
  php artisan migrate --force
  php artisan storage:link
  php artisan queue:restart
  ```

- [ ] **16.10** ทดสอบ production build:
  ```bash
  npm run build               # no errors
  php artisan config:cache    # no errors
  php artisan route:cache     # no errors
  ./vendor/bin/pint --test    # code style clean
  ./vendor/bin/phpstan analyse # level 5 pass
  php artisan test            # all tests pass
  ```

### ✅ Checkpoint Phase 16
- `npm run build` → successful build, no errors
- `php artisan config:cache` + `route:cache` → no errors
- Pint → code style clean
- Larastan level 5 → no errors
- CI pipeline passes (lint + static analysis + tests + build)
- `.env.production` template ready
- Deployment script ready
- ProcessPostImage job dispatches correctly
- Cache invalidation works on CUD operations

---

## สรุปไฟล์ทั้งหมดที่ต้องสร้าง/แก้ไข

### ไฟล์ที่สร้างใหม่ (Phases 1–10: 5 ไฟล์)

| # | ไฟล์ | Phase |
|---|------|-------|
| 1 | `database/migrations/xxxx_create_posts_table.php` | 2 |
| 2 | `resources/js/pages/posts/index.tsx` | 4 |
| 3 | `resources/js/pages/posts/create.tsx` | 5 |
| 4 | `resources/js/pages/posts/edit.tsx` | 8 |
| 5 | `resources/js/components/inertia-pagination.tsx` | 7 |

### ไฟล์ที่สร้างใหม่ (Phases 11–16: 14 ไฟล์) 🆕

| # | ไฟล์ | Phase |
|---|------|-------|
| 6 | `app/Policies/PostPolicy.php` | 11 |
| 7 | `app/Services/PostService.php` | 12 |
| 8 | `app/Http/Requests/StorePostRequest.php` | 12 |
| 9 | `app/Http/Requests/UpdatePostRequest.php` | 12 |
| 10 | `app/Http/Controllers/Api/V1/PostController.php` | 13 |
| 11 | `app/Http/Resources/PostResource.php` | 13 |
| 12 | `resources/js/pages/errors/error.tsx` | 14 |
| 13 | `resources/js/components/error-boundary.tsx` | 14 |
| 14 | `database/factories/PostFactory.php` | 15 |
| 15 | `database/seeders/PostSeeder.php` | 15 |
| 16 | `tests/Feature/PostControllerTest.php` | 15 |
| 17 | `app/Jobs/ProcessPostImage.php` | 16 |
| 18 | `.github/workflows/ci.yml` | 16 |
| 19 | `phpstan.neon` | 16 |

### ไฟล์ที่แก้ไข (Phases 1–10: 7 ไฟล์)

| # | ไฟล์ | Phase | สิ่งที่แก้ |
|---|------|-------|-----------|
| 1 | `app/Models/Post.php` | 2, 11 | `$fillable`, `belongsTo`, casts |
| 2 | `app/Models/User.php` | 2 | `hasMany` |
| 3 | `app/Http/Controllers/PostController.php` | 3–9, 11–12 | CRUD methods → service + authorize |
| 4 | `routes/web.php` | 3 | `Route::resource` |
| 5 | `resources/js/components/app-sidebar.tsx` | 3 | Posts link |
| 6 | `resources/js/layouts/app-layout.tsx` | 6, 14 | Sonner + ErrorBoundary |
| 7 | `app/Http/Middleware/HandleInertiaRequests.php` | 6 | Flash sharing |

### ไฟล์ที่แก้ไข (Phases 11–16 เพิ่มเติม) 🆕

| # | ไฟล์ | Phase | สิ่งที่แก้ |
|---|------|-------|-----------|
| 8 | `app/Providers/AppServiceProvider.php` | 11 | Gate::policy, RateLimiter |
| 9 | `routes/api.php` | 13 | API routes |
| 10 | `vitest.config.ts` | 15 | Vitest configuration |

---

## Test Matrix (ทุก Phase)

### CRUD Operations

| # | Test Case | Phase ที่ implement | Automated Test |
|---|-----------|---------------------|---------------|
| 1 | Create post (ครบทุก field) | 5 | `test_store_creates_post` |
| 2 | Create post (validation fail) | 5 | `test_store_validates_required_fields` |
| 3 | Edit post (เปลี่ยน title + status) | 8 | `test_update_changes_fields` |
| 4 | Edit post (เปลี่ยนรูป) | 8 | `test_update_replaces_image` |
| 5 | Delete post + image | 9 | `test_destroy_deletes_post_and_image` |
| 6 | Search by title | 7 | `test_index_filters_by_search` |
| 7 | Pagination | 7 | `test_index_paginates_results` |

### Security

| # | Test Case | Phase | Automated Test |
|---|-----------|-------|---------------|
| 8 | User cannot edit other's post | 11 | `test_user_cannot_edit_others_post` |
| 9 | User cannot delete other's post | 11 | `test_user_cannot_delete_others_post` |
| 10 | Unauthenticated → redirect login | 1 | `test_unauthenticated_redirects_to_login` |
| 11 | Invalid MIME type rejected | 11 | `test_store_rejects_non_image_file` |

### API

| # | Test Case | Phase | Automated Test |
|---|-----------|-------|---------------|
| 12 | API list posts | 13 | `test_api_index_returns_json` |
| 13 | API create post | 13 | `test_api_store_creates_post` |
| 14 | API unauthorized → 401 | 13 | `test_api_unauthorized_returns_401` |
| 15 | API forbidden → 403 | 13 | `test_api_forbidden_returns_403` |

---

*— End of Document —*
```

---