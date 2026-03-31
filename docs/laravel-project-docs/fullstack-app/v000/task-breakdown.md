# Fullstack CRUD App — Task Breakdown

**Document Version:** 1.0  
**Last Updated:** March 31, 2026  
**Related Document:** [fullstack-crud-app.md](fullstack-crud-app.md) (Requirements & System Design)  
**Purpose:** Breaking down ทุก task ตั้งแต่เริ่มต้นจนจบ สำหรับการ implement Fullstack CRUD App  
**Estimated Tasks:** 78 tasks ใน 10 phases  
**Prerequisite:** PHP 8.2+, Composer, Node.js 18+, npm

---

## สารบัญ

| Phase | หัวข้อ | จำนวน Tasks | ระดับความยาก |
|-------|--------|-------------|-------------|
| 1 | Project Installation & Setup | 8 | ⭐ Easy |
| 2 | Database — Model, Migration, Relationships | 9 | ⭐ Easy |
| 3 | Routing & Navigation | 5 | ⭐ Easy |
| 4 | Index Page — Table & Layout | 10 | ⭐⭐ Medium |
| 5 | Create Page — Form & Validation | 14 | ⭐⭐⭐ Hard |
| 6 | Flash Messages & Toast Notification | 6 | ⭐⭐ Medium |
| 7 | Search & Pagination | 11 | ⭐⭐⭐ Hard |
| 8 | Edit Page — Pre-fill & Update | 10 | ⭐⭐⭐ Hard |
| 9 | Delete Functionality | 5 | ⭐⭐ Medium |
| 10 | Final Testing & Verification | รวม | ⭐⭐ Medium |

---

## Phase 1: Project Installation & Setup

> **เป้าหมาย:** ติดตั้ง Laravel 12 พร้อม React Starter Kit, ยืนยันว่า auth ทำงาน, git init

### Tasks

- [ ] **1.1** เปิด terminal ที่ project directory → รัน `laravel new crud-inertia`
- [ ] **1.2** เลือก starter kit → พิมพ์ `react` → Enter
- [ ] **1.3** เลือก authentication provider → `Laravel` (default) → Enter
- [ ] **1.4** เลือก testing framework → `PHPUnit` (พิมพ์ `1`) → Enter
- [ ] **1.5** เมื่อถาม "run npm install and npm run build?" → ตอบ `yes` → Enter
- [ ] **1.6** เปิดโปรเจกต์ใน VS Code → `code crud-inertia`
- [ ] **1.7** เปิด terminal ใน VS Code → รัน `composer run dev` → เปิด `localhost:8000` → ทดสอบ Register + Login ทำงานปกติ
- [ ] **1.8** Init git repository:
  ```bash
  git init
  git add .
  git commit -m "first commit"
  ```

### ✅ Checkpoint Phase 1
- Welcome page แสดงที่ `localhost:8000`
- Register user ใหม่ได้ → เข้า Dashboard
- Login/Logout ทำงานปกติ
- Settings page (Profile, Password, Appearance) เข้าถึงได้

---

## Phase 2: Database — Model, Migration, Relationships

> **เป้าหมาย:** สร้าง Post model + migration + resource controller, กำหนด schema, รัน migrate, ตั้ง relationships

### Tasks

- [ ] **2.1** เปิด terminal ใหม่ → รันคำสั่งสร้าง Model + Migration + Resource Controller:
  ```bash
  php artisan make:model Post -mcr
  ```
- [ ] **2.2** ตรวจสอบว่าสร้างไฟล์ 3 ไฟล์สำเร็จ:
  - `app/Models/Post.php`
  - `app/Http/Controllers/PostController.php`
  - `database/migrations/xxxx_xx_xx_create_posts_table.php`

- [ ] **2.3** เปิด migration file → กำหนด schema ใน method `up()`:
  ```php
  $table->id();
  $table->foreignId('user_id')->constrained()->cascadeOnDelete();
  $table->string('title');
  $table->string('slug')->unique();
  $table->text('content');
  $table->string('image')->nullable();
  $table->string('category');
  $table->boolean('status')->default(true);
  $table->timestamps();
  ```

- [ ] **2.4** รัน migration:
  ```bash
  php artisan migrate
  ```

- [ ] **2.5** ตรวจสอบ database — เปิด `database/database.sqlite` → ยืนยัน `posts` table มีทุก column

- [ ] **2.6** เปิด `app/Models/Post.php` → เพิ่ม `$guarded` property:
  ```php
  protected $guarded = [];
  ```

- [ ] **2.7** เพิ่ม `belongsTo` relationship ใน Post model:
  ```php
  public function user(): BelongsTo
  {
      return $this->belongsTo(User::class);
  }
  ```

- [ ] **2.8** เปิด `app/Models/User.php` → เพิ่ม `hasMany` relationship:
  ```php
  public function posts(): HasMany
  {
      return $this->hasMany(Post::class);
  }
  ```

- [ ] **2.9** Import classes ที่จำเป็น:
  - Post model: `use Illuminate\Database\Eloquent\Relations\BelongsTo;`
  - User model: `use Illuminate\Database\Eloquent\Relations\HasMany;`

### ✅ Checkpoint Phase 2
- `posts` table มีครบทุก column ใน SQLite
- Post model มี `$guarded = []` + `belongsTo(User::class)`
- User model มี `hasMany(Post::class)`

---

## Phase 3: Routing & Navigation

> **เป้าหมาย:** เพิ่ม resource route สำหรับ posts, เพิ่ม Posts link ใน sidebar

### Tasks

- [ ] **3.1** เปิด `routes/web.php` → เพิ่ม resource route ภายใน `auth` middleware group:
  ```php
  Route::resource('posts', PostController::class);
  ```

- [ ] **3.2** Import PostController ที่ด้านบน web.php:
  ```php
  use App\Http\Controllers\PostController;
  ```

- [ ] **3.3** เปิด `resources/js/components/app-sidebar.tsx` → หา `mainNavItems` array

- [ ] **3.4** เพิ่ม Posts item ใน `mainNavItems`:
  ```tsx
  {
      title: 'Posts',
      href: '/posts',
      icon: NotebookPen,
  }
  ```

- [ ] **3.5** Import `NotebookPen` icon ที่ด้านบนไฟล์:
  ```tsx
  import { NotebookPen } from 'lucide-react';
  ```

### ✅ Checkpoint Phase 3
- Sidebar แสดง link "Posts" พร้อม icon
- คลิก Posts → ยังไม่มีหน้า (จะทำใน Phase 4)
- `php artisan route:list` แสดง routes ครบ 7 เส้นของ posts

---

## Phase 4: Index Page — Table & Layout

> **เป้าหมาย:** สร้างหน้า index แสดงรายการ posts ใน table, แสดง image, status badge, action buttons

### Tasks

- [ ] **4.1** ติดตั้ง shadcn Table component:
  ```bash
  npx shadcn@latest add table
  ```

- [ ] **4.2** สร้างไฟล์ `resources/js/pages/posts/index.tsx` — copy โครงจาก `dashboard.tsx` แล้วแก้ไข:
  - Breadcrumb title → "Posts", href → "/posts"
  - Page title → "Posts"

- [ ] **4.3** เปิด `PostController.php` → เพิ่ม code ใน `index()`:
  ```php
  public function index()
  {
      $posts = auth()->user()->posts()->latest()->get();
      return Inertia::render('posts/index', [
          'posts' => $posts,
      ]);
  }
  ```
  (จะเปลี่ยนเป็น paginate ใน Phase 7)

- [ ] **4.4** Import Inertia ที่ด้านบน Controller:
  ```php
  use Inertia\Inertia;
  ```

- [ ] **4.5** ใน `index.tsx` → สร้าง interface `PostType`:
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

- [ ] **4.6** รับ `posts` prop → destructure จาก component props:
  ```tsx
  export default function Index({ posts }: { posts: PostType[] }) {
  ```

- [ ] **4.7** ออกแบบ layout ส่วนบน (search + create button):
  - div flex justify-between items-center mb-5
  - Search input (OriginUI style) — พร้อม Search icon จาก lucide-react
  - Create Post button พร้อม `<Link href="/posts/create" prefetch>`

- [ ] **4.8** ออกแบบ table ภายใน `<Card>` + `<CardContent>`:
  - Table Header: #, Image, Title, Content, Category, Status, Actions
  - Table Body: `posts.map()` → แสดงข้อมูลแต่ละ post
  - Image: `<img src={'/storage/' + post.image} width={14} className="rounded" />`
  - Content: `post.content.substring(0, 50)`
  - Status: `<Badge>` สี green (active) / red (inactive)
  - Actions: Edit button + Delete button (placeholder)

- [ ] **4.9** รัน storage link เพื่อให้ image แสดงผล:
  ```bash
  php artisan storage:link
  ```

- [ ] **4.10** ทดสอบ — เปิดหน้า `/posts` → ถ้ายังไม่มี data ให้สร้างผ่าน Phase 5 ก่อน แล้วกลับมา verify

### ✅ Checkpoint Phase 4
- หน้า `/posts` แสดงตาราง posts (ว่างเปล่าถ้ายังไม่มี data)
- มี search input + Create Post button ด้านบน
- ถ้ามี data → image, title, content, category, status badge แสดงถูกต้อง

---

## Phase 5: Create Page — Form & Validation

> **เป้าหมาย:** สร้างฟอร์มสร้าง post พร้อม validation, image upload + preview, submit to store

### Tasks

- [ ] **5.1** ติดตั้ง shadcn components ที่จำเป็น:
  ```bash
  npx shadcn@latest add select
  npx shadcn@latest add textarea
  ```

- [ ] **5.2** สร้างไฟล์ `resources/js/pages/posts/create.tsx` — copy โครงจาก index.tsx แล้วแก้ไข:
  - Breadcrumb: Posts > Create Post
  - Page title → "Create Post"
  - เพิ่ม "Go Back" button → `<Link href="/posts">`

- [ ] **5.3** เปิด `PostController.php` → เพิ่ม code ใน `create()`:
  ```php
  public function create()
  {
      return Inertia::render('posts/create');
  }
  ```

- [ ] **5.4** กำหนด form state ด้วย `useForm` hook:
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

- [ ] **5.5** สร้าง form layout ภายใน `<Card>` + `<CardContent>`:
  - grid grid-cols-2 gap-6
  - Title: `<Input type="text">` (col-span-2)
  - Category: `<Select>` พร้อม options Marvel, DC (md:col-span-1)
  - Status: `<Select>` พร้อม options Active, Inactive (md:col-span-1)
  - Content: `<Textarea rows={6}>` (ด้านล่าง grid)
  - Image: `<Input type="file">` (ด้านล่าง textarea)

- [ ] **5.6** ผูก `value` + `onChange` / `onValueChange` ทุก field:
  - Title: `value={data.title}` + `onChange={e => setData('title', e.target.value)}`
  - Category: `value={data.category}` + `onValueChange={e => setData('category', e)}`
  - Status: `value={data.status}` + `onValueChange={e => setData('status', e)}`
  - Content: `value={data.content}` + `onChange={e => setData('content', e.target.value)}`
  - Image: `onChange={e => { const file = e.target.files?.[0]; if (file) setData('image', file); }}`

- [ ] **5.7** เพิ่ม image preview:
  ```tsx
  {data.image && (
      <img
          src={URL.createObjectURL(data.image)}
          alt="preview"
          className="w-48 rounded-lg"
      />
  )}
  ```

- [ ] **5.8** เพิ่ม `<InputError message={errors.title} />` ใต้ทุก field + `aria-invalid={!!errors.title}` บน input

- [ ] **5.9** สร้าง submit handler:
  ```tsx
  function handleFormSubmit(e: React.FormEvent) {
      e.preventDefault();
      post(route('posts.store'));
  }
  ```

- [ ] **5.10** ผูก `onSubmit={handleFormSubmit}` กับ `<form>`

- [ ] **5.11** สร้าง submit button พร้อม loading state:
  ```tsx
  <Button type="submit" size="lg" disabled={processing}>
      {processing && <Loader2 className="animate-spin" />}
      <span>Create Post</span>
  </Button>
  ```

- [ ] **5.12** เปิด `PostController.php` → เพิ่ม code ใน `store()`:
  - Validate: title, content, status, category (required), image (required, image, max:2048)
  - Store image: `$request->file('image')->store('posts', 'public')`
  - Create post: `Post::create([...])` พร้อม `Str::slug($title)`
  - Redirect: `return to_route('posts.index')->with('message', 'Post created successfully.');`

- [ ] **5.13** Import classes ที่จำเป็นใน Controller:
  ```php
  use App\Models\Post;
  use Illuminate\Support\Str;
  ```

- [ ] **5.14** ทดสอบ — กรอกฟอร์มครบ + เลือกรูป → submit → redirect ไป index พร้อมข้อมูลใหม่

### ✅ Checkpoint Phase 5
- หน้า `/posts/create` แสดงฟอร์มครบทุก field
- Image preview แสดงเมื่อเลือกไฟล์
- Submit ฟอร์มเปล่า → validation error messages + red borders ทุก field
- Submit ฟอร์มครบ → redirect ไป index + post ใหม่อยู่ใน database
- ตรวจ `storage/app/public/posts/` → มีไฟล์ image

---

## Phase 6: Flash Messages & Toast Notification

> **เป้าหมาย:** แสดง toast notification (Sonner) เมื่อ create/update/delete สำเร็จ

### Tasks

- [ ] **6.1** ติดตั้ง Sonner component:
  ```bash
  npx shadcn@latest add sonner
  ```

- [ ] **6.2** เปิด `app/Http/Middleware/HandleInertiaRequests.php` → เพิ่ม flash sharing ใน `share()`:
  ```php
  'flash' => [
      'message' => fn () => $request->session()->get('message'),
  ],
  ```

- [ ] **6.3** เปิด `resources/js/layouts/app-layout.tsx` → เพิ่ม Toaster component:
  ```tsx
  import { Toaster } from '@/components/ui/sonner';
  // ภายใน JSX:
  <Toaster position="top-right" richColors />
  ```

- [ ] **6.4** เปิด `index.tsx` → เพิ่ม flash message consumer:
  ```tsx
  const { flash } = usePage<{ flash: { message: string } }>().props;

  useEffect(() => {
      if (flash?.message) {
          toast.success(flash.message);
      }
  }, [flash]);
  ```

- [ ] **6.5** Import ที่จำเป็น:
  ```tsx
  import { toast } from 'sonner';
  import { usePage } from '@inertiajs/react';
  import { useEffect } from 'react';
  ```

- [ ] **6.6** ทดสอบ — สร้าง post ใหม่ → redirect กลับ index → toast "Post created successfully." แสดงที่ top-right

### ✅ Checkpoint Phase 6
- Toast notification แสดงที่มุมขวาบนเมื่อ create post สำเร็จ
- Toast มี rich colors (สีเขียว success)

---

## Phase 7: Search & Pagination

> **เป้าหมาย:** เพิ่ม server-side search (debounced) + pagination ที่หน้า index

### Tasks

- [ ] **7.1** ติดตั้ง lodash.debounce:
  ```bash
  npm i lodash.debounce
  npm i -D @types/lodash
  ```

- [ ] **7.2** เพิ่ม TypeScript interfaces สำหรับ pagination ใน `index.tsx`:
  ```tsx
  interface LinksType {
      url: string | null;
      label: string;
      active: boolean;
  }

  interface PostsType {
      data: PostType[];
      links: LinksType[];
      from: number;
      to: number;
      total: number;
  }
  ```

- [ ] **7.3** เปลี่ยน props type จาก `PostType[]` เป็น `PostsType`:
  ```tsx
  export default function Index({ posts }: { posts: PostsType }) {
  ```

- [ ] **7.4** เปลี่ยน `posts.map()` เป็น `posts.data.map()` ใน table body (เพราะ paginated response wrap data ใน `.data`)

- [ ] **7.5** อัปเดต `PostController@index()` → เปลี่ยน `.get()` เป็น `.paginate(5)` + เพิ่ม search filter:
  ```php
  $query = auth()->user()->posts()->latest();

  if ($request->has('search') && $request->search !== null) {
      $query->where(function ($q) use ($request) {
          $q->where('title', 'like', '%' . $request->search . '%')
            ->orWhere('content', 'like', '%' . $request->search . '%');
      });
  }

  $posts = $query->paginate(5);
  ```

- [ ] **7.6** เปลี่ยน method signature เป็น `index(Request $request)` + import `Request`

- [ ] **7.7** สร้าง debounced search handler ใน `index.tsx`:
  ```tsx
  import debounce from 'lodash.debounce';
  import { router } from '@inertiajs/react';
  import { useRef } from 'react';

  const handleSearch = useRef(
      debounce((query: string) => {
          router.get('/posts', { search: query }, {
              preserveState: true,
              replace: true,
          });
      }, 500)
  ).current;
  ```

- [ ] **7.8** ผูก search input กับ handler:
  ```tsx
  <Input
      type="search"
      placeholder="Search..."
      onChange={(e) => handleSearch(e.target.value)}
  />
  ```

- [ ] **7.9** สร้าง pagination component → `resources/js/components/inertia-pagination.tsx`:
  - รับ props: `posts: PostsType`
  - แสดง "Showing {from} to {to} of {total}"
  - Loop `posts.links` → แสดง Previous / page numbers / Next
  - Disabled state: ถ้า `link.url === null` → button disabled + opacity-50
  - Active state: ถ้า `link.active === true` → variant "default", ไม่ active → variant "outline"
  - ใช้ `<Link>` จาก Inertia สำหรับ clickable buttons
  - ใช้ `dangerouslySetInnerHTML={{ __html: link.label }}` สำหรับแสดง label

- [ ] **7.10** Import + ใช้ `<InertiaPagination posts={posts} />` ใน index.tsx ด้านล่าง Card

- [ ] **7.11** ทดสอบ:
  - สร้าง posts ให้มีมากกว่า 5 → pagination แสดง
  - คลิก Next → ไปหน้า 2
  - พิมพ์ search → ผลลัพธ์ filter ถูกต้อง
  - Previous disabled ที่หน้าแรก, Next disabled ที่หน้าสุดท้าย

### ✅ Checkpoint Phase 7
- Pagination แสดงด้านล่าง table (Previous / 1 / 2 / Next)
- Navigate ระหว่างหน้าทำงาน + disabled states ถูกต้อง
- "Showing X to Y of Z" แสดงถูกต้อง
- Search filter ทำงาน debounced 500ms
- Search สามารถค้นจาก title และ content

---

## Phase 8: Edit Page — Pre-fill & Update

> **เป้าหมาย:** สร้างหน้า edit พร้อม pre-fill ข้อมูลเดิม, อัปเดต post, replace image

### Tasks

- [ ] **8.1** สร้างไฟล์ `resources/js/pages/posts/edit.tsx` — copy จาก `create.tsx` แล้วแก้ไข

- [ ] **8.2** เปิด `PostController.php` → เพิ่ม code ใน `edit()`:
  ```php
  public function edit(Post $post)
  {
      return Inertia::render('posts/edit', [
          'postData' => $post,
      ]);
  }
  ```

- [ ] **8.3** รับ `postData` prop ใน edit.tsx:
  ```tsx
  interface PostDataType {
      id: number;
      title: string;
      content: string;
      category: string;
      status: string;
      image: string;
  }

  export default function Edit({ postData }: { postData: PostDataType }) {
  ```

- [ ] **8.4** Pre-fill `useForm` ด้วยข้อมูลเดิม:
  ```tsx
  const { data, setData, processing } = useForm({
      title: postData.title,
      category: postData.category,
      status: postData.status,
      content: postData.content,
      image: null as File | null,
  });
  ```

- [ ] **8.5** ดึง errors จาก `usePage()` แทน `useForm`:
  ```tsx
  const { errors } = usePage().props;
  ```

- [ ] **8.6** แก้ Category/Status select ให้ pre-fill ถูกต้อง:
  - Category: `value={data.category}`
  - Status: `value={String(data.status) === '1' ? 'active' : 'inactive'}`

- [ ] **8.7** แสดง existing image preview:
  ```tsx
  {postData.image && !data.image && (
      <img src={`/storage/${postData.image}`} alt="current" className="w-48 rounded-lg" />
  )}
  {data.image && (
      <img src={URL.createObjectURL(data.image)} alt="new preview" className="w-48 rounded-lg" />
  )}
  ```

- [ ] **8.8** แก้ submit handler ใช้ method spoofing:
  ```tsx
  function handleFormSubmit(e: React.FormEvent) {
      e.preventDefault();
      router.post(`/posts/${postData.id}`, {
          _method: 'put',
          ...data,
      });
  }
  ```

- [ ] **8.9** เปิด `PostController.php` → เพิ่ม code ใน `update()`:
  - Validate (เหมือน store แต่ image nullable)
  - ถ้ามี image ใหม่ → store ใหม่ + `Storage::disk('public')->delete($post->image)` ลบเก่า
  - `$post->update([...])` + redirect with flash "Post updated successfully."
  - Import `Storage`: `use Illuminate\Support\Facades\Storage;`

- [ ] **8.10** ทดสอบ:
  - คลิก Edit บน post → ฟอร์ม pre-fill ถูกต้องทุก field + แสดงรูปเดิม
  - แก้ title + status → Update → กลับ index + ข้อมูลเปลี่ยน + toast
  - เลือกรูปใหม่ → Update → รูปเปลี่ยน + รูปเก่าถูกลบจาก storage

### ✅ Checkpoint Phase 8
- หน้า Edit pre-fill ทุก field ถูกต้อง (title, category, status, content, image)
- Update โดยไม่เปลี่ยนรูป → ทำงานปกติ
- Update + เปลี่ยนรูป → รูปใหม่แสดง, รูปเก่าถูกลบจาก disk
- Toast "Post updated successfully." แสดง

---

## Phase 9: Delete Functionality

> **เป้าหมาย:** ลบ post พร้อม confirm dialog, ลบ image จาก storage, แสดง toast

### Tasks

- [ ] **9.1** เปิด `index.tsx` → เพิ่ม delete handler:
  ```tsx
  function deletePost(id: number) {
      if (confirm('Are you sure you want to delete this post?')) {
          router.delete(`/posts/${id}`);
          toast.success('Post deleted successfully.');
      }
  }
  ```

- [ ] **9.2** ผูก `onClick` กับ delete button:
  ```tsx
  <Button
      variant="destructive"
      size="sm"
      onClick={() => deletePost(post.id)}
  >
      Delete
  </Button>
  ```

- [ ] **9.3** เปิด `PostController.php` → เพิ่ม code ใน `destroy()`:
  ```php
  public function destroy(Post $post)
  {
      if ($post->image) {
          Storage::disk('public')->delete($post->image);
      }
      $post->delete();
  }
  ```

- [ ] **9.4** Import `Storage` facade (ถ้ายังไม่ได้ import จาก Phase 8):
  ```php
  use Illuminate\Support\Facades\Storage;
  ```

- [ ] **9.5** ทดสอบ:
  - คลิก Delete → confirm dialog แสดง
  - คลิก Cancel → post ไม่ถูกลบ
  - คลิก OK → post หายจากตาราง + toast + image ถูกลบจาก storage

### ✅ Checkpoint Phase 9
- Confirm dialog แสดง "Are you sure...?"
- Cancel → ไม่มีอะไรเปลี่ยน
- OK → post ลบสำเร็จ + image ลบจาก disk + toast แสดง

---

## Phase 10: Final Testing & Verification

> **เป้าหมาย:** ทดสอบ end-to-end ทุก feature ให้แน่ใจว่าทำงานถูกต้อง

### 10.1 CRUD Operations

| # | Test Case | Expected Result | ✅ |
|---|-----------|----------------|-----|
| 1 | สร้าง post ใหม่ (กรอกครบทุก field + เลือกรูป) | Redirect → index + toast + data ใน table | |
| 2 | สร้าง post โดยไม่กรอก field ใดเลย | Validation errors + red borders ทุก field | |
| 3 | สร้าง post กรอกบาง field (เช่น title เท่านั้น) | field ที่ไม่กรอกแสดง error, field ที่กรอกไม่แสดง | |
| 4 | แก้ไข post — เปลี่ยน title + status | ข้อมูลอัปเดต + toast | |
| 5 | แก้ไข post — เปลี่ยน image | รูปใหม่แสดง + รูปเก่าลบจาก disk | |
| 6 | แก้ไข post — ไม่เปลี่ยน image | รูปเดิมยังอยู่ | |
| 7 | ลบ post → คลิก Cancel | ไม่มีอะไรเปลี่ยน | |
| 8 | ลบ post → คลิก OK | post ลบ + image ลบ + toast | |

### 10.2 Search

| # | Test Case | Expected Result | ✅ |
|---|-----------|----------------|-----|
| 1 | พิมพ์ชื่อ post ที่มีอยู่ (เช่น "Iron Man") | แสดงเฉพาะ post ที่ match | |
| 2 | พิมพ์คำที่อยู่ใน content | แสดง post ที่ content match | |
| 3 | พิมพ์คำที่ไม่มีใน database | table ว่าง | |
| 4 | ลบคำค้นทั้งหมด | แสดง posts ทั้งหมดคืน | |
| 5 | พิมพ์เร็วๆ (ทดสอบ debounce) | ไม่เกิด request ซ้ำหลายครั้ง | |

### 10.3 Pagination

| # | Test Case | Expected Result | ✅ |
|---|-----------|----------------|-----|
| 1 | มี posts > 5 → คลิก Next | ไปหน้า 2 + แสดง posts ที่เหลือ | |
| 2 | อยู่หน้า 2 → คลิก Previous | กลับหน้า 1 | |
| 3 | อยู่หน้าแรก | Previous button disabled | |
| 4 | อยู่หน้าสุดท้าย | Next button disabled | |
| 5 | "Showing X to Y of Z" | ตัวเลขถูกต้องทุกหน้า | |

### 10.4 Authentication

| # | Test Case | Expected Result | ✅ |
|---|-----------|----------------|-----|
| 1 | เข้า `/posts` โดยไม่ login | Redirect ไป login page | |
| 2 | เข้า `/posts/create` โดยไม่ login | Redirect ไป login page | |
| 3 | Login → เข้า `/posts` | แสดงเฉพาะ posts ของ user ที่ login | |

### 10.5 Image

| # | Test Case | Expected Result | ✅ |
|---|-----------|----------------|-----|
| 1 | Upload image > 2MB | Validation error "max 2048" | |
| 2 | Upload non-image file | Validation error "image" | |
| 3 | Image preview ตอนเลือกไฟล์ (create) | แสดง preview ถูกต้อง | |
| 4 | Existing image preview (edit) | แสดงรูปเดิมจาก storage | |
| 5 | New image preview (edit) | แสดง preview ใหม่แทนรูปเดิม | |

---

## Quick Reference — คำสั่งทั้งหมดที่ต้องรัน (ตามลำดับ)

```bash
# Phase 1: Installation
laravel new crud-inertia          # เลือก: react → Laravel → PHPUnit
code crud-inertia                 # เปิด VS Code
composer run dev                  # Start dev server

# Phase 2: Database
php artisan make:model Post -mcr  # สร้าง Model + Migration + Controller
php artisan migrate               # รัน migration

# Phase 4: Storage
php artisan storage:link          # Symlink สำหรับ public images

# Phase 6: shadcn components
npx shadcn@latest add table
npx shadcn@latest add select
npx shadcn@latest add textarea
npx shadcn@latest add sonner

# Phase 7: Search
npm i lodash.debounce
npm i -D @types/lodash
```

---

## สรุปไฟล์ที่ต้องสร้าง/แก้ไข

### ไฟล์ที่สร้างใหม่ (5 ไฟล์)

| # | ไฟล์ | สร้างใน Phase |
|---|------|--------------|
| 1 | `database/migrations/xxxx_create_posts_table.php` | Phase 2 (auto-generated) |
| 2 | `resources/js/pages/posts/index.tsx` | Phase 4 |
| 3 | `resources/js/pages/posts/create.tsx` | Phase 5 |
| 4 | `resources/js/pages/posts/edit.tsx` | Phase 8 |
| 5 | `resources/js/components/inertia-pagination.tsx` | Phase 7 |

### ไฟล์ที่แก้ไข (6 ไฟล์)

| # | ไฟล์ | แก้ไขใน Phase | สิ่งที่แก้ |
|---|------|--------------|-----------|
| 1 | `app/Models/Post.php` | Phase 2 | `$guarded`, `belongsTo` |
| 2 | `app/Models/User.php` | Phase 2 | `hasMany` |
| 3 | `app/Http/Controllers/PostController.php` | Phase 3-9 | ทุก CRUD method |
| 4 | `routes/web.php` | Phase 3 | `Route::resource` |
| 5 | `resources/js/components/app-sidebar.tsx` | Phase 3 | Posts link |
| 6 | `resources/js/layouts/app-layout.tsx` | Phase 6 | Sonner Toaster |
| 7 | `app/Http/Middleware/HandleInertiaRequests.php` | Phase 6 | Flash sharing |

---

*— End of Document —*
