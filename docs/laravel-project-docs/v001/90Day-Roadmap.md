# 90-Day Mastery Roadmap: Secure File Workspace API

**Target:** Senior Backend Developer Position (Thailand)  
**Timeline:** March 17, 2026 - June 15, 2026  
**Outcome:** Production-Grade Portfolio Project with AI Context Pack  
**Based On:** PRP Analysis v2.0 (March 20, 2026) — 10 Sections, 17 API Endpoints, 5 Database Tables  
**Tech Stack:** PHP 8+ / Laravel 11+ / React 18+ / TypeScript 5+ / Inertia.js / Tailwind CSS / MySQL / Redis

---

## Phase Overview

```
Phase 1 (Days 1-30):  Foundation & Planning         [SETUP]   — Auth + User + DB + Frontend Scaffold
Phase 2 (Days 31-60): Core Development              [BUILD]   — Files + Sharing + Upload Sessions + Reports + Frontend
Phase 3 (Days 61-90): Production & Optimization     [POLISH]  — Testing + Security + Docker + Documentation
```

### Modules (6 ตาม PRP v2.0)

| # | Module | Endpoints | Phase |
|---|--------|-----------|-------|
| 1 | Authentication | POST `/api/register`, POST `/api/login` | Phase 1 |
| 2 | File Management | POST/GET/DELETE `/api/files`, POST restore | Phase 2 |
| 3 | File Sharing | POST share, GET shared-with-me, DELETE file-shares | Phase 2 |
| 4 | Upload Sessions | POST/PUT/DELETE `/api/upload-sessions` | Phase 2 |
| 5 | Reports | POST/GET/GET download `/api/reports` | Phase 2 |
| 6 | User Profile | GET `/api/user/profile` | Phase 1 |

---

## PHASE 1: Foundation & Planning (Days 1-30)

### Week 1: Analysis & Architecture Design

**Goal:** ทำความเข้าใจระบบอย่างลึกซึ้ง + Design ที่ชัดเจน

#### Day 1-2: System Understanding
- [ ] อ่าน PRP Analysis v2.0 อย่างละเอียด (ทั้ง 10 Sections)
- [ ] วาด Architecture diagram ด้วย Miro / Draw.io (รวม 4-Tier: Client → API → Queue → Storage)
- [ ] List all user stories (6 modules: Authentication, File Management, Sharing, Upload Sessions, Reporting, Profile)
- [ ] Create API endpoint checklist (17 endpoints ตาม PRP Section 3.0)
- [ ] ทำความเข้าใจ ER Diagram (PRP Section 2.1) + Composite Indexes (PRP Section 2.3)
- [ ] Review Error Handling format (PRP Section 5) + Business Error Codes (30+ codes)

**Deliverable:**
```
Architecture-Diagram.pdf (รวม 4-Tier + Queue Flow)
UserStories.md (6 modules)
APIEndpoints.checklist (17 endpoints + HTTP status codes)
ER-Diagram.pdf
```

#### Day 3-4: Database Design
- [ ] ออกแบบ ER diagram แบบละเอียด (5 tables: users, files, file_shares, upload_sessions, reports)
- [ ] เขียน migration files ทั้งหมด (ตาม PRP Section 2.4 — 5 migration files)
- [ ] กำหนด Composite Indexes ตาม Query Pattern (PRP Section 2.3 — 6 composite indexes)
- [ ] กำหนด CHECK constraints (quota_bytes > 0, used_bytes >= 0)
- [ ] สร้าง factories (UserFactory, FileFactory, ReportFactory) ตาม PRP Section 2.5
- [ ] สร้าง seeder สำหรับ test data (UserSeeder, DatabaseSeeder)
- [ ] ทดสอบ Common Query Patterns (PRP Section 2.6 — 5 queries)

**Deliverable:**
```
database/migrations/ (5 files)
database/factories/ (UserFactory, FileFactory, ReportFactory)
database/seeders/ (UserSeeder, DatabaseSeeder)
DatabaseSchema.sql
CompositeIndexStrategy.md
```

#### Day 5-7: Project Scaffolding & Setup
- [ ] `laravel new secure-file-workspace`
- [ ] Setup env files (.env.example, .env.testing)
- [ ] Configure database connections (MySQL)
- [ ] Setup JWT authentication package (`tymon/jwt-auth`)
- [ ] Create project folder structure (Service + Repository pattern)
- [ ] Install React 18 + TypeScript + Inertia.js + Tailwind CSS + Vite (ตาม PRP Section 9.1)
- [ ] Setup frontend directory structure (ตาม PRP Section 9.2: Components/, Hooks/, Layouts/, Pages/, types/)
- [ ] Install Vitest สำหรับ frontend testing
- [ ] Initialize Git + first commit

**Deliverable:**
```
GitHub repo ที่ ready
composer.json with dependencies
package.json with React + TypeScript + Inertia + Tailwind + Vitest
.env.example configured
tsconfig.json
vite.config.js
Basic folder structure (Backend + Frontend)
```

### Week 2: Authentication Foundation

**Goal:** Build JWT authentication system ที่scalable (ตาม PRP Section 3.1 + Section 4.3)

#### Day 8-10: JWT Service Implementation
- [ ] Create `JwtAuthService` interface (app/Contracts/AuthServiceInterface.php)
- [ ] Implement concrete `LaravelJwtAuthService` (app/Services/JwtAuthService.php)
- [ ] Setup JWT configuration (JWT_EXPIRES_IN=3600, JWT_REFRESH_EXPIRES=604800, HS256)
- [ ] Create User model with authentication traits + quota fields
- [ ] Implement password hashing & validation (min:12, uppercase, lowercase, number, special)
- [ ] Create AuthMiddleware (ตาม PRP Section 8.4 — handle TokenExpired/Invalid/Missing)

**Code Structure:**
```
app/Contracts/AuthServiceInterface.php
app/Services/JwtAuthService.php
app/Models/User.php
config/jwt.php
```

#### Day 11-12: Authentication Controllers
- [ ] `POST /api/register` — RegisterController with validation (ตาม PRP Section 3.1)
- [ ] `POST /api/login` — LoginController with JWT token generation
- [ ] Error responses ตาม Standard Error Format (PRP Section 5.1)
- [ ] Setup rate limiting: login 60/min, api-general 100/min (ตาม PRP Section 4.4)

**Validation Rules (ตาม PRP Section 3.1):**
```php
register: email(required|email|max:255|unique:users), 
          username(required|string|min:3|max:100|unique:users|regex:/^[a-zA-Z0-9_]+$/), 
          password(required|min:12|regex:/[A-Z]/|regex:/[a-z]/|regex:/[0-9]/|regex:/[@#$%^&*!]/)
login: email(required|email), password(required|string)
```

#### Day 13-14: Authentication Middleware & Tests
- [ ] `JwtAuthMiddleware` for request validation (ตาม PRP Section 8.4)
- [ ] Route middleware registration (ตาม PRP Section 8.5 — routes/api.php)
- [ ] AuthControllerTest with 6+ test cases (ตาม PRP Section 6.2)
- [ ] Test registration validation (422 errors)
- [ ] Test login token generation (200 + JWT response)
- [ ] Test token expiration (401 AUTH_TOKEN_EXPIRED)
- [ ] Test rate limiting (429 RATE_LIMIT_EXCEEDED)

**Test Coverage (ตาม PRP Section 6.2):**
```
✅ test_user_can_register_with_valid_data (201)
✅ test_register_fails_with_duplicate_email (422)
✅ test_register_fails_with_weak_password (422)
✅ test_user_can_login_with_valid_credentials (200)
✅ test_login_fails_with_invalid_credentials (401)
✅ test_login_rate_limited_after_60_attempts (429)
```

### Week 3: User Management & Foundation Services

**Goal:** Core user operations + base Service/Repository pattern + Standard Error Handling

#### Day 15-16: User Service & Repository
- [ ] Create `UserRepository` interface + implementation
- [ ] Create `UserService` with business logic
- [ ] Implement quota tracking logic (quota_bytes, used_bytes, remaining_bytes)
- [ ] Create User model relationships (hasMany: files, uploadSessions, reports, fileShares)
- [ ] Create TypeScript User interface (ตาม PRP Section 9.6 — resources/js/types/models.ts)

**UserService Methods:**
```php
getProfile(User $user)          // คำนวณ remaining_bytes, usage_percentage, file_count, shared_file_count
updateProfile(User $user, array $data)
deleteAccount(User $user)
getStorageUsage(User $user)     // quota_bytes, used_bytes, remaining_bytes, usage_percentage
checkQuotaAvailable(User $user, int $bytes)  // throw QuotaExceededException
```

#### Day 17-18: User Endpoints & Validation
- [ ] `GET /api/user/profile` — Get current user profile (ตาม PRP Section 3.6)
- [ ] Response รวม computed fields: remaining_bytes, usage_percentage, file_count, shared_file_count
- [ ] Request/Response formatting ตาม Standard Format (PRP Section 5.1)
- [ ] Validation rules implementation

**Response Format (ตาม PRP Section 3.6):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "username": "john_doe",
    "quota_bytes": 1073741824,
    "used_bytes": 524288000,
    "remaining_bytes": 549453824,
    "usage_percentage": 48.83,
    "file_count": 25,
    "shared_file_count": 8,
    "created_at": "2026-03-01T00:00:00Z"
  }
}
```

#### Day 19-21: Testing & Error Handling
- [ ] UserControllerTest (6+ test cases)
- [ ] Setup Standard Error Response Format (ตาม PRP Section 5.1 — success, message, error_code, http_status, errors)
- [ ] Global Exception Handler (รองรับ Business Error Codes 30+ ตัว ตาม PRP Section 5.3)
- [ ] Create custom exceptions: QuotaExceededException, ShareAlreadyExistsException, ShareUnauthorizedException
- [ ] Test error cases (401, 403, 404, 422, 500)
- [ ] Setup Guest + Authenticated layouts (React) (ตาม PRP Section 9.2)

**Test Cases:**
```
✅ Get user profile authenticated (200)
✅ Get user profile unauthenticated (401 AUTH_UNAUTHENTICATED)
✅ Get user profile with expired token (401 AUTH_TOKEN_EXPIRED)
✅ Profile includes correct quota calculations
✅ Profile includes correct file_count and shared_file_count
✅ Standard error format on all error responses
```

**Deliverable (Week 1-3):**
```
authentication/ module complete (2 endpoints: register, login)
user profile/ module complete (1 endpoint: GET /api/user/profile)
Standard Error Response format + 30+ error codes defined
Frontend scaffold (React + TypeScript + Inertia.js + Tailwind)
TypeScript types (models.ts) aligned with DB schema
Tests: 20+ test cases (Backend)
Git commits: Clear & atomic
```

---

## PHASE 2: Core Development (Days 31-60)

### Week 4: File Management Infrastructure

**Goal:** Upload, storage, retrieval system

#### Day 22-24: File Service & Storage Configuration
- [ ] Setup Laravel Storage configuration (local dev, S3/MinIO prod ตาม PRP Section 4.2)
- [ ] Create `FileService` with file operations (ตาม PRP Section 8.1)
- [ ] Create `FileRepository`
- [ ] Implement file validation (mime type whitelist + size + extension cross-validation ตาม PRP Section 4.2)
- [ ] Setup file storage path strategy (UUID-based: `files/{uuid}.{ext}`)
- [ ] Implement quota check + atomic increment (ตาม PRP Section 2.6 Query 2)
- [ ] Create FilePolicy for authorization (owner-only access)
- [ ] Create TypeScript File interface (resources/js/types/models.ts)

**FileService Methods (ตาม PRP Section 8.1):**
```php
uploadFile(UploadedFile $file, User $user): File    // quota check + UUID path + store + DB record
getFile(File $file, User $user): UploadedFile
deleteFile(File $file, User $user): void             // soft delete + quota decrement
restoreFile(int $fileId, User $user): File           // restore + quota increment
listUserFiles(User $user, array $filters): LengthAwarePaginator  // paginated + sortable
```

#### Day 25-26: File Upload Endpoints
- [ ] `POST /api/files` — Upload file with validation (ตาม PRP Section 3.2 — multipart/form-data)
- [ ] `GET /api/files` — List files with pagination + sort + search (ตาม PRP Section 3.2)
- [ ] `GET /api/files/{id}` — View file detail + shares info (ตาม PRP Section 3.2)
- [ ] `DELETE /api/files/{id}` — Soft delete (204 No Content)
- [ ] `POST /api/files/{id}/restore` — Restore soft-deleted file
- [ ] Rate limit: file-upload 30/min (ตาม PRP Section 4.4)

**Upload Validation (ตาม PRP Section 4.2):**
```
- Max file size: 50MB (configurable via .env FILE_MAX_SIZE)
- Allowed types: pdf, doc, docx, txt, xls, xlsx, jpg, jpeg, png
- MIME type cross-validation (extension must match MIME)
- User quota check (413 FILE_QUOTA_EXCEEDED)
- Path traversal prevention (UUID-based naming)
- Double extension rejection (file.pdf.exe → REJECTED)
```

**Query Parameters for GET /api/files (ตาม PRP Section 3.2):**
```
per_page:        integer (default: 20, max: 100)
page:            integer (default: 1)
sort_by:         string  (created_at|filename|size, default: created_at)
sort_order:      string  (asc|desc, default: desc)
include_deleted: boolean (default: false)
search:          string  (optional — filename search)
```

#### Day 27-28: File Testing & Soft Deletes
- [ ] FileControllerTest (10+ test cases ตาม PRP Section 6.2)
- [ ] Test upload validation
- [ ] Test quota enforcement (413 FILE_QUOTA_EXCEEDED)
- [ ] Test soft delete & restore
- [ ] Test pagination, sorting, filtering, search
- [ ] Verify SoftDeletes trait behavior
- [ ] Test authorization (403 FILE_ACCESS_DENIED)

**Test Cases (ตาม PRP Section 6.2):**
```
✅ test_user_can_upload_valid_file (201)
✅ test_upload_fails_when_quota_exceeded (413 FILE_QUOTA_EXCEEDED)
✅ test_upload_rejects_invalid_file_type (422 FILE_INVALID_TYPE)
✅ test_upload_rejects_file_over_50mb (413)
✅ test_user_can_list_own_files_paginated (200 + meta)
✅ test_user_can_soft_delete_own_file (204)
✅ test_user_cannot_delete_others_file (403 FILE_ACCESS_DENIED)
✅ test_user_can_restore_soft_deleted_file (200)
✅ test_restore_permanently_deleted_file (410 FILE_PERMANENTLY_DELETED)
✅ test_access_deleted_file (404 FILE_NOT_FOUND)
```

### Week 5: File Sharing System

**Goal:** Share files with other users with permission control

#### Day 29-31: File Sharing Service
- [ ] Create `ShareService` (ตาม PRP Section 8.2)
- [ ] Create `SharePolicy` (owner-only share + both can revoke)
- [ ] Implement permission levels (view, download, edit) (ตาม PRP Section 3.3)
- [ ] Add shared files query ใช้ Composite Index idx_shared_user_file (ตาม PRP Section 2.6 Query 3)
- [ ] Create TypeScript FileShare interface (resources/js/types/models.ts)

**ShareService Methods (ตาม PRP Section 8.2):**
```php
shareFile(File $file, User $owner, int $recipientId, string $permission): FileShare
revokeShare(FileShare $share, User $user): void    // owner หรือ recipient ลบได้
 getSharedWithMe(User $user, ?string $permission, int $perPage): LengthAwarePaginator
```

#### Day 32-34: File Sharing Endpoints
- [ ] `POST /api/files/{id}/share` — Share file with user (ตาม PRP Section 3.3)
- [ ] `GET /api/files/shared-with-me` — List received shares (paginated + filter by permission)
- [ ] `DELETE /api/file-shares/{id}` — Revoke share (ทั้ง owner และ recipient ลบได้)

**Authorization Logic (ตาม PRP Section 3.3):**
```
POST share:    เฉพาะ file owner เท่านั้น (403 SHARE_UNAUTHORIZED)
DELETE share:  file owner หรือ shared_with_user ลบได้ (403 SHARE_UNAUTHORIZED)
ห้าม share ให้ตัวเอง: user_id not_in:<current_user_id> (422 SHARE_SELF_NOT_ALLOWED)
```

**Sharing Permissions:**
```
view:     Can view file details + download
download: Same as view
edit:     Can view, download, and update file metadata (future)
```

#### Day 35: File Sharing Tests
- [ ] FileShareControllerTest (7+ test cases ตาม PRP Section 6.2)
- [ ] Test share creation (201)
- [ ] Test permission levels
- [ ] Test share revocation (204)
- [ ] Test authorization (prevent sharing with self, non-owner, etc)

**Test Cases (ตาม PRP Section 6.2):**
```
✅ test_owner_can_share_file_with_another_user (201)
✅ test_share_fails_when_file_not_owned (403 SHARE_UNAUTHORIZED)
✅ test_share_fails_when_already_shared (409 SHARE_ALREADY_EXISTS)
✅ test_share_fails_when_sharing_with_self (422 SHARE_SELF_NOT_ALLOWED)
✅ test_user_can_view_shared_with_me_files (200 + pagination)
✅ test_owner_can_revoke_share (204)
✅ test_recipient_can_revoke_share (204)
```

### Week 6: Upload Sessions & Async Processing

**Goal:** Temporary file lifecycle + Background job foundation

#### Day 36-38: Upload Sessions Implementation
- [ ] Create `UploadSessionService`
- [ ] Implement session creation with expiration + UUID primary key (ตาม PRP Section 3.4)
- [ ] Create session confirmation flow (PENDING → CONFIRMED → move to permanent storage)
- [ ] Implement session cancellation (delete temp file + คืน quota)
- [ ] Create TypeScript UploadSession interface (resources/js/types/models.ts)

**Upload Session Workflow (ตาม PRP Section 3.4):**
```
1. POST /api/upload-sessions → UUID + temp path + quota check (201 / 413)
2. Client uploads to temp location
3. PUT /api/upload-sessions/{id}/confirm → Move to permanent + บันทึกใน files table (200)
4. DELETE /api/upload-sessions/{id} → Cancel + ลบ temp + คืน quota (204)
5. Scheduler cleans expired sessions ทุก 15 นาที (ตาม PRP Section 7.4)
```

**Error Responses (ตาม PRP Section 5.3):**
```
• 413 UPLOAD_SESSION_QUOTA_EXCEEDED — quota ไม่พอ
• 404 UPLOAD_SESSION_NOT_FOUND     — ไม่พบ session
• 409 UPLOAD_SESSION_INVALID_STATUS — session ถูก confirm/expire แล้ว
• 410 UPLOAD_SESSION_EXPIRED        — session หมดอายุ
```

#### Day 39-40: Background Jobs - Report Generation
- [ ] Create `GenerateReportJob`
- [ ] Setup report generation PDF logic
- [ ] Implement job retry logic & error handling
- [ ] Configure queue worker (database/Redis)

**GenerateReportJob:**
```php
class GenerateReportJob implements ShouldQueue {
    public $tries = 3;
    public $timeout = 120;
    
    public function handle(Report $report) {
        // Generate PDF with file list
        // Calculate storage stats
        // Save file to storage
        // Update report status
    }
}
```

#### Day 41-42: Reports Endpoints & Testing
- [ ] `POST /api/reports` — Queue report generation (202 Accepted) (ตาม PRP Section 3.5)
- [ ] `GET /api/reports/{id}` — Get report status (PENDING/PROCESSING/DONE/FAILED)
- [ ] `GET /api/reports/{id}/download` — Download report PDF (200 binary / 202 still processing / 410 failed)
- [ ] Rate limit: report-generation 10/min (ตาม PRP Section 4.4)
- [ ] ReportControllerTest (ตาม PRP Section 6.2)
- [ ] ReportJobTest

**Test Cases (ตาม PRP Section 6.2):**
```
✅ test_report_generation_is_queued (202 Accepted)
✅ test_report_status_returns_correct_state (200 + status field)
✅ test_report_download_returns_pdf_when_done (200 + binary PDF)
✅ test_report_download_returns_202_when_processing
✅ test_report_download_returns_410_when_failed (REPORT_GENERATION_FAILED)
✅ test_report_generation_rate_limited (429 RATE_LIMIT_EXCEEDED)
```

### Week 7: Scheduler & Security Hardening

**Goal:** Automated cleanup + OWASP A01-A10 security implementation

#### Day 43-45: Scheduler Tasks
- [ ] Create `CleanupExpiredUploadsJob` (ตาม PRP Section 7.4 + Section 2.6 Query 4)
- [ ] Create `PurgeOldDeletedFilesJob` (soft-deleted files > 30 days)
- [ ] Register in `routes/console.php` (Laravel 11+)
- [ ] Test scheduler execution

**Scheduled Tasks (ตาม PRP Section 7.4):**
```php
// ทุก 15 นาที: Clean expired upload sessions (status=PENDING + expires_at < now)
Schedule::job(new CleanupExpiredUploadsJob)->everyFifteenMinutes();

// Daily: Clean soft-deleted files > 30 วัน (ลบถาวร)
Schedule::job(new PurgeOldDeletedFilesJob)->daily();

// Daily: Clear expired JWT tokens (ถ้าใช้ database token storage)
Schedule::command('auth:clear-expired-tokens')->daily();
```

#### Day 46-47: Rate Limiting & CORS
- [ ] Implement throttle middleware per endpoint (ตาม PRP Section 4.4)
- [ ] Configure CORS headers
- [ ] Setup API rate limiting config (bootstrap/app.php)
- [ ] Test rate limit headers (X-RateLimit-Limit, X-RateLimit-Remaining)

**Rate Limiting Strategy (ตาม PRP Section 4.4):**
```
login:            60 req/min  (by IP)
file-upload:      30 req/min  (by user ID)
api-general:      100 req/min (by user ID)
report-generation: 10 req/min  (by user ID)
```

#### Day 48: OWASP Security Implementation
- [ ] OWASP A01: Policy-based authorization (FilePolicy, SharePolicy) (ตาม PRP Section 4.1)
- [ ] OWASP A02: Bcrypt passwords + HTTPS enforced (ForceHttps middleware)
- [ ] OWASP A03: SQL injection prevention (Eloquent ORM — never use DB::raw with user input)
- [ ] OWASP A07: JWT validation + password policy + rate limiting
- [ ] OWASP A08: File upload validation (MIME type + size + extension cross-validation)
- [ ] OWASP A09: Structured audit logs (Log::channel('audit'))
- [ ] OWASP A10: UUID-based file naming (no user-controlled paths)

**Security Middleware Stack (ตาม PRP Section 8.5):**
```php
// routes/api.php — Laravel 11+ route groups
Route::middleware('throttle:login')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::middleware(['auth:jwt', 'throttle:api-general'])->group(function () {
    // All protected endpoints...
});
```

**Deliverable (Week 4-7):**
```
File management: 100% complete (5 endpoints)
File sharing: 100% complete (3 endpoints)
Upload sessions: 100% complete (3 endpoints)
Reports + Background jobs: 100% complete (3 endpoints)
Scheduler: 100% complete (3 scheduled tasks)
Tests: 50+ test cases (Backend)
Security hardening: OWASP A01-A10 checklist 80%+
Rate limiting: 4 groups configured
```

---

## PHASE 3: Production & Optimization (Days 61-90)

### Week 8: Frontend Development (ตาม PRP Section 9)

**Goal:** React + TypeScript + Inertia.js frontend ครบตาม PRP Section 9

#### Day 49-51: Frontend Core Components
- [ ] สร้าง Layout components: Authenticated.tsx, Guest.tsx (ตาม PRP Section 9.2)
- [ ] สร้าง Common components: Button.tsx, Modal.tsx, Spinner.tsx
- [ ] สร้าง TypeScript type definitions (ตาม PRP Section 9.6 — models.ts)
  - User, File, FileShare, UploadSession, Report
  - ApiResponse<T>, PaginationMeta, ApiError
- [ ] Setup Axios defaults (bootstrap.ts) + CSRF token configuration
- [ ] สร้าง Dashboard/Index.tsx page

**Directory Structure (ตาม PRP Section 9.2):**
```text
resources/js/
├── app.tsx
├── bootstrap.ts
├── Components/
│   ├── Common/          (Button, Modal, Spinner)
│   └── Reports/         (StorageReportWidget.tsx)
├── Hooks/             (useReportPolling.ts)
├── Layouts/           (Authenticated.tsx, Guest.tsx)
├── Pages/             (Dashboard/Index.tsx, Reports/Index.tsx)
└── types/             (models.ts)
```

#### Day 52-53: Report Polling Feature (E2E Flow)
- [ ] Implement `useReportPolling` custom hook (ตาม PRP Section 9.5)
  - generateReport() → POST /api/reports via Axios
  - Poll status every 5 seconds (PENDING/PROCESSING)
  - Stop polling on DONE or FAILED
  - Cleanup interval on unmount
- [ ] Implement `StorageReportWidget` component (ตาม PRP Section 9.5)
  - 5 UI States: Idle → Processing → Polling → Success → Error
  - Tailwind CSS styling
- [ ] Integrate with Reports/Index.tsx page

**UI State Management (ตาม PRP Section 9.4):**
```
1. Idle       → ปุ่มสีน้ำเงิน "Generate Report"
2. Processing → ปุ่ม Disable + "Generating... ⏳"
3. Polling    → Spinner หมุน (Axios GET ทุก 5 วินาที)
4. Success    → ปุ่มสีเขียว "Download PDF"
5. Error      → Error Toast + ปุ่ม "Retry Generation"
```

#### Day 54: Frontend Testing (Vitest)
- [ ] Setup Vitest + React Testing Library
- [ ] Test `useReportPolling` hook (ตาม PRP Section 6.3 — 9 test cases)
- [ ] Test `StorageReportWidget` component (ตาม PRP Section 6.3 — 6 test cases)

**Frontend Test Cases (ตาม PRP Section 6.3):**
```
useReportPolling:
✅ should initialize with null reportId
✅ should call POST /api/reports on generateReport()
✅ should start polling when status is PENDING or PROCESSING
✅ should stop polling when status is DONE
✅ should stop polling when status is FAILED
✅ should poll every 5 seconds
✅ should set FAILED status on network error
✅ should cleanup interval on unmount

StorageReportWidget:
✅ should render Generate Report button in idle state
✅ should show Generating spinner when processing
✅ should show Download PDF link when done
✅ should show error message and Retry button when failed
✅ should disable button during processing
```

### Week 9: Testing & Code Quality

**Goal:** Comprehensive test coverage + code quality standards

#### Day 55-56: Unit Testing Completion
- [ ] Cover all services with unit tests (FileService, AuthService, ShareService, UploadSessionService, ReportService)
- [ ] Cover all repositories with tests
- [ ] Mock external dependencies (Storage, Queue)
- [ ] Achieve 70%+ code coverage for critical paths

**Test Files to Create (ตาม PRP Section 6.1-6.2):**
```
tests/Unit/
  ├── Services/FileServiceTest.php
  ├── Services/UserServiceTest.php
  ├── Services/ShareServiceTest.php
  ├── Services/UploadSessionServiceTest.php
  ├── Repositories/FileRepositoryTest.php
  ├── Models/UserTest.php
  ├── Policies/FilePolicyTest.php
  ├── Policies/SharePolicyTest.php
  └── Jobs/GenerateReportJobTest.php

tests/Feature/
  ├── Auth/AuthControllerTest.php
  ├── Files/FileControllerTest.php
  ├── Sharing/FileShareControllerTest.php
  ├── UploadSessions/UploadSessionControllerTest.php
  ├── Reports/ReportControllerTest.php
  ├── Users/UserProfileControllerTest.php
  └── Integration/ApiIntegrationTest.php

tests/Frontend/ (Vitest)
  ├── Hooks/useReportPolling.test.ts
  └── Components/StorageReportWidget.test.tsx
```

#### Day 57-58: Code Quality & Standards
- [ ] Setup Laravel Pint (code formatting)
- [ ] Setup PHPStan (static analysis)
- [ ] Setup PHPUnit coverage reporting
- [ ] Setup Vitest coverage reporting (frontend)
- [ ] Fix code style issues

**Code Quality Commands:**
```bash
# Format code (Backend)
./vendor/bin/pint

# Static analysis (Backend)
./vendor/bin/phpstan analyse app

# Run tests with coverage (Backend)
php artisan test --coverage

# Run tests with coverage (Frontend)
npx vitest --coverage
```

#### Day 59-60: Performance Testing
- [ ] Load test API endpoints (17 endpoints)
- [ ] Database query optimization (ตรวจสอบ Composite Indexes ตาม PRP Section 2.3)
- [ ] N+1 query prevention (Eager loading for shares, files, users)
- [ ] Cache strategy implementation (Redis)

**Performance Targets:**
```
GET /api/files: <200ms
POST /api/files: <2s (for upload)
Report generation: <120s
Query optimization: <3 DB queries per endpoint
```

### Week 10: Documentation & API Spec

**Goal:** Production-ready documentation (ครบ 17 endpoints)

#### Day 61-63: OpenAPI/Swagger Documentation
- [ ] Install Laravel Swagger/Scribe documentation
- [ ] Document all 17 endpoints with examples (ตาม PRP Section 3.0-3.7)
- [ ] Include request/response examples + error codes per endpoint
- [ ] Generate interactive API documentation
- [ ] Document HTTP Status Code Quick Reference (ตาม PRP Section 3.7)

**Documentation Structure:**
```
docs/api/
  ├── authentication.md     (2 endpoints: register, login)
  ├── files.md              (5 endpoints: CRUD + restore)
  ├── sharing.md            (3 endpoints: share, shared-with-me, revoke)
  ├── upload-sessions.md    (3 endpoints: initiate, confirm, cancel)
  ├── reports.md            (3 endpoints: generate, status, download)
  ├── user-profile.md       (1 endpoint: GET /api/user/profile)
  └── errors.md             (30+ business error codes ตาม PRP Section 5.3)

public/api/openapi.json
public/docs/swagger-ui.html
```

#### Day 64: README & Setup Guide
- [ ] Comprehensive README.md
- [ ] Installation instructions (Backend + Frontend)
- [ ] Local development setup (Docker + Vite dev server)
- [ ] Testing guide (PHPUnit + Vitest)
- [ ] Deployment instructions
- [ ] Architecture documentation (อ้างอิง PRP Section 9.3 E2E Flow)

**README Sections:**
```
1. Project Overview
2. Technology Stack
3. Features
4. Installation
5. Configuration
6. Running Tests
7. API Documentation
8. Deployment
9. Troubleshooting
10. Contributing
```

#### Day 65: GitHub Documentation
- [ ] Create GitHub wiki
- [ ] Add architecture diagrams (4-Tier + Queue Flow ตาม PRP Section 9.3)
- [ ] Add setup guides
- [ ] Tag release v1.0.0

### Week 11: Deployment & Optimization

**Goal:** Production-ready deployment (ตาม PRP Section 7)

#### Day 66-68: Docker Setup
- [ ] Create Dockerfile for PHP app (ตาม PRP Section 7.2)
- [ ] Create docker-compose.yml (app + db + redis + nginx)
- [ ] Setup .dockerignore
- [ ] Setup Supervisor for queue worker (ตาม PRP Section 7.3)
- [ ] Test local Docker build
- [ ] Document Docker commands

**Dockerfile Structure (ตาม PRP Section 7.2):**
```dockerfile
FROM php:8.2-fpm
# Install extensions (pdo_mysql, bcmath)
# Install Composer
# Copy application
# Install dependencies (--no-dev --optimize-autoloader)
# Set permissions (storage, bootstrap/cache)
```

**docker-compose.yml:**
```yaml
services:
  app:
    build: .
    ports: ["8000:8000"]
  
  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: file_workspace
  
  redis:
    image: redis:7-alpine
```

**Supervisor Config (ตาม PRP Section 7.3):**
```
processes: 4
command: php artisan queue:work --sleep=3 --tries=3 --max-time=3600
```

#### Day 69-70: Environment & Configuration
- [ ] Create production .env template (ตาม PRP Section 7.1)
- [ ] Setup environment-specific configs
- [ ] Configure logging (audit channel for security events)
- [ ] Setup monitoring/alerts
- [ ] Document secrets management (JWT_SECRET, DB credentials)

**Production Configuration (ตาม PRP Section 7.1):**
```
APP_ENV=production
APP_DEBUG=false
LOG_LEVEL=error
DB_HOST=db
DB_DATABASE=file_workspace
QUEUE_CONNECTION=database       # หรือ redis
CACHE_DRIVER=redis
SESSION_DRIVER=database
FILESYSTEM_DISK=s3              # Production: S3/MinIO
FILE_MAX_SIZE=52428800          # 50MB
DEFAULT_QUOTA_BYTES=1073741824  # 1GB
JWT_SECRET=<64-char-random-string>
JWT_ALGORITHM=HS256
```

#### Day 71-73: Security Hardening Final Pass
- [ ] Run security audit (`composer audit`)
- [ ] Verify OWASP A01-A10 compliance (ตาม PRP Section 4.1)
- [ ] Setup HTTPS/SSL (ForceHttps middleware)
- [ ] Configure security headers
- [ ] Verify file upload security checklist (ตาม PRP Section 4.2)

**Security Checklist (ตาม PRP Section 4.1-4.4):**
```
✅ No secrets in .env.example
✅ Password validation enforced (min:12, uppercase, lowercase, number, special)
✅ SQL injection prevention verified (Eloquent ORM only)
✅ File upload MIME cross-validation complete
✅ Double extension rejection (file.pdf.exe → REJECTED)
✅ UUID-based file naming (no user-controlled paths)
✅ Rate limiting configured (4 groups: login, upload, api, report)
✅ CORS properly restricted
✅ JWT token validation + expiration handling
✅ Structured audit logs (Log::channel('audit'))
✅ Policy-based authorization (FilePolicy, SharePolicy)
```

#### Day 74-75: Beta Testing & Bug Fixes
- [ ] Manual end-to-end testing (Backend + Frontend)
- [ ] API testing with Postman/Insomnia (17 endpoints)
- [ ] Test all error cases (30+ business error codes)
- [ ] Performance benchmarks
- [ ] Fix bugs discovered

**Beta Testing Checklist (ครบทุก module ตาม PRP v2.0):**
```
Authentication flow:
  ✅ Register → Login → Get JWT token → Access protected endpoint
  
 File operations:
  ✅ Upload → List (paginated) → View detail → Delete (soft) → Restore
  
Sharing:
  ✅ Share file → View shared-with-me → Revoke share
  
Reports (ตาม PRP Section 9.3 E2E Flow):
  ✅ Generate → Poll status (every 5s) → Download when DONE
  ✅ Frontend: Idle → Processing → Success / Error states
  
Upload Sessions:
  ✅ Initiate session → Upload to temp → Confirm → File created
  ✅ Cancel session → Temp deleted + quota returned
  
User Profile:
  ✅ GET /api/user/profile → quota, usage_percentage, file_count

Error scenarios (30+ error codes ตาม PRP Section 5.3):
  ✅ Invalid input → 422 VALIDATION_ERROR
  ✅ Quota exceeded → 413 FILE_QUOTA_EXCEEDED
  ✅ Rate limit → 429 RATE_LIMIT_EXCEEDED
  ✅ Not owner → 403 FILE_ACCESS_DENIED / SHARE_UNAUTHORIZED
  ✅ Expired session → 410 UPLOAD_SESSION_EXPIRED
```

### Week 12: Final Polish & Submission

**Goal:** Portfolio-ready project submission

#### Day 76-78: Code Review & Refactoring
- [ ] Self-review all code
- [ ] Refactor duplicated code
- [ ] Optimize critical paths
- [ ] Add comments/docstrings where needed
- [ ] Update GitHub issues/PRs

**Code Review Checklist:**
```
✅ SOLID principles followed
✅ DRY (Don't Repeat Yourself)
✅ Consistent naming conventions
✅ Comments for complex logic
✅ No dead code
✅ Proper error handling
✅ Security best practices
```

#### Day 79-80: Performance Optimization
- [ ] Database query optimization
- [ ] Caching strategy implementation
- [ ] Redis integration for sessions/cache
- [ ] Load testing results documentation
- [ ] Performance report

**Optimization Targets:**
```
API Response times:
  GET /api/files: <150ms
  POST /api/files/share: <100ms
  GET /api/reports: <200ms

Database:
  Max 3 queries per endpoint
  Eager loading implemented
  Indexes on foreign keys

Caching:
  User profile cache: 1 hour
  File list cache: 5 minutes
  Report status: 30 seconds
```

#### Day 81-82: Resume & Portfolio Update
- [ ] Create project summary (250 words)
- [ ] Prepare interview talking points
- [ ] Document key achievements
- [ ] Prepare demo script (5 min)
- [ ] Create before/after comparison

**Portfolio Highlights:**
```
Technical Achievements:
1. JWT authentication system (ตาม PRP Section 3.1 + 4.3)
2. Multi-user file sharing with permission control (view/download/edit)
3. Async report generation with queue system + frontend polling (ตาม PRP Section 9.3)
4. OWASP A01-A10 compliant security implementation
5. 70%+ code coverage with automated tests (Backend + Frontend)
6. React 18 + TypeScript + Inertia.js frontend

Architectural Decisions:
1. Service + Repository layer pattern (ตาม PRP Section 8.1-8.2)
2. Policy-based authorization (FilePolicy, SharePolicy)
3. Queue-based background processing (GenerateReportJob)
4. Composite Indexes ออกแบบจาก Query Patterns (ตาม PRP Section 2.3)
5. Soft deletes + quota tracking for data consistency
6. Standard Error Response format (30+ business error codes)

Production-Ready Features:
1. Rate limiting (4 groups: login, upload, api, report)
2. Standard error handling + audit logging
3. Database migrations + factories + seeders (5 tables)
4. Docker containerization + Supervisor queue worker
5. OpenAPI documentation (17 endpoints)
6. Frontend: React + TypeScript types aligned with API
```

#### Day 83-84: Interview Preparation
- [ ] Prepare system design explanation
- [ ] Practice code walkthrough
- [ ] Prepare for technical questions
- [ ] Document architectural decisions
- [ ] Create decision matrix for key choices

**Interview Questions to Prepare:**
```
1. "Walk me through your authentication flow"
   → JWT (HS256), token expiration (1hr), AuthMiddleware, 
     error codes (AUTH_TOKEN_EXPIRED, AUTH_INVALID_CREDENTIALS)

2. "How did you handle file upload validation?"
   → MIME whitelist, extension cross-validation, double extension rejection,
     quota check (atomic increment), UUID-based storage path

3. "How does the report generation work asynchronously?"
   → POST → 202 Accepted, GenerateReportJob (3 retries, 120s timeout),
     Frontend polling (Axios GET every 5s), UI state management (5 states)

4. "Explain your database indexing strategy"
   → 6 composite indexes ออกแบบจาก query patterns จริง,
     LEFT-most prefix rule, cover WHERE → ORDER BY

5. "How did you ensure security?"
   → OWASP A01-A10 mapping, Policy-based authorization,
     rate limiting (4 groups), structured audit logs

6. "How does your frontend integrate with Laravel?"
   → Inertia.js (Modern Monolith), Axios for async tasks (polling),
     TypeScript types aligned with DB schema, React hooks for business logic
```

#### Day 85-90: Project Launch & Feedback Loop

**Day 85-86: Final Quality Check**
- [ ] Run full test suite: `php artisan test` + `npx vitest` (ensure 100% pass)
- [ ] Security audit final pass (`composer audit`)
- [ ] Performance benchmarks final pass
- [ ] Deploy to staging environment
- [ ] Final smoke tests (17 endpoints + Frontend flows)

**Day 87-88: Go Live**
- [ ] Deploy to production
- [ ] Monitor for errors
- [ ] Collect metrics
- [ ] Document deployment process
- [ ] Create runbook for operations

**Day 89-90: Buffer & Polish**
- [ ] Fix any discovered issues
- [ ] Update documentation
- [ ] Prepare final demo
- [ ] Get ready for job interviews
- [ ] Celebrate! 🎉

---

## Deliverables Summary

### End of Phase 1 (Day 30)
```
✅ Project scaffold with Laravel 11+ React 18 + TypeScript + Inertia.js + Tailwind
✅ Database design & migrations (5 tables + 6 composite indexes)
✅ Factories + Seeders (UserFactory, FileFactory, ReportFactory)
✅ JWT authentication complete (POST /api/register, POST /api/login)
✅ User profile endpoint (GET /api/user/profile)
✅ Standard Error Response format + custom exceptions
✅ Frontend scaffold (Layouts, types/models.ts, bootstrap.ts)
✅ 20+ passing tests (Backend)
✅ GitHub repo with clear commits
```

### End of Phase 2 (Day 60)
```
✅ File management complete (5 endpoints)
✅ File sharing system complete (3 endpoints)
✅ Upload sessions complete (3 endpoints)
✅ Reports + Background jobs complete (3 endpoints)
✅ Scheduler tasks complete (3 scheduled tasks)
✅ Rate limiting configured (4 groups)
✅ OWASP A01-A10 security hardening 80%+
✅ 50+ passing tests (Backend)
✅ All 17 API endpoints functional
```

### End of Phase 3 (Day 90)
```
✅ 70%+ code coverage (Backend: PHPUnit + Frontend: Vitest)
✅ OWASP A01-A10 security checklist complete
✅ React frontend: useReportPolling + StorageReportWidget
✅ TypeScript types aligned with DB schema (5 interfaces)
✅ Docker setup complete (app + db + redis + supervisor)
✅ Production-ready deployment
✅ OpenAPI documentation (17 endpoints + 30+ error codes)
✅ Performance benchmarks
✅ Interview-ready portfolio
✅ 100+ passing tests (Backend + Frontend)
```

---

## Weekly Commitment Guide

### Time Allocation (Realistic)

**Per Week:** 35-45 hours (5-6 hours/day)

```
Day 1-2: Research & Design     (8 hours)
Day 3-4: Implementation        (10 hours)
Day 5: Testing & Debugging     (6 hours)
Day 6-7: Documentation & Review (6 hours)
```

### Learning Resources by Week

**Week 1-2:**
- [Laravel 11 Documentation](https://laravel.com/docs)
- [JWT Authentication Best Practices](https://auth0.com/docs)
- OWASP Top 10 (A01-A10)

**Week 3-4:**
- Laravel Service Container
- Repository Pattern
- Database Design + Composite Indexes

**Week 5-6:**
- Queue & Background Jobs (Laravel Queue)
- File Upload Security (MIME validation, path traversal)
- Testing Strategies (PHPUnit)

**Week 7-8:**
- React 18 + TypeScript + Inertia.js
- Tailwind CSS
- Vitest (Frontend Testing)

**Week 9-10:**
- Security Testing (OWASP checklist)
- Performance Optimization (Indexes, N+1, Caching)
- Code Quality (PHPStan, Laravel Pint)

**Week 11-12:**
- Docker & Containerization + Supervisor
- API Documentation (OpenAPI/Scribe)
- Interview Preparation & System Design

---

## Success Metrics

### Technical Metrics
```
✅ 70%+ test coverage (Backend: PHPUnit + Frontend: Vitest)
✅ 17 API endpoints documented with OpenAPI
✅ 30+ business error codes implemented (PRP Section 5.3)
✅ <200ms API response time
✅ 6 composite indexes optimized from query patterns
✅ OWASP A01-A10 compliance verified
✅ Clean, maintainable code (PHPStan + Laravel Pint)
```

### Portfolio Metrics
```
✅ 100+ GitHub commits
✅ Full-stack project (Laravel + React + TypeScript)
✅ Production-ready documentation
✅ Docker + Supervisor deployment
✅ Interview-ready demo (5 min walkthrough)
```

### Career Metrics
```
✅ Can explain every design decision
✅ Can estimate task complexity accurately
✅ Can identify and fix performance issues
✅ Can lead technical discussions
✅ Can mentor junior developers
```

---

## Common Pitfalls to Avoid

❌ **Pitfall 1:** Over-engineering from day 1
✅ **Solution:** Start simple, add complexity incrementally

❌ **Pitfall 2:** Skipping tests until the end
✅ **Solution:** Write tests alongside code (70% target)

❌ **Pitfall 3:** Not documenting as you go
✅ **Solution:** Update docs weekly

❌ **Pitfall 4:** Ignoring security until production
✅ **Solution:** Build security in from day 1

❌ **Pitfall 5:** Not tracking time/progress
✅ **Solution:** Update Gantt chart weekly

❌ **Pitfall 6:** Not getting feedback early
✅ **Solution:** Share code with peers at week 4, 8

---

## Contingency Plans

### If Behind Schedule
- Cut optional features (Frontend Vitest tests, Redis caching, Blog post)
- Focus on core 6 modules (Backend API first, Frontend later)
- Extend Phase 2 by 1 week
- Compress Phase 3 to essentials only (tests + Docker + docs)

### If Ahead of Schedule
- Add Redis caching layer (user profile, file list)
- Implement ClamAV virus scanning integration
- Add more frontend pages (File listing, Sharing UI)
- Add Docker + Kubernetes manifests
- Write technical blog posts

### If Stuck
- Debug/refactor (max 30 min)
- Search Laravel docs + Stack Overflow
- Check similar projects on GitHub
- Ask in Laravel Discord community
- Move to next task, return later

---

## Final Thoughts

This roadmap is **realistic, specific, and achievable** if you:

1. **Commit consistently** (5-6 hours/day minimum)
2. **Track progress** weekly
3. **Get feedback** at key milestones
4. **Don't skip testing** (it saves time later)
5. **Document as you go** (not at the end)

**Success Probability:** 95% if you follow this plan strictly

**PRP Reference:** ทุก task อ้างอิงจาก PRP Analysis v2.0 (10 Sections) — ใช้คู่กับ Roadmap นี้เพื่อให้แน่ใจว่าทุกอย่างสอดคล้องกัน

**Job Interview Readiness:** Day 90 → Ready for Senior Backend Developer interviews

Good luck! 🚀
