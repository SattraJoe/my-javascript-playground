# Fullstack CRUD App — Requirements & System Design

**Document Version:** 1.0  
**Last Updated:** March 31, 2026  
**Source:** [YouTube — Decode Mania](https://www.youtube.com/watch?v=-9HyHaveptU)  
**Purpose:** วิเคราะห์ Requirements และออกแบบระบบ Fullstack CRUD App ตาม transcript  
**Tech Stack:** Laravel 12 + Inertia.js 2.0 + React (TSX) + shadcn/ui + SQLite  
**Total Sections:** 10

---

## Executive Summary

เอกสารนี้วิเคราะห์ทุก requirement จาก video transcript ของ **Decode Mania** (Sahil) สำหรับการพัฒนา **Posts CRUD Application** ด้วย Laravel 12 + Inertia.js v2.0 + React + shadcn/ui โดยครอบคลุม:

1. ✅ **Authentication** — Login, Register, Profile, Password, Appearance (มาจาก React Starter Kit)
2. ✅ **Posts CRUD** — Create, Read, Update, Delete พร้อม Image Upload
3. ✅ **Server-side Search** — Debounced search (500ms) filter ด้วย title/content LIKE query
4. ✅ **Server-side Pagination** — Laravel `paginate()` พร้อม custom React pagination component
5. ✅ **Form Validation** — Server-side validation + client-side error display (InputError + aria-invalid)
6. ✅ **Flash Messages** — Inertia shared data + Sonner toast notification (top-right, richColors)
7. ✅ **Image Management** — Upload to public disk, preview ด้วย `createObjectURL`, ลบ old image เมื่อ update/delete

### Section Overview

| Section | หัวข้อ | เนื้อหา |
|---------|--------|---------|
| 1 | Tech Stack | เทคโนโลยีทั้งหมดที่ใช้ + หมายเหตุเรื่อง frontend portability |
| 2 | Database Schema | ER diagram (ASCII) + migration columns + relationships |
| 3 | Routes | Resource routes ทั้ง 7 เส้น + middleware |
| 4 | Backend — Controller & Model | แต่ละ method ของ PostController + Post model |
| 5 | Frontend Pages | index.tsx, create.tsx, edit.tsx + shared components |
| 6 | UI Components | shadcn/ui components ที่ต้องติดตั้ง + Tailwind classes |
| 7 | Cross-cutting Concerns | Flash messages, Sonner, storage link, sidebar |
| 8 | TypeScript Interfaces | PostType, LinksType, PostsType |
| 9 | Step-by-Step Implementation | Checklist 10 phases ตาม transcript |
| 10 | Frontend Framework Portability | หมายเหตุเรื่องการเปลี่ยน framework ในอนาคต |

---

## Section 1: Tech Stack

### 1.1 Technology ทั้งหมดที่ใช้ตาม Transcript

| Layer | Technology | Version | หมายเหตุ |
|-------|-----------|---------|---------|
| **Backend Framework** | Laravel | 12 | React Starter Kit |
| **Frontend Framework** | React | 18+ (TSX) | TypeScript enabled |
| **Bridge** | Inertia.js | 2.0 | เชื่อม Laravel ↔ React โดยไม่ต้องสร้าง REST API |
| **UI Components** | shadcn/ui | latest | Table, Select, Textarea, Card, Button, Badge, Sonner |
| **CSS** | Tailwind CSS | 4+ | มากับ starter kit |
| **Icons** | lucide-react | latest | มากับ starter kit (NotebookPen, Search, Loader2) |
| **Build Tool** | Vite | latest | มากับ starter kit |
| **Database** | SQLite | default | ไฟล์ `database/database.sqlite` |
| **Auth** | Laravel Built-in | — | Login, Register, Profile, Password (มากับ starter kit) |
| **Search Utility** | lodash.debounce | latest | ต้องติดตั้งเพิ่ม (`npm i lodash.debounce`) |
| **Types** | @types/lodash | latest | ต้องติดตั้งเพิ่ม |
| **Notifications** | Sonner | latest | ต้องติดตั้ง shadcn component (`npx shadcn@latest add sonner`) |
| **Package Manager** | npm | — | ใช้สำหรับ frontend dependencies |
| **Composer** | — | — | ใช้สำหรับ backend dependencies |

### 1.2 Frontend Portability

Inertia.js มี **official adapter** สำหรับ frontend framework หลายตัว:

| Framework | Inertia Adapter | สถานะ |
|-----------|----------------|--------|
| **React** | `@inertiajs/react` | ✅ ใช้ในโปรเจกต์นี้ |
| **Vue 3** | `@inertiajs/vue3` | ✅ Official support |
| **Svelte** | `@inertiajs/svelte` | ✅ Official support |
| **Angular** | ไม่มี | ❌ ไม่มี official adapter — ต้องสร้าง REST API แยกหากจะใช้ |

> **หมายเหตุ:** หากเปลี่ยนจาก React เป็น Vue/Svelte — **backend (Laravel) ไม่ต้องแก้เลย** เพราะ `Inertia::render()` ส่ง data เป็น props ให้ frontend component เหมือนกันทุก adapter เปลี่ยนเฉพาะไฟล์ใน `resources/js/pages/` และ `resources/js/components/` เท่านั้น

---

## Section 2: Database Schema

### 2.1 ER Diagram (ASCII)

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
});
```

### 2.3 Column Details

| Column | Type | Constraints | หมายเหตุ |
|--------|------|-------------|---------|
| `id` | `bigint` (auto-increment) | PK | — |
| `user_id` | `bigint unsigned` | FK → `users.id`, CASCADE ON DELETE | ทุก post เป็นของ user คนเดียว |
| `title` | `string(255)` | required | — |
| `slug` | `string(255)` | UNIQUE | สร้างอัตโนมัติจาก `Str::slug($title)` |
| `content` | `text` | required | — |
| `image` | `string(255)` | nullable | เก็บ path เช่น `posts/abc123.jpg` |
| `category` | `string(255)` | required | ค่า: `Marvel`, `DC` |
| `status` | `boolean` | default `true` | `1` = active, `0` = inactive |
| `created_at` | `timestamp` | auto | — |
| `updated_at` | `timestamp` | auto | — |

### 2.4 Model Configuration

**Post Model (`app/Models/Post.php`):**

```php
class Post extends Model
{
    protected $guarded = [];  // ไม่ป้องกัน mass assignment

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

### 3.1 Resource Route Definition

```php
// routes/web.php
Route::middleware(['auth'])->group(function () {
    Route::resource('posts', PostController::class);
});
```

### 3.2 Generated Routes (ทั้ง 7 เส้น)

| HTTP Method | URI | Controller Method | ชื่อ Route | หน้าที่ |
|-------------|-----|-------------------|------------|---------|
| GET | `/posts` | `index()` | `posts.index` | แสดงรายการ posts (search + pagination) |
| GET | `/posts/create` | `create()` | `posts.create` | แสดงฟอร์มสร้าง post |
| POST | `/posts` | `store()` | `posts.store` | บันทึก post ใหม่ |
| GET | `/posts/{post}` | `show()` | `posts.show` | *(ไม่ได้ใช้ใน transcript)* |
| GET | `/posts/{post}/edit` | `edit()` | `posts.edit` | แสดงฟอร์มแก้ไข post |
| PUT/PATCH | `/posts/{post}` | `update()` | `posts.update` | อัปเดต post |
| DELETE | `/posts/{post}` | `destroy()` | `posts.destroy` | ลบ post |

> **หมายเหตุ:** ทั้งหมดอยู่ภายใต้ `auth` middleware — ต้อง login ก่อนเข้าถึง

---

## Section 4: Backend — Controller & Model

### 4.1 PostController Methods

#### `index(Request $request)`

```php
public function index(Request $request)
{
    $query = auth()->user()->posts()->latest();

    if ($request->has('search') && $request->search !== null) {
        $query->where(function ($q) use ($request) {
            $q->where('title', 'like', '%' . $request->search . '%')
              ->orWhere('content', 'like', '%' . $request->search . '%');
        });
    }

    $posts = $query->paginate(5);

    return Inertia::render('posts/index', [
        'posts' => $posts,
    ]);
}
```

**สิ่งที่ทำ:**
- ดึง posts ของ user ที่ login อยู่ (`auth()->user()->posts()`)
- เรียงจากใหม่สุด (`latest()`)
- ถ้ามี search query → filter ด้วย `title` หรือ `content` ที่มีคำค้น (LIKE %query%)
- Paginate 5 records ต่อหน้า
- ส่งข้อมูลไปหน้า `posts/index` ผ่าน Inertia

#### `create()`

```php
public function create()
{
    return Inertia::render('posts/create');
}
```

**สิ่งที่ทำ:** render หน้าฟอร์มสร้าง post

#### `store(Request $request)`

```php
public function store(Request $request)
{
    $request->validate([
        'title'    => ['required', 'string', 'max:255'],
        'content'  => ['required', 'string'],
        'status'   => ['required', 'string'],
        'category' => ['required', 'string'],
        'image'    => ['required', 'image', 'max:2048'],
    ]);

    $file = $request->file('image');
    $filePath = $file->store('posts', 'public');

    Post::create([
        'user_id'  => auth()->user()->id,
        'title'    => $request->title,
        'slug'     => Str::slug($request->title),
        'content'  => $request->content,
        'status'   => $request->status,
        'category' => $request->category,
        'image'    => $filePath,
    ]);

    return to_route('posts.index')->with('message', 'Post created successfully.');
}
```

**สิ่งที่ทำ:**
- Validate ทุก field (image required, max 2MB)
- เก็บ image ใน `storage/app/public/posts/` directory
- สร้าง slug อัตโนมัติจาก title ด้วย `Str::slug()`
- Redirect กลับ index พร้อม flash message

#### `edit(Post $post)`

```php
public function edit(Post $post)
{
    return Inertia::render('posts/edit', [
        'postData' => $post,
    ]);
}
```

**สิ่งที่ทำ:** ส่ง post data ไปหน้า edit form

#### `update(Request $request, Post $post)`

```php
public function update(Request $request, Post $post)
{
    $request->validate([
        'title'    => ['required', 'string', 'max:255'],
        'content'  => ['required', 'string'],
        'status'   => ['required', 'string'],
        'category' => ['required', 'string'],
        'image'    => ['nullable', 'image', 'max:2048'],
    ]);

    $filePath = $post->image;

    if ($request->hasFile('image') && $request->image !== null) {
        $file = $request->file('image');
        $filePath = $file->store('posts', 'public');

        // ลบรูปเก่า
        Storage::disk('public')->delete($post->image);
    }

    $post->update([
        'title'    => $request->title,
        'slug'     => Str::slug($request->title),
        'content'  => $request->content,
        'status'   => $request->status,
        'category' => $request->category,
        'image'    => $filePath,
    ]);

    return to_route('posts.index')->with('message', 'Post updated successfully.');
}
```

**สิ่งที่ทำ:**
- Validate เหมือน store แต่ **image เป็น nullable** (ไม่บังคับเปลี่ยนรูป)
- ถ้ามี image ใหม่ → store ใหม่ + ลบรูปเก่าจาก storage
- Update ทุก field + redirect พร้อม flash message

#### `destroy(Post $post)`

```php
public function destroy(Post $post)
{
    if ($post->image) {
        Storage::disk('public')->delete($post->image);
    }

    $post->delete();
}
```

**สิ่งที่ทำ:**
- ลบ image จาก storage (ถ้ามี)
- ลบ post record จาก database
- ไม่มี redirect — client-side ใช้ `toast.success()` แจ้งเตือนเอง

---

## Section 5: Frontend Pages

### 5.1 โครงสร้างไฟล์

```
resources/js/
├── pages/
│   ├── posts/
│   │   ├── index.tsx      ← รายการ posts + search + pagination
│   │   ├── create.tsx     ← ฟอร์มสร้าง post
│   │   └── edit.tsx       ← ฟอร์มแก้ไข post
│   └── dashboard.tsx      ← (มาจาก starter kit)
├── components/
│   ├── app-sidebar.tsx    ← เพิ่ม Posts link
│   ├── inertia-pagination.tsx  ← custom pagination component
│   └── ui/                ← shadcn/ui components
└── layouts/
    └── app-layout.tsx     ← เพิ่ม Sonner Toaster
```

### 5.2 Index Page — `pages/posts/index.tsx`

**Layout:**
```
┌──────────────────────────────────────────────┐
│  Breadcrumb: Posts                           │
├──────────────────────────────────────────────┤
│  [🔍 Search...]              [Create Post]   │
├──────────────────────────────────────────────┤
│  Card                                        │
│  ┌──────────────────────────────────────────┐│
│  │ # │ Image │ Title │ Content │ Cat │ Status│ Actions │
│  │ 1 │ 🖼️   │ Thor  │ demo... │ Mar │ ✅   │ ✏️  🗑️ │
│  │ 2 │ 🖼️   │ Loki  │ demo... │ DC  │ ❌   │ ✏️  🗑️ │
│  └──────────────────────────────────────────┘│
├──────────────────────────────────────────────┤
│  ◀ Previous │ 1 │ 2 │ 3 │ Next ▶           │
│  Showing 1 to 5 of 6 results                │
└──────────────────────────────────────────────┘
```

**Functionalities:**
- **Search:** input field (Origin UI style) พร้อม Search icon, debounced 500ms ส่ง GET request ไป server ผ่าน `router.get()` พร้อม `preserveState: true, replace: true`
- **Create button:** `<Link>` ไป `/posts/create` พร้อม `prefetch` attribute
- **Table:** shadcn `Table` แสดง columns: #, Image, Title, Content (substring 0-50), Category, Status (Badge), Actions
- **Status badge:** `<Badge>` สี `bg-green-500` = active, `bg-red-500` = inactive
- **Image:** `<img src="/storage/{post.image}" />` (ต้อง `php artisan storage:link`)
- **Actions:** Edit button (link ไป `/posts/{id}/edit` พร้อม `prefetch`) + Delete button (destructive variant)
- **Delete:** `confirm()` dialog → `router.delete()` → `toast.success('Post deleted successfully.')`
- **Pagination:** custom `InertiaPagination` component ด้านล่าง table
- **Flash message:** `usePage().props.flash.message` → `toast.success()` ผ่าน `useEffect`

### 5.3 Create Page — `pages/posts/create.tsx`

**Layout:**
```
┌──────────────────────────────────────────────┐
│  Breadcrumb: Posts > Create Post             │
├──────────────────────────────────────────────┤
│  Create Post                      [Go Back]  │
├──────────────────────────────────────────────┤
│  Card                                        │
│  ┌──────────────────────────────────────────┐│
│  │ Title: [________________________]        ││
│  │ Category: [Select ▼]  Status: [Select ▼] ││
│  │ Content:                                 ││
│  │ [textarea 6 rows________________]        ││
│  │ Image: [Choose file]                     ││
│  │ [Image Preview]                          ││
│  │                          [Create Post]   ││
│  └──────────────────────────────────────────┘│
└──────────────────────────────────────────────┘
```

**Functionalities:**
- **Form state:** Inertia `useForm<FormData>()` hook จัดการ `{ title, category, status, content, image }`
- **Fields:**
  - `title` — `<Input type="text">` + `value={data.title}` + `onChange`
  - `category` — shadcn `<Select>` พร้อม options: Marvel, DC + `onValueChange`
  - `status` — shadcn `<Select>` พร้อม options: Active, Inactive + `onValueChange`
  - `content` — shadcn `<Textarea rows={6}>` + `value={data.content}` + `onChange`
  - `image` — `<Input type="file">` + `onChange` (extract `e.target.files[0]`, `setData('image', file)`)
- **Image preview:** ถ้า `data.image` มีค่า → แสดง `<img src={URL.createObjectURL(data.image)} />` พร้อม `rounded-lg`
- **Validation errors:** `<InputError message={errors.title} />` + `aria-invalid={!!errors.title}` ทุก field
- **Submit:** `onSubmit` → `e.preventDefault()` → `post(route('posts.store'))` + disabled ขณะ `processing` + `<Loader2 className="animate-spin" />`
- **Go back:** `<Link href="/posts">` ใน button

### 5.4 Edit Page — `pages/posts/edit.tsx`

**Layout:** เหมือน Create Page แต่:
- Title → "Edit Post"
- Form pre-filled ด้วยข้อมูลจาก `postData` prop
- Image preview แสดงรูปเดิมจาก storage (`/storage/{postData.image}`) + รูปใหม่ถ้าเลือก
- Submit button → "Update Post"

**Functionalities:**
- **Props:** รับ `postData` จาก controller (`PostType` interface)
- **Pre-fill:** `useForm` initialize ด้วย `{ title: postData.title, category: postData.category, ... image: null }`
- **Category/Status select:** ใช้ conditional default value: `data.category` สำหรับ category, `data.status == 1 ? 'active' : 'inactive'` สำหรับ status
- **Image preview (existing):** แสดง `<img src="/storage/{postData.image}" />` เมื่อยังไม่ได้เลือกรูปใหม่
- **Image preview (new):** เมื่อเลือกรูปใหม่ → แสดง `createObjectURL()` แทน
- **Submit:** `router.post(/posts/${postData.id}, { _method: 'put', ...data })` — ใช้ method spoofing เพราะ form ส่งไฟล์ได้เฉพาะ POST
- **Errors:** ดึงจาก `usePage().props.errors` แทน `useForm` errors

---

## Section 6: UI Components

### 6.1 shadcn/ui Components ที่ต้องติดตั้ง

```bash
npx shadcn@latest add table
npx shadcn@latest add select
npx shadcn@latest add textarea
npx shadcn@latest add sonner
```

> **หมายเหตุ:** Card, Button, Badge, Input, Label มากับ React Starter Kit อยู่แล้ว — ไม่ต้องติดตั้งเพิ่ม

### 6.2 npm Packages ที่ต้องติดตั้งเพิ่ม

```bash
npm i lodash.debounce
npm i -D @types/lodash
```

### 6.3 Components ที่ใช้ (สรุป)

| Component | Source | ใช้ในหน้า | หน้าที่ |
|-----------|--------|----------|---------|
| `Table`, `TableHeader`, `TableRow`, `TableHead`, `TableBody`, `TableCell` | `@/components/ui/table` | index | แสดงตาราง posts |
| `Card`, `CardContent` | `@/components/ui/card` | index, create, edit | wrapper ให้ table และ form |
| `Button` | `@/components/ui/button` | ทุกหน้า | ปุ่ม action ต่างๆ |
| `Badge` | `@/components/ui/badge` | index | แสดง status (active/inactive) |
| `Input` | `@/components/ui/input` | index, create, edit | search field, title, image file |
| `Label` | `@/components/ui/label` | create, edit | label สำหรับ form fields |
| `Select`, `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectValue` | `@/components/ui/select` | create, edit | dropdown สำหรับ category + status |
| `Textarea` | `@/components/ui/textarea` | create, edit | content field (6 rows) |
| `Toaster` | `@/components/ui/sonner` | app-layout | แสดง toast notification |
| `InputError` | `@/components/input-error` | create, edit | แสดง validation error message |
| `Link` | `@inertiajs/react` | ทุกหน้า | navigation + form links |
| `Search` icon | `lucide-react` | index | icon ใน search input |
| `NotebookPen` icon | `lucide-react` | sidebar | icon สำหรับ Posts link |
| `Loader2` icon | `lucide-react` | create, edit | loading spinner ขณะ submit |

---

## Section 7: Cross-cutting Concerns

### 7.1 Flash Messages — HandleInertiaRequests Middleware

เพิ่ม flash data sharing ใน `app/Http/Middleware/HandleInertiaRequests.php`:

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

### 7.2 Sonner Toast — App Layout

เพิ่ม `<Toaster>` ใน `resources/js/layouts/app-layout.tsx`:

```tsx
import { Toaster } from '@/components/ui/sonner';

// ภายใน layout component:
<Toaster position="top-right" richColors />
```

### 7.3 Flash Message Consumer (Index Page)

```tsx
import { toast } from 'sonner';
import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';

const { flash } = usePage<{ flash: { message: string } }>().props;

useEffect(() => {
    if (flash?.message) {
        toast.success(flash.message);
    }
}, [flash]);
```

### 7.4 Storage Link

```bash
php artisan storage:link
```

สร้าง symlink `public/storage` → `storage/app/public` เพื่อให้ browser เข้าถึง uploaded images ผ่าน URL `/storage/posts/xxx.jpg`

### 7.5 Sidebar Navigation

เพิ่ม Posts link ใน `resources/js/components/app-sidebar.tsx`:

```tsx
import { NotebookPen } from 'lucide-react';

// ใน mainNavItems array:
{
    title: 'Posts',
    href: '/posts',
    icon: NotebookPen,
}
```

---

## Section 8: TypeScript Interfaces

### 8.1 PostType

```tsx
interface PostType {
    id: number;
    title: string;
    content: string;
    category: string;
    status: string;
    image: string;
}
```

### 8.2 LinksType (Pagination)

```tsx
interface LinksType {
    url: string | null;
    label: string;
    active: boolean;
}
```

### 8.3 PostsType (Paginated Response)

```tsx
interface PostsType {
    data: PostType[];
    links: LinksType[];
    from: number;
    to: number;
    total: number;
}
```

### 8.4 PostDataType (Edit Page Props)

```tsx
interface PostDataType {
    id: number;
    title: string;
    content: string;
    category: string;
    status: string;
    image: string;
}
```

### 8.5 Form Data Type (Create/Edit Form)

```tsx
interface FormData {
    title: string;
    category: string;
    status: string;
    content: string;
    image: File | null;
}
```

---

## Section 9: Step-by-Step Implementation Guide

### Phase 1: Installation & Setup

- [ ] `laravel new crud-inertia` → เลือก React starter kit → Laravel auth → PHPUnit
- [ ] `npm install && npm run build`
- [ ] `composer run dev` (start local server)
- [ ] เปิด `localhost:8000` → ทดสอบ register/login ทำงานปกติ
- [ ] `git init && git add . && git commit -m "first commit"`

### Phase 2: Model + Migration + Controller

- [ ] `php artisan make:model Post -mcr` (สร้าง Model + Migration + Resource Controller)
- [ ] เปิด migration file → กำหนด schema ตาม Section 2.2
- [ ] `php artisan migrate`
- [ ] เปิด `app/Models/Post.php` → เพิ่ม `$guarded = []` + `belongsTo(User::class)`
- [ ] เปิด `app/Models/User.php` → เพิ่ม `hasMany(Post::class)`

### Phase 3: Routes & Sidebar

- [ ] เปิด `routes/web.php` → เพิ่ม `Route::resource('posts', PostController::class)` ใน auth middleware group
- [ ] เปิด `app-sidebar.tsx` → เพิ่ม Posts link พร้อม `NotebookPen` icon

### Phase 4: Index Page — Basic Table

- [ ] สร้าง `resources/js/pages/posts/index.tsx` (copy จาก dashboard)
- [ ] `PostController@index` → `return Inertia::render('posts/index', ['posts' => ...])`
- [ ] ติดตั้ง shadcn Table: `npx shadcn@latest add table`
- [ ] ออกแบบ table พร้อม columns: #, Image, Title, Content, Category, Status, Actions
- [ ] `php artisan storage:link` (เพื่อแสดง image)

### Phase 5: Create Page — Form + Validation

- [ ] สร้าง `resources/js/pages/posts/create.tsx`
- [ ] ติดตั้ง shadcn components: `npx shadcn@latest add select textarea`
- [ ] `PostController@create` → `return Inertia::render('posts/create')`
- [ ] ออกแบบ form: title, category (select), status (select), content (textarea), image (file)
- [ ] ใช้ `useForm` hook สำหรับ form state management
- [ ] เพิ่ม image preview ด้วย `URL.createObjectURL()`
- [ ] เพิ่ม `InputError` + `aria-invalid` ทุก field
- [ ] เพิ่ม submit handler → `post(route('posts.store'))`
- [ ] `PostController@store` → validate + store image + create post + redirect with flash

### Phase 6: Flash Messages & Sonner Toast

- [ ] ติดตั้ง Sonner: `npx shadcn@latest add sonner`
- [ ] เพิ่ม flash data sharing ใน `HandleInertiaRequests.php`
- [ ] เพิ่ม `<Toaster position="top-right" richColors />` ใน `app-layout.tsx`
- [ ] Index page: `useEffect` → ถ้ามี `flash.message` → `toast.success()`

### Phase 7: Search + Pagination

- [ ] ติดตั้ง lodash: `npm i lodash.debounce && npm i -D @types/lodash`
- [ ] Index page: เพิ่ม search input + debounced `router.get()` (500ms)
- [ ] `PostController@index` → เพิ่ม search filter (LIKE %query%) + `paginate(5)`
- [ ] สร้าง `components/inertia-pagination.tsx`
- [ ] แสดง pagination ด้านล่าง table (Previous/Next + page numbers + showing X to Y of Z)
- [ ] อัปเดต TypeScript types: `PostsType`, `LinksType`
- [ ] เปลี่ยน `posts.map()` เป็น `posts.data.map()` (เพราะ pagination wraps data)

### Phase 8: Edit Page

- [ ] สร้าง `resources/js/pages/posts/edit.tsx` (copy จาก create)
- [ ] `PostController@edit` → ส่ง `postData` ไป edit page
- [ ] Pre-fill form ด้วย `postData` props
- [ ] แสดง existing image preview จาก storage
- [ ] Submit ด้วย `router.post()` + `_method: 'put'` (method spoofing)
- [ ] `PostController@update` → validate + replace image (ถ้ามี) + ลบรูปเก่า + update + redirect

### Phase 9: Delete

- [ ] Index page: เพิ่ม delete button (destructive variant) + `onClick` handler
- [ ] `confirm('Are you sure?')` → `router.delete(/posts/${id})` → `toast.success()`
- [ ] `PostController@destroy` → ลบ image จาก storage + ลบ post

### Phase 10: Final Testing & Verification

- [ ] ทดสอบ Create post → ตรวจ database + storage + redirect + flash message
- [ ] ทดสอบ Read (index) → table แสดงข้อมูลถูกต้อง + image + status badge
- [ ] ทดสอบ Search → debounced filter ทำงาน + ผลลัพธ์ถูกต้อง
- [ ] ทดสอบ Pagination → navigate หน้า + disabled states + showing count
- [ ] ทดสอบ Edit → pre-fill ถูกต้อง + update ทุก field + replace image
- [ ] ทดสอบ Delete → confirm dialog + ลบ record + ลบ image + toast
- [ ] ทดสอบ Validation → ส่งฟอร์มเปล่า → error messages + red borders
- [ ] ทดสอบ Auth → ไม่สามารถเข้าถึง `/posts` โดยไม่ login

---

## Section 10: Frontend Framework Portability

### 10.1 สถาปัตยกรรม Inertia.js — Backend Agnostic to Frontend

```
┌─────────────────────────────────────────────────────────┐
│                    Laravel Backend                       │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐ │
│  │ Routes       │→ │ Controller   │→ │ Inertia::     │ │
│  │ (web.php)    │  │ (PostCtrl)   │  │ render()      │ │
│  └──────────────┘  └──────────────┘  └───────┬───────┘ │
│                                               │         │
│  ส่ง props (data) ผ่าน Inertia protocol       │         │
└───────────────────────────────────────────────┼─────────┘
                                                │
                    ┌───────────────────────────┼──────┐
                    │     Inertia Adapter Layer         │
                    │  (สลับได้ไม่กระทบ backend)         │
                    ├──────────────────────────────────┤
                    │  @inertiajs/react  ← ใช้ตอนนี้   │
                    │  @inertiajs/vue3   ← เปลี่ยนได้   │
                    │  @inertiajs/svelte ← เปลี่ยนได้   │
                    └──────────────────────────────────┘
                                                │
                    ┌───────────────────────────┼──────┐
                    │     Frontend Pages (TSX/Vue/Svelte)│
                    │  resources/js/pages/posts/        │
                    │   ├── index.tsx → index.vue        │
                    │   ├── create.tsx → create.vue      │
                    │   └── edit.tsx → edit.vue           │
                    └──────────────────────────────────┘
```

### 10.2 สิ่งที่ต้องเปลี่ยนเมื่อย้าย Framework

| Layer | เปลี่ยนเป็น Vue/Svelte | เปลี่ยนเป็น Angular |
|-------|----------------------|---------------------|
| **routes/web.php** | ❌ ไม่ต้องแก้ | ✅ ต้องสร้าง API routes แยก |
| **PostController** | ❌ ไม่ต้องแก้ | ✅ ต้อง return JSON แทน Inertia |
| **Post Model** | ❌ ไม่ต้องแก้ | ❌ ไม่ต้องแก้ |
| **Migration** | ❌ ไม่ต้องแก้ | ❌ ไม่ต้องแก้ |
| **HandleInertiaRequests** | ❌ ไม่ต้องแก้ | ✅ ต้องเปลี่ยนเป็น API middleware |
| **resources/js/pages/** | ✅ เขียนใหม่เป็น .vue / .svelte | ✅ เขียนใหม่เป็น Angular components |
| **resources/js/components/** | ✅ เขียนใหม่ | ✅ เขียนใหม่ |
| **Inertia adapter** | ✅ เปลี่ยน package | ✅ ไม่ใช้ Inertia (ใช้ HTTP client) |
| **shadcn/ui** | ✅ ใช้ shadcn-vue | ✅ ใช้ Angular Material หรืออื่น |
| **Starter Kit** | ✅ ใช้ Laravel Vue starter kit | ✅ ต้อง setup auth เอง |

> **สรุป:** การเปลี่ยนจาก React เป็น **Vue หรือ Svelte** — แก้เฉพาะ frontend files เท่านั้น, backend ไม่ต้องแตะ  
> การเปลี่ยนเป็น **Angular** — ต้อง refactor backend เป็น REST API + สร้าง Angular app แยก

---

*— End of Document —*
