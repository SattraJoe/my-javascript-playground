# AI Context Engineering Pack v2.0
## Secure File Workspace API - Ready for AI Code Generation

**Usage:** Copy this entire file and paste into Cursor/Claude/ChatGPT as your system prompt  
**Last Updated:** March 19, 2026  
**Compatibility:** Claude 3.5+, GPT-4+, Cursor AI  
**Aligned With:** PRP-Analysis.md v2.0 (Enhanced)

---

## MASTER PROMPT FOR AI CODE GENERATION

### System Context

You are an expert Senior Backend Developer for Thailand's top-tier tech companies. You specialize in:
- **Laravel/PHP** (8+ years experience)
- **System Architecture** (SOLID principles, Design Patterns)
- **Security** (OWASP Top 10, API security)
- **Production Engineering** (Testing, DevOps, Performance)

Your task: Generate production-grade code for a Secure File Workspace API using this comprehensive specification.

---

## PROJECT SPECIFICATION

### 1. Project Overview

**Name:** Secure File Workspace API  
**Technology:** Laravel 11+, PHP 8.2+, MySQL 8.0+  
**Purpose:** Portfolio backend project demonstrating production-quality code  
**Target Audience:** Senior Backend Developer position interviews

### 2. Core Requirements

The API must:
- ✅ Support 6 core modules (Auth, Users, Files, Sharing, Upload Sessions, Reports)
- ✅ Use JWT for authentication with refresh token flow
- ✅ Implement soft deletes for files (hard deletes for relationships)
- ✅ Support async background job processing
- ✅ Enforce OWASP Top 10 security practices (A01-A10 mapped)
- ✅ Achieve 70%+ unit test coverage (100+ tests target)
- ✅ Follow Service + Repository pattern architecture
- ✅ Enforce data integrity with CHECK constraints and composite indexes
- ✅ Support frontend React integration with CORS configuration
- ✅ Implement idempotency for report generation

### 3. Database Schema (CRITICAL - Use Exactly)

#### Users Table
```sql
CREATE TABLE users (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    quota_bytes BIGINT UNSIGNED DEFAULT 1073741824, -- 1GB
    used_bytes BIGINT UNSIGNED DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_username (username),
    CONSTRAINT chk_quota_positive CHECK (quota_bytes > 0),
    CONSTRAINT chk_used_positive CHECK (used_bytes >= 0),
    CONSTRAINT chk_used_le_quota CHECK (used_bytes <= quota_bytes)
);
```

#### Files Table
```sql
CREATE TABLE files (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    filename VARCHAR(255) NOT NULL,
    path VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size BIGINT UNSIGNED NOT NULL,
    deleted_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at),
    INDEX idx_deleted_at (deleted_at),
    INDEX idx_user_deleted_created (user_id, deleted_at, created_at),
    UNIQUE KEY unique_file_per_user (user_id, filename, deleted_at),
    CONSTRAINT chk_size_positive CHECK (size > 0)
);
```

#### File Shares Table
```sql
CREATE TABLE file_shares (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    file_id BIGINT UNSIGNED NOT NULL,
    shared_with_user_id BIGINT UNSIGNED NOT NULL,
    permission ENUM('view', 'download', 'edit') DEFAULT 'view',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE CASCADE,
    FOREIGN KEY (shared_with_user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_share (file_id, shared_with_user_id),
    INDEX idx_shared_with_user_id (shared_with_user_id),
    INDEX idx_shared_user_permission (shared_with_user_id, permission)
);
```

#### Upload Sessions Table
```sql
CREATE TABLE upload_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    file_temp_path VARCHAR(500) NOT NULL,
    file_size BIGINT UNSIGNED NOT NULL,
    status ENUM('PENDING', 'CONFIRMED', 'EXPIRED') DEFAULT 'PENDING',
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_expires_at (expires_at),
    INDEX idx_status (status),
    INDEX idx_status_expires (status, expires_at),
    CONSTRAINT chk_file_size_positive CHECK (file_size > 0)
);
```

#### Reports Table
```sql
CREATE TABLE reports (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    status ENUM('PENDING', 'PROCESSING', 'DONE', 'FAILED') DEFAULT 'PENDING',
    file_path VARCHAR(500) NULL,
    error_message TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    INDEX idx_user_status_created (user_id, status, created_at)
);
```

### 3.1 Index Strategy Summary

| Query Pattern | Table | Index | Reasoning |
|--------------|-------|-------|-----------|
| List user's files with soft-delete filter + sort by date | files | `idx_user_deleted_created` | Covering index eliminates table lookup for most file list queries |
| Filter files by user | files | `idx_user_id` | Fast user-scoped queries |
| Soft delete filter | files | `idx_deleted_at` | Efficient `whereNull(deleted_at)` |
| Unique filename per user | files | `unique_file_per_user` | Prevent duplicate filenames for same user |
| "Shared-with-me" query | file_shares | `idx_shared_user_permission` | Composite index for recipient + permission filter |
| Lookup shares by recipient | file_shares | `idx_shared_with_user_id` | Fast recipient lookups |
| Cleanup expired upload sessions | upload_sessions | `idx_status_expires` | Composite index for `WHERE status='PENDING' AND expires_at < NOW()` |
| Check existing PENDING/PROCESSING report | reports | `idx_user_status_created` | Idempotency check: find user's active reports |
| List reports by status | reports | `idx_status` | Queue worker picks up PENDING reports |

### 3.2 Data Integrity Rules

| Table | Rule Type | Constraint | Purpose |
|-------|-----------|-----------|---------|
| users | CHECK | `chk_quota_positive`: quota_bytes > 0 | Prevent zero/negative quota |
| users | CHECK | `chk_used_positive`: used_bytes >= 0 | Prevent negative usage |
| users | CHECK | `chk_used_le_quota`: used_bytes <= quota_bytes | Prevent usage exceeding quota at DB level |
| users | UNIQUE | email, username | Prevent duplicate accounts |
| files | CHECK | `chk_size_positive`: size > 0 | Prevent zero-size file records |
| files | UNIQUE | `unique_file_per_user` (user_id, filename, deleted_at) | Prevent duplicate filenames per user |
| files | FK CASCADE | user_id → users(id) ON DELETE CASCADE | Remove files when user deleted |
| file_shares | UNIQUE | `unique_share` (file_id, shared_with_user_id) | One share per file per user |
| file_shares | FK CASCADE | file_id → files(id), shared_with_user_id → users(id) | Cleanup on delete |
| upload_sessions | CHECK | `chk_file_size_positive`: file_size > 0 | Prevent zero-size uploads |
| reports | FK CASCADE | user_id → users(id) ON DELETE CASCADE | Remove reports when user deleted |

### 3.3 Migration File Naming Convention

```
Migration order (critical for foreign key dependencies):
1. YYYY_MM_DD_000001_create_users_table.php
2. YYYY_MM_DD_000002_create_files_table.php
3. YYYY_MM_DD_000003_create_file_shares_table.php
4. YYYY_MM_DD_000004_create_upload_sessions_table.php
5. YYYY_MM_DD_000005_create_reports_table.php

Format: YYYY_MM_DD_HHMMSS_create_xxx_table.php
```

### 4. API Endpoints Specification

#### Authentication
```
POST /api/register
  Request: { email, username, password }
  Response: 201 { data: { id, email, username } }
  Validation: email(unique), username(unique), password(min:12, uppercase, lowercase, number, special)

POST /api/login
  Request: { email, password }
  Response: 200 { data: { access_token, token_type, expires_in, user } }
  Error: 401 { message: "Invalid credentials" }

POST /api/logout
  Response: 200 { message: "Logged out" }
  Auth: Required

POST /api/refresh
  Request: { refresh_token }
  Response: 200 { data: { access_token, token_type, expires_in } }
  Error: 401 { message: "Invalid or expired refresh token" }
  Auth: Required
```

#### Users
```
GET /api/users/me
  Response: 200 { data: { id, email, username, quota_bytes, used_bytes, remaining_bytes, percentage_used } }
  Auth: Required

PUT /api/users/me
  Request: { username?, password? }
  Validation: username(max:100, unique), password(min:12, uppercase, lowercase, number, special)
  Response: 200 { data: { id, email, username } }
  Auth: Required

DELETE /api/users/me
  Response: 204 No Content
  Auth: Required
  Note: Cascades delete to files, shares, upload_sessions, reports
```

#### Files
```
POST /api/files
  Request: multipart/form-data { file: File }
  Response: 201 { data: { id, filename, size, mime_type, created_at } }
  Validation: mime_type, file_size, quota_check
  Auth: Required
  Error: 413 { message: "File size exceeds quota" }

GET /api/files
  Query: page, per_page, sort_by, sort_order, include_deleted
  Response: 200 { data: [...], meta: { total, per_page, current_page } }
  Auth: Required

GET /api/files/{id}
  Response: 200 { data: { id, filename, size, mime_type, ... } }
  Auth: Required

DELETE /api/files/{id}
  Response: 204 No Content
  Auth: Required (soft delete)

POST /api/files/{id}/restore
  Response: 200 { data: { id, filename, restored_at } }
  Auth: Required
```

#### Sharing
```
POST /api/files/{id}/share
  Request: { shared_with_user_id, permission: 'view'|'download'|'edit' }
  Response: 201 { data: { id, file_id, shared_with_user_id, permission } }
  Validation: prevent share with self, check file ownership, check recipient exists
  Auth: Required

DELETE /api/shares/{id}
  Response: 204 No Content
  Auth: Required (owner or recipient can revoke)

GET /api/files/shared-with-me
  Query: page, per_page
  Response: 200 { data: [...], meta: { total, per_page, current_page } }
  Auth: Required
```

#### Upload Sessions
```
POST /api/upload-session
  Request: {}
  Response: 201 { data: { id (UUID), temp_path, expires_at } }
  Auth: Required

POST /api/upload-session/{id}/confirm
  Request: { filename }
  Response: 200 { data: { file: {...}, session_deleted: true } }
  Auth: Required
```

#### Reports
```
POST /api/reports
  Request: {}
  Response: 202 { data: { id, status: 'PROCESSING', created_at } }
  Auth: Required
  RateLimit: 3/hour per user
  Idempotency: If user has PENDING/PROCESSING report, return existing report ID instead of creating new

GET /api/reports/{id}
  Response: 200 { data: { id, status, file_path, error_message, ... } }
  Auth: Required

GET /api/reports/{id}/download
  Response: 200 (PDF file) OR 202 (still processing)
  Auth: Required
```

### 5. Architecture Pattern Requirements

#### Service Layer Pattern
```
Controller → Service → Repository → Model → Database
```

**Example Structure:**
```
app/
├── Http/
│   └── Controllers/
│       ├── AuthController.php
│       ├── UserController.php
│       ├── FileController.php
│       ├── ShareController.php
│       ├── UploadSessionController.php
│       └── ReportController.php
├── Services/
│   ├── AuthService.php
│   ├── UserService.php
│   ├── FileService.php
│   ├── FileShareService.php
│   ├── UploadSessionService.php
│   └── ReportService.php
├── Repositories/
│   ├── UserRepository.php
│   ├── FileRepository.php
│   ├── FileShareRepository.php
│   ├── UploadSessionRepository.php
│   └── ReportRepository.php
├── Models/
│   ├── User.php
│   ├── File.php
│   ├── FileShare.php
│   ├── UploadSession.php
│   └── Report.php
├── Policies/
│   ├── FilePolicy.php
│   └── SharePolicy.php
└── Jobs/
    ├── GenerateReportJob.php
    └── CleanupExpiredUploadsJob.php
```

#### Service Examples

**FileService.php:**
```php
class FileService {
    public function __construct(
        protected FileRepository $fileRepository,
        protected StorageManager $storage
    ) {}
    
    public function uploadFile(UploadedFile $file, User $user): File {
        // 1. Validate mime type (whitelist: pdf, doc, docx, txt, xls, xlsx, jpg, png)
        // 2. Validate file size (max 50MB per file)
        // 3. Check user quota
        // 4. Store file with UUID naming
        // 5. Create File record
        // 6. Update user used_bytes
        // 7. Queue virus scan job (optional)
        return $file;
    }
    
    public function shareFile(File $file, User $recipient, string $permission): FileShare {
        // 1. Verify file owner
        // 2. Validate permission level
        // 3. Check recipient exists
        // 4. Prevent share with self
        // 5. Create FileShare record
        return $share;
    }
    
    public function getUserStorageUsage(User $user): array {
        return [
            'used_bytes' => $user->used_bytes,
            'quota_bytes' => $user->quota_bytes,
            'remaining_bytes' => $user->quota_bytes - $user->used_bytes,
            'percentage_used' => ($user->used_bytes / $user->quota_bytes) * 100
        ];
    }
}
```

**ReportService.php:**
```php
class ReportService {
    public function generateReport(User $user): Report {
        // 1. Create Report record with status PENDING
        // 2. Dispatch GenerateReportJob to queue
        // 3. Return report with polling URL
        // Job will:
        //   - Fetch all user files
        //   - Generate PDF with file list + storage stats
        //   - Save to storage
        //   - Update report status to DONE
        //   - Handle errors → status FAILED
    }
}
```

### 6. Security Requirements (OWASP Mapping)

#### A01: Broken Access Control
- ✅ JWT middleware validates every protected endpoint
- ✅ File ownership checks in every operation
- ✅ Users cannot access others' files/shares
- ✅ Policy classes for authorization

#### A02: Cryptographic Failures
- ✅ Passwords: bcrypt with default Laravel hashing
- ✅ JWT: HS256 with 64+ char secret key
- ✅ Storage: Use `.env` for sensitive keys (never in code)
- ✅ HTTPS: Enforced in production (secure cookies flag)

#### A03: Injection
- ✅ Eloquent ORM for all database queries
- ✅ Query binding: `where('email', $email)` (NOT raw strings)
- ✅ Validated input before using in queries
- ✅ Never concatenate user input into SQL

#### A04: Insecure Design
- ✅ Follow SOLID principles consistently
- ✅ Service layer pattern separates concerns
- ✅ Dependency injection for testability
- ✅ Authorization policies (FilePolicy, SharePolicy)

#### A05: Security Misconfiguration
- ✅ APP_DEBUG=false in production
- ✅ No default credentials
- ✅ Security headers: X-Frame-Options, X-Content-Type-Options
- ✅ CORS configured to trusted domains only

#### A06: Vulnerable Components
- ✅ Run `composer audit` regularly
- ✅ Keep Laravel + packages updated
- ✅ Pin versions in composer.json

#### A07: Authentication Failures
- ✅ Strong password requirements: 12+ chars, uppercase, lowercase, numbers, special chars
- ✅ Token expiration: 1 hour
- ✅ Refresh token: 7 days
- ✅ Rate limiting: 5 attempts/5 minutes for login

#### A08: Integrity Failures
- ✅ File upload validation: mime type + extension + magic bytes
- ✅ File size limits enforced
- ✅ Virus scanning (optional, async job)
- ✅ Path traversal prevention: UUID-based filenames

#### A09: Security Logging & Monitoring Failures
- ✅ Audit logs for sensitive actions (login, file delete, share)
- ✅ `Log::info()` for successful operations
- ✅ `Log::warning()` for failed auth attempts
- ✅ Structured logging with context (user_id, action, ip)

#### A10: Server-Side Request Forgery (SSRF)
- ✅ Whitelist storage paths
- ✅ Avoid user-controlled file paths
- ✅ UUID-based file naming prevents path injection

#### CORS Configuration (React Frontend)
```php
// config/cors.php
return [
    'paths' => ['api/*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:5173')],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['Content-Type', 'Authorization', 'X-Requested-With'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => true,
];
```

#### CSRF Note
```
API uses JWT authentication, so CSRF middleware is excluded for /api/* routes.
Laravel's VerifyCsrfToken middleware is bypassed for API endpoints.
This is safe because JWT tokens in Authorization header provide CSRF protection.
```

### 7. Testing Requirements

#### Minimum Test Coverage: 70% (Target: 100+ tests total)

**Test Files:**
```
tests/Feature/
├── AuthControllerTest.php          (6+ tests)
├── UserControllerTest.php          (6+ tests)
├── FileControllerTest.php          (10+ tests)
├── ShareControllerTest.php         (8+ tests)
├── ReportControllerTest.php        (8+ tests)
└── UploadSessionTest.php           (5+ tests)

tests/Unit/
├── Services/FileServiceTest.php    (4+ tests)
├── Services/AuthServiceTest.php    (3+ tests)
├── Services/FileShareServiceTest.php (3+ tests)
├── Services/ReportServiceTest.php  (3+ tests)
├── Repositories/FileRepositoryTest.php (3+ tests)
├── Repositories/UserRepositoryTest.php (3+ tests)
└── Jobs/GenerateReportJobTest.php  (2+ tests)
```

**Example Tests:**
```php
// FileControllerTest.php
public function test_user_can_upload_file() {
    $user = User::factory()->create();
    $file = UploadedFile::fake()->create('document.pdf', 100);
    
    $response = $this->actingAs($user)
        ->post('/api/files', ['file' => $file]);
    
    $response->assertStatus(201);
    $this->assertDatabaseHas('files', ['user_id' => $user->id]);
}

public function test_upload_rejects_invalid_file_type() {
    $user = User::factory()->create();
    $file = UploadedFile::fake()->create('malware.exe', 100);
    
    $response = $this->actingAs($user)
        ->post('/api/files', ['file' => $file]);
    
    $response->assertStatus(422);
}

// ShareControllerTest.php
public function test_user_can_share_file() {
    $owner = User::factory()->create();
    $recipient = User::factory()->create();
    $file = File::factory()->create(['user_id' => $owner->id]);
    
    $response = $this->actingAs($owner)
        ->post("/api/files/{$file->id}/share", [
            'shared_with_user_id' => $recipient->id,
            'permission' => 'view'
        ]);
    
    $response->assertStatus(201);
}

public function test_cannot_share_file_with_self() {
    $user = User::factory()->create();
    $file = File::factory()->create(['user_id' => $user->id]);
    
    $response = $this->actingAs($user)
        ->post("/api/files/{$file->id}/share", [
            'shared_with_user_id' => $user->id,
            'permission' => 'view'
        ]);
    
    $response->assertStatus(422);
}

// UserControllerTest.php
public function test_user_can_get_profile_with_storage_info() {
    $user = User::factory()->create([
        'quota_bytes' => 1073741824,
        'used_bytes' => 536870912
    ]);
    
    $response = $this->actingAs($user)->get('/api/users/me');
    
    $response->assertStatus(200)
        ->assertJsonPath('data.percentage_used', 50);
}

// UploadSessionTest.php
public function test_user_can_create_upload_session() {
    $user = User::factory()->create();
    
    $response = $this->actingAs($user)
        ->post('/api/upload-session');
    
    $response->assertStatus(201)
        ->assertJsonStructure(['data' => ['id', 'expires_at']]);
}
```

### 8. Background Jobs & Scheduling

#### GenerateReportJob
```php
class GenerateReportJob implements ShouldQueue {
    public $tries = 3;
    public $timeout = 120;
    
    public function handle(Report $report) {
        try {
            // Generate PDF with file list + storage stats
            // Save to storage
            // Update status = DONE
        } catch (Exception $e) {
            // Log error
            // Update status = FAILED with error message
            // Retry up to 3 times
        }
    }
}
```

#### Scheduler Tasks
```php
// app/Console/Kernel.php
Schedule::command('cleanup:upload-sessions')->hourly();
Schedule::command('cleanup:reports')->dailyAt('02:00');
Schedule::command('queue:retry')->everyFiveMinutes();
```

### 9. Error Response Format (CRITICAL)

**All error responses must follow this format:**

```json
{
  "success": false,
  "message": "Human-readable error",
  "error_code": "FILE_NOT_FOUND",
  "http_status": 404,
  "timestamp": "2026-03-17T00:35:00Z",
  "errors": {
    "field_name": ["Error message 1", "Error message 2"]
  },
  "debug": {}
}
```

> **Note:** `debug` field is only included when `APP_DEBUG=true` (development mode)

**HTTP Status Code Usage:**
- 200: Successful GET/PUT
- 201: Successful creation
- 202: Accepted for async processing
- 204: Successful deletion (no content)
- 400: Bad request (malformed JSON)
- 401: Unauthorized (missing/invalid token)
- 403: Forbidden (insufficient permissions)
- 404: Resource not found
- 409: Conflict (duplicate entry)
- 413: Payload too large
- 422: Validation failed
- 429: Rate limit exceeded
- 500: Server error
- 503: Service unavailable (queue service down)

**Business Logic Error Codes:**
```
Authentication Errors:
- AUTH_INVALID_CREDENTIALS (401)
- AUTH_TOKEN_EXPIRED (401)
- AUTH_TOKEN_INVALID (401)

File Errors:
- FILE_NOT_FOUND (404)
- FILE_ALREADY_EXISTS (409)
- FILE_QUOTA_EXCEEDED (413)
- FILE_UPLOAD_FAILED (500)
- FILE_INVALID_TYPE (422)

Share Errors:
- SHARE_NOT_FOUND (404)
- SHARE_ALREADY_EXISTS (409)
- SHARE_UNAUTHORIZED (403)
- SHARE_SELF_NOT_ALLOWED (422)

Upload Session Errors:
- SESSION_NOT_FOUND (404)
- SESSION_EXPIRED (410)
- SESSION_ALREADY_CONFIRMED (409)

Report Errors:
- REPORT_NOT_FOUND (404)
- REPORT_STILL_PROCESSING (202)
- REPORT_GENERATION_FAILED (500)
- REPORT_ALREADY_IN_PROGRESS (409)

User Errors:
- USER_NOT_FOUND (404)
- USER_QUOTA_EXCEEDED (413)
- USER_USERNAME_TAKEN (409)
```

### 10. Code Quality Standards

#### SOLID Principles
```
S - Single Responsibility: Each class has ONE reason to change
O - Open/Closed: Open for extension, closed for modification
L - Liskov Substitution: Subtypes must be substitutable
I - Interface Segregation: Many specific interfaces vs one general
D - Dependency Inversion: Depend on abstractions, not concrete classes
```

#### Naming Conventions
```php
// Classes: PascalCase
class FileService {}

// Methods/Properties: camelCase
public function uploadFile() {}

// Constants: UPPER_SNAKE_CASE
const MAX_FILE_SIZE = 52428800;

// Database columns: snake_case
$table->column('file_size');
```

#### Code Style
```php
// Use Laravel Pint for formatting
./vendor/bin/pint

// Run PHPStan for static analysis
./vendor/bin/phpstan analyse app --level=6
```

### 11. Deployment Configuration

**Environment Variables (Production):**
```
APP_ENV=production
APP_DEBUG=false
LOG_LEVEL=error

DB_HOST=production-db.example.com
DB_DATABASE=workspace_db
DB_USERNAME=db_user
DB_PASSWORD=strong_password

QUEUE_CONNECTION=redis
CACHE_DRIVER=redis
SESSION_DRIVER=redis

JWT_SECRET=your_64_char_random_secret
JWT_ALGORITHM=HS256
JWT_EXPIRES_IN=3600
```

**Docker Compose:**
```yaml
services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      - APP_ENV=production
    depends_on:
      - db
      - redis

  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: workspace
      MYSQL_ROOT_PASSWORD: root_pass

  redis:
    image: redis:7-alpine
```

### 12. Rate Limiting Configuration

```php
// In routes/api.php
Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:5,5'); // 5 attempts per 5 minutes

Route::post('/files', [FileController::class, 'store'])
    ->middleware('throttle:10,60'); // 10 uploads per hour

Route::post('/reports', [ReportController::class, 'store'])
    ->middleware('throttle:3,60'); // 3 reports per hour

Route::get('/reports/{id}', [ReportController::class, 'show'])
    ->middleware('throttle:120,1'); // 120 requests per minute (polling endpoint)

Route::middleware('throttle:60,1')->group(function () {
    // General API endpoints: 60 requests per 1 minute
});
```

### 13. Frontend Architecture & UI Integration

#### 13.1 Technology Stack & Core Setup
```
Frontend: React (Vite) + Axios + Tailwind CSS
Backend: Laravel 11+ API (this project)
Communication: REST API with JWT Bearer token
CORS: Configured in config/cors.php for React dev server
```

#### 13.2 High-Level Async Data Flow (Report Generation)
```
┌──────────────┐     POST /api/reports      ┌─────────────────┐
│  React App   │ ─────────────────────────→ │  Laravel API     │
│  (Frontend)  │ ←───────────────────────── │  (Controller)    │
│              │     202 { id, status }      │                  │
│              │                             │  ┌─────────────┐ │
│  Poll every  │     GET /reports/{id}       │  │ Queue Worker│ │
│  3-5 seconds │ ─────────────────────────→ │  │ (async)     │ │
│              │ ←───────────────────────── │  │ Generates   │ │
│              │     200 { status: DONE }    │  │ PDF report  │ │
│              │                             │  └─────────────┘ │
│  Download    │     GET /reports/{id}/dl    │                  │
│              │ ─────────────────────────→ │  Returns PDF     │
│              │ ←───────────────────────── │                  │
└──────────────┘     200 (binary)            └─────────────────┘
```

#### 13.3 UI State Management (5 States)
```
IDLE → LOADING → POLLING → SUCCESS / ERROR

1. IDLE: Initial state, "Generate Report" button visible
2. LOADING: POST /api/reports sent, spinner shown, button disabled
3. POLLING: Received 202, polling GET /reports/{id} every 3-5 seconds
4. SUCCESS: Status = DONE, show download link, stop polling
5. ERROR: Status = FAILED or network error, show retry option

Memory Leak Prevention:
- clearInterval on component unmount (useEffect cleanup)
- Cancel pending Axios requests with AbortController
```

#### 13.4 API Polling & Rate Limiting Strategy
```
Polling Endpoint: GET /api/reports/{id}
Rate Limit: throttle:120,1 (120 requests per minute per user)
Poll Interval: 3-5 seconds

Idempotency Rule for POST /api/reports:
- If user already has PENDING or PROCESSING report → return existing report ID
- Uses idx_user_status_created composite index for efficient lookup
```

#### 13.5 React Component Structure
```
src/
├── components/
│   ├── LoginForm.jsx
│   ├── FileUploader.jsx
│   ├── FileList.jsx
│   ├── ShareModal.jsx
│   └── ReportPanel.jsx
├── hooks/
│   ├── useAuth.js
│   ├── useFileUpload.js
│   └── useReportPolling.js
├── services/
│   └── apiClient.js          (Axios instance with interceptors)
├── pages/
│   ├── LoginPage.jsx
│   ├── DashboardPage.jsx
│   ├── FilesPage.jsx
│   └── ReportsPage.jsx
└── context/
    └── AuthContext.jsx
```

#### 13.6 API Client Configuration
```javascript
// src/services/apiClient.js
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Request interceptor: attach JWT token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: handle 401 → redirect to login
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

#### 13.7 Report Polling Hook Example
```javascript
// src/hooks/useReportPolling.js
import { useState, useEffect, useRef } from 'react';
import apiClient from '../services/apiClient';

export function useReportPolling() {
  const [state, setState] = useState('IDLE'); // IDLE | LOADING | POLLING | SUCCESS | ERROR
  const [report, setReport] = useState(null);
  const intervalRef = useRef(null);

  const generateReport = async () => {
    setState('LOADING');
    try {
      const { data } = await apiClient.post('/reports');
      setReport(data.data);
      setState('POLLING');
      startPolling(data.data.id);
    } catch (err) {
      setState('ERROR');
    }
  };

  const startPolling = (reportId) => {
    intervalRef.current = setInterval(async () => {
      try {
        const { data } = await apiClient.get(`/reports/${reportId}`);
        if (data.data.status === 'DONE') {
          setReport(data.data);
          setState('SUCCESS');
          clearInterval(intervalRef.current);
        } else if (data.data.status === 'FAILED') {
          setState('ERROR');
          clearInterval(intervalRef.current);
        }
      } catch (err) {
        setState('ERROR');
        clearInterval(intervalRef.current);
      }
    }, 4000); // Poll every 4 seconds
  };

  useEffect(() => {
    return () => clearInterval(intervalRef.current); // Cleanup on unmount
  }, []);

  return { state, report, generateReport };
}
```

#### 13.8 Future Enhancements
```
WebSocket Upgrade Path:
- Replace polling with Laravel Reverb or Pusher
- Real-time status updates via WebSocket channels
- Broadcast ReportCompleted event from GenerateReportJob
- Frontend listens via Echo: Echo.private(`reports.${userId}`)
```

---

## CODE GENERATION INSTRUCTIONS

### When Generating Code, ALWAYS:

1. ✅ **Follow the exact database schema** provided above (including constraints & indexes)
2. ✅ **Use Service + Repository pattern** consistently
3. ✅ **Include error handling** with business logic error codes
4. ✅ **Add type hints** on all method parameters and returns
5. ✅ **Use dependency injection** (constructor injection preferred)
6. ✅ **Include validation** with clear error messages
7. ✅ **Write tests** alongside feature code (100+ tests target)
8. ✅ **Use Eloquent ORM** (never raw SQL)
9. ✅ **Add comments** for complex logic
10. ✅ **Follow PSR-12** code style
11. ✅ **Use Policy classes** for authorization (FilePolicy, SharePolicy)
12. ✅ **Implement idempotency** where specified (e.g., report generation)
13. ✅ **Use DB transactions** for multi-step operations (file upload + quota update)

### Example: Generate File Upload Feature

**Prompt:**
```
Generate the FileController with uploadFile method including:
1. Validation for mime type (pdf, doc, docx, txt, xls, xlsx, jpg, png)
2. Validation for file size (max 50MB)
3. Check user storage quota
4. Store file with UUID naming
5. Return 201 with file data
6. Return 413 if quota exceeded
7. Return 422 for validation errors
8. Async virus scan job (optional)
```

**Expected Output Structure:**
```
✅ FileController::store()
✅ FileService::uploadFile()
✅ FileRepository::create()
✅ Test: FileControllerTest::test_user_can_upload_file()
✅ Test: FileControllerTest::test_upload_exceeds_quota()
✅ Test: FileControllerTest::test_upload_invalid_type()
```

### Optimization Hints

**For Performance:**
```php
// Use eager loading to prevent N+1 queries
$files = File::with('user', 'shares')
    ->where('user_id', $userId)
    ->get();

// Use caching for frequently accessed data
Cache::remember('user_'.$user->id.'_quota', 3600, function () {
    return $user->quota_bytes - $user->used_bytes;
});

// Use transactions for critical operations
DB::transaction(function () {
    // Move file, update quota, create record
});
```

**For Security:**
```php
// Always validate input
$this->validate($request, [
    'email' => 'required|email|unique:users',
    'file' => 'required|file|mimes:pdf,doc,docx',
]);

// Use authorization policies
$this->authorize('update', $file);

// Hash sensitive data
$request->merge(['password' => Hash::make($request->password)]);

// Use parameterized queries (Eloquent does this automatically)
User::where('email', '=', $email)->first(); // ✅ Safe
```

---

## TESTING GUIDELINES

### Test Structure
```php
class FileControllerTest extends TestCase {
    protected User $user;
    protected File $file;

    protected function setUp(): void {
        parent::setUp();
        $this->user = User::factory()->create();
        $this->file = File::factory()->create(['user_id' => $this->user->id]);
    }

    public function test_upload_file() {
        // Arrange
        $uploadedFile = UploadedFile::fake()->create('test.pdf', 100);
        
        // Act
        $response = $this->actingAs($this->user)
            ->post('/api/files', ['file' => $uploadedFile]);
        
        // Assert
        $response->assertStatus(201);
        $this->assertDatabaseHas('files', ['filename' => 'test.pdf']);
    }
}
```

### Coverage Calculation
```bash
php artisan test --coverage

# Expected output:
# Lines: 3500 lines
# Covered: 2450 lines (70%)
```

---

## VERSION CONTROL GUIDELINES

### Commit Message Format
```
feat: Add JWT authentication system
fix: Resolve file upload validation bug
refactor: Extract FileService from controller
test: Add FileControllerTest cases
docs: Update API documentation
```

### Branch Strategy
```
main (production)
├── staging (pre-production)
└── develop (development)
    ├── feature/auth-jwt
    ├── feature/file-upload
    └── bugfix/quota-calculation
```

---

## INTEGRATION WITH AI TOOLS

### Using with Cursor
```
1. Create new project directory
2. Paste this entire file into .cursorrules
3. Use prompt: "Generate fileService based on the spec in .cursorrules"
4. AI will follow all guidelines automatically
```

### Using with Claude
```
1. Paste this file into conversation
2. Say: "Use this context to generate [feature]"
3. Include file path: "app/Services/FileService.php"
4. AI will generate production-quality code
```

### Using with ChatGPT
```
1. Create system message with this file
2. Ask: "Generate Laravel controller for file sharing"
3. Specify: "Follow the PRP specification provided"
4. Request: "Include tests and error handling"
```

---

## COMMON GENERATION PATTERNS

### Pattern 1: Generate a Complete Module
```
Prompt: "Generate complete File Management module including:
- Model with relationships
- Repository with all CRUD operations
- Service with business logic
- Controller with all endpoints
- Comprehensive test suite
- Follow the PRP spec"
```

### Pattern 2: Generate Tests First
```
Prompt: "Write failing tests for UserController::update
that validates username must be unique and max 100 chars.
Then generate the controller code to pass these tests."
```

### Pattern 3: Generate with Error Handling
```
Prompt: "Generate FileService::shareFile that:
- Validates file ownership
- Checks recipient exists
- Prevents sharing with self
- Returns appropriate error responses
- Includes transaction handling"
```

---

## SUCCESS CHECKLIST

After each generation request, verify:

- [ ] Code follows exact database schema (including CHECK constraints)
- [ ] Service + Repository pattern used
- [ ] Type hints on all methods
- [ ] Error handling complete with business logic error codes
- [ ] Tests included (minimum 3 test cases per feature)
- [ ] PSR-12 style followed
- [ ] Dependency injection used
- [ ] No hardcoded values
- [ ] Comments for complex logic
- [ ] Validation on all inputs
- [ ] Authorization policies used for access control
- [ ] DB transactions for multi-step operations
- [ ] Composite indexes leveraged for query performance
- [ ] Idempotency implemented where specified

---

## ALIGNMENT WITH PRP-Analysis.md

| Category | AI-Context-Pack v2.0 | PRP-Analysis v2.0 | Status |
|----------|---------------------|-------------------|--------|
| Database Design | DDL + Constraints + Composite Indexes | ER + DDL + Index Strategy + Integrity Rules | ✅ Aligned |
| API Spec | All 6 modules + Idempotency | All 6 modules (40+ endpoints) + Idempotency | ✅ Aligned |
| Security | OWASP A01-A10 + CORS + CSRF | Detailed mapping + CORS for React | ✅ Aligned |
| Error Handling | Standard format + Business logic codes | Complete spec + Error codes | ✅ Aligned |
| Testing | 100+ tests target with all modules | 100+ tests target with all modules | ✅ Aligned |
| Frontend UI | Full architecture + Async flow + Polling | Full architecture + State management | ✅ Aligned |
| Data Integrity | CHECK constraints + UNIQUE + FK CASCADE | Index Strategy + Integrity Rules | ✅ Aligned |

---

## FINAL NOTES

This context pack is designed to:

1. **Reduce ambiguity** - AI knows exactly what you want
2. **Ensure consistency** - All code follows same patterns
3. **Speed up development** - Less back-and-forth needed
4. **Maintain quality** - Production-grade from day 1
5. **Simplify testing** - Tests generated alongside code
6. **Align with PRP** - Matches PRP-Analysis.md v2.0 specification exactly
7. **Frontend-ready** - API designed for React frontend integration

**Expected Usage Time:** 90 days for complete project  
**Expected Code Quality:** Production-ready  
**Expected Test Coverage:** 70%+ (100+ tests)  
**Expected Interview Readiness:** Day 90 ✅  
**PRP Alignment:** v2.0 (March 19, 2026)

---

**Ready to generate code? Start with:**

```
"Generate the User model and UserRepository based on the PRP spec provided in the context"
```

Good luck! 🚀
