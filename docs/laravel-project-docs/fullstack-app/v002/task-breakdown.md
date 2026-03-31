# Fullstack CRUD App — Task Breakdown

> **Reference**: [requirements-and-architecture.md](requirements-and-architecture.md)
> **Date**: 2026-03-31
> **รูปแบบ**: Checklist — ใช้ `[ ]` สำหรับยังไม่ทำ, `[x]` สำหรับเสร็จแล้ว

---

## สรุปภาพรวม

| Phase | รายละเอียด | จำนวน Tasks | Estimate |
|-------|-----------|-------------|----------|
| 0 | Project Setup & Installation | 8 | 15 min |
| 1 | Database & Model Layer | 6 | 15 min |
| 2 | Backend — Repository & Service | 10 | 30 min |
| 3 | Backend — Controllers & Routes | 8 | 20 min |
| 4 | Frontend — Setup & Shared Components | 12 | 45 min |
| 5 | Frontend — Pages (Index, Create, Edit) | 15 | 60 min |
| 6 | UX Polish — Toast, Validation, Preview | 10 | 30 min |
| 7 | REST API Layer (Framework Swap Ready) | 7 | 20 min |
| 8 | Testing & Verification | 8 | 20 min |
| **Total** | | **84 tasks** | **~4 hrs** |

---

## Phase 0 — Project Setup & Installation

### 0.1 Laravel Installation

- [ ] **T-001**: สร้างโปรเจค Laravel 12 พร้อม React Starter Kit
  ```bash
  laravel new crud-inertia
  # เลือก: react → laravel → phpunit
  ```
- [ ] **T-002**: เปิดโปรเจคใน VS Code
  ```bash
  cd crud-inertia
  code .
  ```
- [ ] **T-003**: Start development server
  ```bash
  composer run dev
  ```
- [ ] **T-004**: ทดสอบ welcome page ที่ `http://localhost:8000`
  - **Verify**: เห็นหน้า Laravel welcome page พร้อมลิงก์ Login / Register

### 0.2 Auth Verification

- [ ] **T-005**: ลงทะเบียน user ใหม่ผ่านหน้า `/register`
  - **Verify**: สร้าง account สำเร็จ → redirect ไป Dashboard
- [ ] **T-006**: ทดสอบ Login / Logout
  - **Verify**: Login สำเร็จ → Dashboard, Logout → Welcome page
- [ ] **T-007**: ทดสอบ Profile settings (name, email, appearance)
  - **Verify**: แก้ไข profile สำเร็จ, สลับ dark/light theme ได้

### 0.3 Git Initialization

- [ ] **T-008**: Initialize git repository
  ```bash
  git init
  git add .
  git commit -m "init: laravel 12 + react starter kit"
  ```

---

## Phase 1 — Database & Model Layer

### 1.1 Generate Files

- [ ] **T-009**: สร้าง Post model + migration + resource controller
  ```bash
  php artisan make:model Post -mcr
  ```
  - **Output**: 3 files ถูกสร้าง:
    - `app/Models/Post.php`
    - `app/Http/Controllers/PostController.php`
    - `database/migrations/xxxx_xx_xx_create_posts_table.php`

### 1.2 Migration Schema

- [ ] **T-010**: กำหนด schema ใน migration file
  ```php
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

- [ ] **T-011**: Run migration
  ```bash
  php artisan migrate
  ```
  - **Verify**: `posts` table ถูกสร้างพร้อม columns ทั้งหมด

### 1.3 Model Setup

- [ ] **T-012**: ตั้งค่า Post model — `$guarded` + `user()` relationship
  ```php
  // app/Models/Post.php
  protected $guarded = [];

  public function user(): BelongsTo
  {
      return $this->belongsTo(User::class);
  }
  ```

- [ ] **T-013**: เพิ่ม `posts()` relationship ใน User model
  ```php
  // app/Models/User.php
  public function posts(): HasMany
  {
      return $this->hasMany(Post::class);
  }
  ```

### 1.4 Storage

- [ ] **T-014**: สร้าง storage symlink
  ```bash
  php artisan storage:link
  ```
  - **Verify**: `public/storage` → `storage/app/public`

### 1.5 Git Checkpoint

- [ ] **T-015**: Commit
  ```bash
  git add .
  git commit -m "feat: post model, migration, relationships"
  ```

---

## Phase 2 — Backend — Repository & Service

### 2.1 Directory Structure

- [ ] **T-016**: สร้าง directories สำหรับ layers
  ```bash
  mkdir -p app/Services
  mkdir -p app/Repositories/Contracts
  mkdir -p app/Repositories/Eloquent
  ```

### 2.2 Repository Layer

- [ ] **T-017**: สร้าง `PostRepositoryInterface`
  - **File**: `app/Repositories/Contracts/PostRepositoryInterface.php`
  - **Methods**:
    - `paginateForUser(int $userId, ?string $search, int $perPage): LengthAwarePaginator`
    - `findOrFail(int $id): Post`
    - `create(array $data): Post`
    - `update(Post $post, array $data): Post`
    - `delete(Post $post): bool`

- [ ] **T-018**: สร้าง `PostRepository` (Eloquent implementation)
  - **File**: `app/Repositories/Eloquent/PostRepository.php`
  - **Implement**: ทุก method จาก interface
  - **Search logic**: `WHERE title LIKE %keyword% OR content LIKE %keyword%`
  - **Pagination**: `paginate($perPage)->withQueryString()`
  - **Ordering**: `latest()` (ใหม่สุดก่อน)

### 2.3 Service Layer

- [ ] **T-019**: สร้าง `PostService`
  - **File**: `app/Services/PostService.php`
  - **Constructor**: inject `PostRepositoryInterface`
  - **Methods**:
    - `listPosts(int $userId, ?string $search, int $perPage = 5)`
    - `createPost(StorePostRequest $request): Post`
    - `updatePost(UpdatePostRequest $request, Post $post): Post`
    - `deletePost(Post $post): bool`
  - **Private helpers**:
    - `storeImage(FormRequest $request): ?string` — เก็บที่ `posts/` ใน public disk
    - `deleteImage(?string $path): void` — ลบจาก public disk

- [ ] **T-020**: ใน `createPost()` — implement:
  - สร้าง slug จาก title ด้วย `Str::slug()`
  - ผูก `user_id` จาก `auth()->id()`
  - อัปโหลด image ไปที่ `storage/app/public/posts/`

- [ ] **T-021**: ใน `updatePost()` — implement:
  - ถ้ามี image ใหม่ → ลบ image เก่า + เก็บ image ใหม่
  - ไม่อัปเดต slug (design decision)

- [ ] **T-022**: ใน `deletePost()` — implement:
  - ลบ image จาก storage ก่อน (ถ้ามี)
  - จากนั้นลบ record

### 2.4 Form Requests

- [ ] **T-023**: สร้าง `StorePostRequest`
  ```bash
  php artisan make:request StorePostRequest
  ```
  - **Rules**: title (required|string|max:255), content (required|string), category (required|string), status (required|string), image (required|image|max:2048)

- [ ] **T-024**: สร้าง `UpdatePostRequest`
  ```bash
  php artisan make:request UpdatePostRequest
  ```
  - **Rules**: เหมือน Store แต่ image เป็น `nullable`

### 2.5 API Resource

- [ ] **T-025**: สร้าง `PostResource`
  ```bash
  php artisan make:resource PostResource
  ```
  - **Fields**: id, title, slug, content, category, status, image, image_url, created_at, updated_at
  - `image_url`: ใช้ `Storage::url()` แปลงเป็น public URL

### 2.6 Service Provider

- [ ] **T-026**: สร้าง `RepositoryServiceProvider`
  ```bash
  php artisan make:provider RepositoryServiceProvider
  ```
  - Bind `PostRepositoryInterface` → `PostRepository`

- [ ] **T-027**: Register provider ใน `bootstrap/providers.php`
  ```php
  App\Providers\RepositoryServiceProvider::class,
  ```

### 2.7 Git Checkpoint

- [ ] **T-028**: Commit
  ```bash
  git add .
  git commit -m "feat: backend layers — repository, service, form requests, resource"
  ```

---

## Phase 3 — Backend — Controllers & Routes

### 3.1 Inertia Controller

- [ ] **T-029**: Implement `PostController::index()`
  - Inject `PostService` ผ่าน constructor
  - รับ `?search` จาก request
  - เรียก `postService->listPosts()` แล้วส่งผ่าน `PostResource::collection()`
  - Return `Inertia::render('Posts/Index', ['posts' => ...])`

- [ ] **T-030**: Implement `PostController::create()`
  - Return `Inertia::render('Posts/Create')`

- [ ] **T-031**: Implement `PostController::store()`
  - Type-hint `StorePostRequest` (auto-validate)
  - เรียก `postService->createPost($request)`
  - Return `to_route('posts.index')->with('message', 'Post created successfully.')`

- [ ] **T-032**: Implement `PostController::edit()`
  - Route model binding: `Post $post`
  - Return `Inertia::render('Posts/Edit', ['postData' => new PostResource($post)])`

- [ ] **T-033**: Implement `PostController::update()`
  - Type-hint `UpdatePostRequest`
  - เรียก `postService->updatePost($request, $post)`
  - Return `to_route('posts.index')->with('message', 'Post updated successfully.')`

- [ ] **T-034**: Implement `PostController::destroy()`
  - เรียก `postService->deletePost($post)`
  - Return `to_route('posts.index')->with('message', 'Post deleted successfully.')`

### 3.2 Routes

- [ ] **T-035**: เพิ่ม resource route ใน `routes/web.php`
  ```php
  Route::middleware('auth')->group(function () {
      Route::resource('posts', PostController::class);
  });
  ```
  - **Verify**: `php artisan route:list --path=posts` แสดง 7 routes

### 3.3 Flash Message Middleware

- [ ] **T-036**: เพิ่ม flash sharing ใน `HandleInertiaRequests::share()`
  ```php
  'flash' => [
      'message' => fn () => $request->session()->get('message'),
  ],
  ```

### 3.4 Git Checkpoint

- [ ] **T-037**: Commit
  ```bash
  git add .
  git commit -m "feat: inertia controller, routes, flash middleware"
  ```

---

## Phase 4 — Frontend — Setup & Shared Components

### 4.1 Install Dependencies

- [ ] **T-038**: Install ShadCN table component
  ```bash
  npx shadcn@latest add table
  ```

- [ ] **T-039**: Install ShadCN sonner component
  ```bash
  npx shadcn@latest add sonner
  ```

- [ ] **T-040**: Install lodash (สำหรับ debounce)
  ```bash
  npm install lodash
  npm install -D @types/lodash
  ```

- [ ] **T-041**: ตรวจสอบว่า ShadCN components พร้อมใช้
  - **Verify**: มี files ใน `resources/js/components/ui/`:
    - `button.tsx`, `card.tsx`, `input.tsx`, `select.tsx`, `table.tsx`
    - `textarea.tsx`, `badge.tsx`, `label.tsx`, `sonner.tsx`
  - ถ้าขาด component ไหน ให้ install เพิ่ม: `npx shadcn@latest add <component>`

### 4.2 TypeScript Types

- [ ] **T-042**: สร้างไฟล์ types
  - **File**: `resources/js/types/post.ts`
  - **Interfaces**: `Post`, `PaginationLink`, `PaginationMeta`, `PaginatedResponse<T>`, `PaginatedPosts`, `PostFormData`
  - ดู spec ใน [requirements-and-architecture.md § 7.2](requirements-and-architecture.md#72-typescript-types)

### 4.3 Layout Changes

- [ ] **T-043**: เพิ่ม Posts link ใน sidebar
  - **File**: `resources/js/components/app-sidebar.tsx`
  - เพิ่มลิงก์ใน `mainNavItems`:
    ```ts
    { title: 'Posts', href: '/posts', icon: NotebookPen }
    ```
  - Import `NotebookPen` จาก `lucide-react`
  - **Verify**: Sidebar แสดงลิงก์ Posts ด้วย icon ที่ถูกต้อง

- [ ] **T-044**: เพิ่ม Sonner Toaster ใน AppLayout
  - **File**: `resources/js/layouts/app-layout.tsx`
  - เพิ่ม `<Toaster position="top-right" richColors />` จาก `@/components/ui/sonner`
  - **Verify**: Component render สำเร็จ (ยังไม่ต้องแสดง toast)

### 4.4 Shared Components

- [ ] **T-045**: สร้าง `InertiaPagination` component
  - **File**: `resources/js/components/pagination/inertia-pagination.tsx`
  - **Props**: `links: PaginationLink[]`, `from: number`, `to: number`, `total: number`
  - แสดง "Showing {from} to {to} of {total}"
  - Loop `links` → render Button (disabled ถ้า `url === null`, active ใช้ `variant="default"`)
  - ใช้ `dangerouslySetInnerHTML` สำหรับ label (HTML entities จาก Laravel)
  - ใช้ Inertia `<Link>` สำหรับ navigation

- [ ] **T-046**: สร้าง `PostStatusBadge` component
  - **File**: `resources/js/components/posts/post-status-badge.tsx`
  - **Props**: `status: boolean`
  - `true` → `<Badge className="bg-green-500">Active</Badge>`
  - `false` → `<Badge className="bg-red-500">Inactive</Badge>`

- [ ] **T-047**: สร้าง `SearchBar` component
  - **File**: `resources/js/components/posts/search-bar.tsx`
  - ใช้ ShadCN `<Input>` พร้อม Search icon จาก lucide-react
  - ใช้ `useMemo` + `lodash.debounce` (500ms)
  - `onChange` → `router.get('/posts', { search: query }, { preserveState: true, replace: true })`

- [ ] **T-048**: สร้าง `PostTable` component
  - **File**: `resources/js/components/posts/post-table.tsx`
  - **Props**: `posts: Post[]`
  - Columns: #, Image (thumbnail w-14), Title, Content (substring 50), Category, Status (PostStatusBadge), Actions
  - Actions: Edit button (`<Link href="/posts/{id}/edit">`) + Delete button (variant="destructive")
  - ใช้ ShadCN Table components (Table, TableHeader, TableBody, TableRow, TableHead, TableCell)

- [ ] **T-049**: สร้าง `PostForm` shared component
  - **File**: `resources/js/components/posts/post-form.tsx`
  - **Props**:
    - `mode: 'create' | 'edit'`
    - `initialData?: Post` (สำหรับ edit mode)
    - `errors: Record<string, string>` (validation errors)
    - `processing: boolean`
    - `data: PostFormData`
    - `setData: (key, value) => void`
    - `onSubmit: (e: FormEvent) => void`
  - **Fields**:
    - Title — `<Input>` type text, value, onChange, aria-invalid
    - Category — `<Select>` options: Marvel, DC
    - Status — `<Select>` options: Active (1), Inactive (0)
    - Content — `<Textarea>` rows=6
    - Image — `<Input>` type file, onChange (setData image)
    - Image Preview — ถ้ามี file ใหม่: `URL.createObjectURL()`, ถ้า edit mode มีรูปเดิม: `/storage/{image}`
  - **Validation**: แต่ละ field แสดง `<InputError>` + `aria-invalid` จาก errors prop
  - **Submit Button**: disabled={processing}, แสดง Loader2 spinner ถ้า processing
  - **ข้อดี**: ใช้ร่วมกันทั้ง Create และ Edit page — แก้ form ที่เดียว

### 4.5 Git Checkpoint

- [ ] **T-050**: Commit
  ```bash
  git add .
  git commit -m "feat: frontend setup — types, shared components, sidebar, toaster"
  ```

---

## Phase 5 — Frontend — Pages

### 5.1 Index Page

- [ ] **T-051**: สร้าง `Posts/Index.tsx` — Basic Layout
  - **File**: `resources/js/pages/posts/index.tsx`
  - ใช้ `AppLayout` เป็น layout
  - Breadcrumb: Posts
  - Page title: Posts

- [ ] **T-052**: เพิ่ม Header Section (Search + Create Button)
  - ใช้ `<SearchBar>` component (ด้านซ้าย)
  - ใช้ `<Button asChild>` + `<Link href="/posts/create" prefetch>Create Post</Link>` (ด้านขวา)
  - Layout: `flex items-center justify-between`

- [ ] **T-053**: เพิ่ม PostTable
  - รับ `posts` prop จาก Inertia page props (type: `PaginatedPosts`)
  - ส่ง `posts.data` ไปยัง `<PostTable>`

- [ ] **T-054**: เพิ่ม Pagination
  - ส่ง `posts.links`, `posts.meta.from`, `posts.meta.to`, `posts.meta.total` ไปยัง `<InertiaPagination>`

- [ ] **T-055**: เพิ่ม Flash Message Toast
  - ใช้ `usePage()` hook ดึง `flash.message`
  - ใช้ `useEffect` — ถ้ามี `flash.message` → เรียก `toast.success(flash.message)`
  - Import `toast` จาก `sonner`

- [ ] **T-056**: เพิ่ม Delete Handler ใน Index
  - สร้าง `deletePost(id: number)` function
  - ใช้ `confirm('Are you sure want to delete this post?')`
  - ถ้า confirm → `router.delete(`/posts/${id}`)`
  - ส่ง `onDelete` callback ไปยัง `<PostTable>`

- [ ] **T-057**: ทดสอบ Index Page
  - **Verify**: `/posts` แสดงตาราง (ว่างถ้ายังไม่มี data)
  - **Verify**: Search input แสดง
  - **Verify**: Create Post button แสดง + link ถูกต้อง
  - **Verify**: Pagination แสดง (ถ้ามี data)

### 5.2 Create Page

- [ ] **T-058**: สร้าง `Posts/Create.tsx` — Layout
  - **File**: `resources/js/pages/posts/create.tsx`
  - ใช้ `AppLayout` เป็น layout
  - Breadcrumb: Posts > Create Post
  - Header: "Create Post" + "Go Back" button (`<Link href="/posts">`)

- [ ] **T-059**: เพิ่ม Form Logic
  - ใช้ Inertia `useForm<PostFormData>` hook
  - Destructure: `{ data, setData, post, errors, processing }`
  - `handleSubmit`: `e.preventDefault()` → `post(route('posts.store'))`

- [ ] **T-060**: เพิ่ม PostForm Component
  - ส่ง props ไปยัง `<PostForm mode="create" ...>`:
    - `data`, `setData`, `errors`, `processing`, `onSubmit`

- [ ] **T-061**: ทดสอบ Create Page
  - **Verify**: ฟอร์มแสดงทุก field
  - **Verify**: Submit empty → validation errors + red borders
  - **Verify**: กรอกครบ + เลือกรูป → submit สำเร็จ → redirect ไป index + toast
  - **Verify**: Image preview แสดงหลังเลือกไฟล์
  - **Verify**: Go Back button ทำงาน

### 5.3 Edit Page

- [ ] **T-062**: สร้าง `Posts/Edit.tsx` — Layout
  - **File**: `resources/js/pages/posts/edit.tsx`
  - ใช้ `AppLayout` เป็น layout
  - Breadcrumb: Posts > Edit Post
  - Header: "Edit Post" + "Go Back" button

- [ ] **T-063**: เพิ่ม Form Logic
  - รับ `postData` prop จาก Inertia page props (type: `Post`)
  - ใช้ Inertia `useForm<PostFormData>` hook พร้อม initial values จาก `postData`
  - `handleSubmit`: `router.post(`/posts/${postData.id}`, { _method: 'put', ...data })`
  - **Note**: ใช้ `router.post` + `_method: 'put'` เพราะ multipart/form-data ไม่รองรับ PUT

- [ ] **T-064**: เพิ่ม PostForm Component
  - ส่ง props ไปยัง `<PostForm mode="edit" initialData={postData} ...>`

- [ ] **T-065**: ทดสอบ Edit Page
  - **Verify**: ทุก fields pre-filled ด้วยข้อมูลเดิม
  - **Verify**: รูปเดิมแสดง (ถ้ามี)
  - **Verify**: เลือกรูปใหม่ → preview เปลี่ยน
  - **Verify**: Submit → redirect ไป index + toast "Post updated successfully."
  - **Verify**: รูปเก่าถูกลบจาก storage เมื่อเปลี่ยนรูป

### 5.4 Git Checkpoint

- [ ] **T-066**: Commit
  ```bash
  git add .
  git commit -m "feat: frontend pages — index, create, edit with CRUD operations"
  ```

---

## Phase 6 — UX Polish

### 6.1 Toast Notifications

- [ ] **T-067**: ทดสอบ toast แสดงสำหรับทุก action
  - **Verify**: Create → "Post created successfully." (green toast)
  - **Verify**: Update → "Post updated successfully." (green toast)
  - **Verify**: Delete → "Post deleted successfully." (green toast)
  - **Verify**: Position: top-right

### 6.2 Validation UX

- [ ] **T-068**: ทดสอบ validation errors ทุก field
  - **Verify**: Submit empty form → error message ใต้ทุก field
  - **Verify**: Red border (`aria-invalid`) แสดงบน fields ที่ error
  - **Verify**: กรอกบาง field → เฉพาะ field ที่ว่างแสดง error
  - **Verify**: Image > 2MB → error message

### 6.3 Image Handling

- [ ] **T-069**: ทดสอบ Image Preview — Create
  - **Verify**: เลือกไฟล์ → preview แสดงทันที
  - **Verify**: เปลี่ยนไฟล์ → preview เปลี่ยนตาม
  - **Verify**: รูปถูกเก็บใน `storage/app/public/posts/` หลัง submit

- [ ] **T-070**: ทดสอบ Image Preview — Edit
  - **Verify**: เห็นรูปเดิมจาก storage
  - **Verify**: เลือกรูปใหม่ → preview เปลี่ยนเป็นรูปใหม่
  - **Verify**: ไม่เลือกรูปใหม่ → รูปเดิมยังอยู่หลัง submit
  - **Verify**: เลือกรูปใหม่ + submit → รูปเก่าถูกลบจาก storage

### 6.4 Delete Flow

- [ ] **T-071**: ทดสอบ Delete Confirmation
  - **Verify**: คลิก Delete → `confirm()` dialog แสดง
  - **Verify**: Cancel → post ยังอยู่
  - **Verify**: OK → post ถูกลบ + toast + รูปถูกลบจาก storage

### 6.5 Loading States

- [ ] **T-072**: ทดสอบ Loading Spinner
  - **Verify**: Submit → ปุ่ม disabled + spinner แสดง
  - **Verify**: ไม่สามารถ double-submit ได้

### 6.6 Search

- [ ] **T-073**: ทดสอบ Search
  - **Verify**: พิมพ์ keyword → debounce 500ms → ผลลัพธ์ filter ตามที่ค้นหา
  - **Verify**: ค้นหาด้วย title ทำงาน
  - **Verify**: ค้นหาด้วย content ทำงาน
  - **Verify**: ลบ keyword → กลับมาแสดงทุก post
  - **Verify**: URL มี `?search=keyword` (preserveState + replace)

### 6.7 Pagination

- [ ] **T-074**: ทดสอบ Pagination
  - **Verify**: มีข้อมูลมากกว่า 5 → pagination แสดง
  - **Verify**: คลิก Next → ไปหน้าถัดไป
  - **Verify**: คลิก Previous → กลับหน้าก่อน
  - **Verify**: หน้าแรก → Previous disabled
  - **Verify**: หน้าสุดท้าย → Next disabled
  - **Verify**: Active page มี style ที่ต่างจาก inactive

### 6.8 Prefetch

- [ ] **T-075**: ทดสอบ Prefetch
  - **Verify**: Hover ปุ่ม "Create Post" → preload page (ดูใน network tab)

### 6.9 Git Checkpoint

- [ ] **T-076**: Commit
  ```bash
  git add .
  git commit -m "feat: UX polish — toasts, validation, image preview, search, pagination"
  ```

---

## Phase 7 — REST API Layer (Framework Swap Ready)

### 7.1 API Controller

- [ ] **T-077**: สร้าง directory
  ```bash
  mkdir -p app/Http/Controllers/Api
  ```

- [ ] **T-078**: สร้าง `Api\PostController`
  - **File**: `app/Http/Controllers/Api/PostController.php`
  - **Constructor**: inject `PostService` (ตัวเดียวกับ Inertia controller)
  - **Methods**:
    - `index()` → return `PostResource::collection($posts)`
    - `store()` → return `new PostResource($post)` status 201
    - `show()` → return `new PostResource($post)`
    - `update()` → return `new PostResource($post)`
    - `destroy()` → return JSON message status 200
  - **ใช้ Form Requests เดียวกัน**: `StorePostRequest`, `UpdatePostRequest`

### 7.2 API Routes

- [ ] **T-079**: เพิ่ม API routes ใน `routes/api.php`
  ```php
  Route::middleware('auth:sanctum')->group(function () {
      Route::apiResource('posts', Api\PostController::class);
  });
  ```
  - **Verify**: `php artisan route:list --path=api/posts` แสดง 5 routes

### 7.3 API Testing

- [ ] **T-080**: ทดสอบ `GET /api/posts`
  - **Verify**: JSON response ตาม format ใน requirements (data, links, meta)

- [ ] **T-081**: ทดสอบ `POST /api/posts` (multipart/form-data)
  - **Verify**: Status 201 + post ถูกสร้าง

- [ ] **T-082**: ทดสอบ `PUT /api/posts/{id}` + `DELETE /api/posts/{id}`
  - **Verify**: Update/delete ทำงานถูกต้อง

### 7.4 Verify Inertia Unaffected

- [ ] **T-083**: ทดสอบว่า Inertia routes ยังทำงานปกติ
  - **Verify**: CRUD ผ่าน browser ทำงานเหมือนเดิม ไม่กระทบจากการเพิ่ม API routes

### 7.5 Git Checkpoint

- [ ] **T-084**: Commit
  ```bash
  git add .
  git commit -m "feat: REST API layer — framework swap ready"
  ```

---

## Phase 8 — Testing & Final Verification

### 8.1 Backend Tests

- [ ] **T-085**: Run existing tests
  ```bash
  php artisan test
  ```
  - **Verify**: ไม่มี test ที่ fail (starter kit tests ยังผ่าน)

### 8.2 Full Manual Test — Happy Path

- [ ] **T-086**: ทดสอบ End-to-End Flow
  1. Register user ใหม่
  2. Login
  3. ไปหน้า Posts (sidebar)
  4. สร้าง Post ใหม่ 6+ records (เพื่อทดสอบ pagination)
  5. ตรวจสอบ index: ตาราง, status badges, thumbnails
  6. Search: ค้นหาด้วย title → ผลลัพธ์ถูกต้อง
  7. Pagination: เลื่อนหน้า → ทำงานถูกต้อง
  8. Edit: แก้ไข title + เปลี่ยนรูป → บันทึกสำเร็จ
  9. Delete: ลบ post → confirm → ลบสำเร็จ + toast
  10. Logout

### 8.3 Edge Cases

- [ ] **T-087**: ทดสอบ Edge Cases
  - Submit form ที่มี title ซ้ำ (slug ซ้ำ) → ควรจัดการ error
  - Upload ไฟล์ที่ไม่ใช่ image → validation error
  - Upload ไฟล์ > 2MB → validation error
  - เข้าถึง `/posts` โดยไม่ login → redirect ไป login
  - แก้ไข/ลบ post ของ user อื่น → 403 หรือ 404

### 8.4 API Standalone Verification

- [ ] **T-088**: ทดสอบ API ด้วย Postman/curl
  - Login via Sanctum → ได้ token/cookie
  - `GET /api/posts` → JSON list
  - `POST /api/posts` → สร้าง post
  - `GET /api/posts/{id}` → ดู post
  - `PUT /api/posts/{id}` → แก้ไข post
  - `DELETE /api/posts/{id}` → ลบ post
  - **Verify**: Response shape ตรงตาม spec ใน requirements

### 8.5 Performance Check

- [ ] **T-089**: ตรวจสอบ N+1 Query
  - ใช้ Laravel Debugbar หรือ `DB::enableQueryLog()`
  - Index page ไม่ควรมี N+1 query

### 8.6 Code Quality

- [ ] **T-090**: ตรวจสอบ Code Quality
  - ไม่มี `console.log` ใน production code
  - ไม่มี `any` type ใน TypeScript
  - ไม่มี `dd()` หรือ `dump()` ใน PHP code
  - ทุก component มี proper TypeScript types

### 8.7 Final Git

- [ ] **T-091**: Final commit + tag
  ```bash
  git add .
  git commit -m "chore: final cleanup and verification"
  git tag v1.0.0
  ```

- [ ] **T-092**: สรุปผลลัพธ์
  - [ ] ทุก feature ตาม requirements ทำงานครบ
  - [ ] Inertia CRUD ทำงานปกติ
  - [ ] REST API ทำงานแยกได้
  - [ ] Architecture พร้อมสำหรับ framework swap

---

## Quick Reference — File Checklist

### Backend Files ที่ต้องสร้าง/แก้ไข

| # | File | Action | Phase |
|---|------|--------|-------|
| 1 | `database/migrations/xxxx_create_posts_table.php` | แก้ไข schema | 1 |
| 2 | `app/Models/Post.php` | แก้ไข — guarded, relationship | 1 |
| 3 | `app/Models/User.php` | แก้ไข — เพิ่ม posts() | 1 |
| 4 | `app/Repositories/Contracts/PostRepositoryInterface.php` | สร้างใหม่ | 2 |
| 5 | `app/Repositories/Eloquent/PostRepository.php` | สร้างใหม่ | 2 |
| 6 | `app/Services/PostService.php` | สร้างใหม่ | 2 |
| 7 | `app/Http/Requests/StorePostRequest.php` | สร้างใหม่ | 2 |
| 8 | `app/Http/Requests/UpdatePostRequest.php` | สร้างใหม่ | 2 |
| 9 | `app/Http/Resources/PostResource.php` | สร้างใหม่ | 2 |
| 10 | `app/Providers/RepositoryServiceProvider.php` | สร้างใหม่ | 2 |
| 11 | `bootstrap/providers.php` | แก้ไข — register provider | 2 |
| 12 | `app/Http/Controllers/PostController.php` | แก้ไข — implement CRUD | 3 |
| 13 | `routes/web.php` | แก้ไข — เพิ่ม resource route | 3 |
| 14 | `app/Http/Middleware/HandleInertiaRequests.php` | แก้ไข — flash sharing | 3 |
| 15 | `app/Http/Controllers/Api/PostController.php` | สร้างใหม่ | 7 |
| 16 | `routes/api.php` | แก้ไข — เพิ่ม API routes | 7 |

### Frontend Files ที่ต้องสร้าง/แก้ไข

| # | File | Action | Phase |
|---|------|--------|-------|
| 1 | `resources/js/types/post.ts` | สร้างใหม่ | 4 |
| 2 | `resources/js/components/app-sidebar.tsx` | แก้ไข — เพิ่ม Posts link | 4 |
| 3 | `resources/js/layouts/app-layout.tsx` | แก้ไข — เพิ่ม Toaster | 4 |
| 4 | `resources/js/components/pagination/inertia-pagination.tsx` | สร้างใหม่ | 4 |
| 5 | `resources/js/components/posts/post-status-badge.tsx` | สร้างใหม่ | 4 |
| 6 | `resources/js/components/posts/search-bar.tsx` | สร้างใหม่ | 4 |
| 7 | `resources/js/components/posts/post-table.tsx` | สร้างใหม่ | 4 |
| 8 | `resources/js/components/posts/post-form.tsx` | สร้างใหม่ | 4 |
| 9 | `resources/js/pages/posts/index.tsx` | สร้างใหม่ | 5 |
| 10 | `resources/js/pages/posts/create.tsx` | สร้างใหม่ | 5 |
| 11 | `resources/js/pages/posts/edit.tsx` | สร้างใหม่ | 5 |

---

## Dependencies Graph

```
Phase 0 (Setup)
  └── Phase 1 (Database & Model)
        └── Phase 2 (Repository & Service)
              └── Phase 3 (Controllers & Routes)
                    ├── Phase 4 (Frontend Components)  ← can start in parallel with Phase 3
                    │     └── Phase 5 (Frontend Pages)
                    │           └── Phase 6 (UX Polish)
                    └── Phase 7 (REST API)  ← can start after Phase 2
                          └── Phase 8 (Testing)  ← requires all above
```

> **Note**: Phase 4 (Frontend Components) สามารถเริ่มพัฒนาไปพร้อมกับ Phase 3 (Controllers) ได้
> เพราะ components ไม่ต้องการ backend ในการพัฒนา — ต้องการแค่ TypeScript types
> Phase 7 (REST API) สามารถเริ่มได้ทันทีหลัง Phase 2 เสร็จ เพราะใช้ Service layer ตัวเดียวกัน

---

> **Last Updated**: 2026-03-31
