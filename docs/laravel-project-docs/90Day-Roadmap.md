# 90-Day Mastery Roadmap: Secure File Workspace API

**Target:** Senior Backend Developer Position (Thailand)  
**Timeline:** March 17, 2026 - June 15, 2026  
**Outcome:** Production-Grade Portfolio Project with AI Context Pack

---

## Phase Overview

```
Phase 1 (Days 1-30):  Foundation & Planning         [SETUP]
Phase 2 (Days 31-60): Core Development              [BUILD]
Phase 3 (Days 61-90): Frontend, Production & Polish  [CONNECT + POLISH]
```

> **หมายเหตุ v2:** Phase 3 ได้รับการปรับปรุงเพื่อรองรับ **Section 9: Frontend Architecture & UI Integration** ตาม PRP-Analysis.md v2 — รวม React (Vite) + Axios + Tailwind CSS + Async Polling UI

---

## PHASE 1: Foundation & Planning (Days 1-30)

### Week 1: Analysis & Architecture Design

**Goal:** ทำความเข้าใจระบบอย่างลึกซึ้ง + Design ที่ชัดเจน

#### Day 1-2: System Understanding
- [ ] อ่าน PRP Analysis.md อย่างละเอียด
- [ ] วาด Architecture diagram ด้วย Miro / Draw.io
- [ ] List all user stories (Authentication, File Management, Sharing, Reporting)
- [ ] Create API endpoint checklist

**Deliverable:**
```
Architecture-Diagram.pdf
UserStories.md
APIEndpoints.checklist
```

#### Day 3-4: Database Design
- [ ] ออกแบบ ER diagram แบบละเอียด (users, files, file_shares, upload_sessions, reports)
- [ ] เขียน migration files ทั้งหมด (migration order: users → files → file_shares → upload_sessions → reports)
- [ ] กำหนด single-column indexes ทุก FK + frequently queried columns
- [ ] เพิ่ม **composite indexes** ตาม query patterns:
  - `files.idx_user_deleted_created (user_id, deleted_at, created_at)` — file listing + soft-delete filter
  - `file_shares.idx_shared_user_permission (shared_with_user_id, permission)` — shared-with-me query
  - `upload_sessions.idx_status_expires (status, expires_at)` — cleanup job query
  - `reports.idx_user_status_created (user_id, status, created_at)` — idempotency check
- [ ] เพิ่ม **CHECK constraints** สำหรับ data integrity:
  - `users.chk_used_le_quota CHECK (used_bytes <= quota_bytes)`
  - `files.chk_size_positive CHECK (size > 0)`
  - `upload_sessions.chk_file_size_positive CHECK (file_size > 0)`
- [ ] สร้าง seeder สำหรับ test data
- [ ] จัดทำ **Index Strategy Summary** (Query Pattern → Index → Reasoning)

**Deliverable:**
```
database/migrations/  (5 migration files ตาม naming convention)
database/seeders/
DatabaseSchema.sql
IndexStrategy.md       (ตาราง mapping query patterns → indexes)
DataIntegrityRules.md  (สรุป CHECK, UNIQUE, FK cascade rules)
```

#### Day 5-7: Project Scaffolding & Setup
- [ ] `laravel new secure-file-workspace`
- [ ] Setup env files (.env.example, .env.testing)
- [ ] Configure database connections
- [ ] Setup JWT authentication package
- [ ] Create project folder structure (Service + Repository pattern)
- [ ] กำหนด `config/cors.php` เบื้องต้นเพื่อรองรับ React frontend ในอนาคต
- [ ] วาง folder structure สำหรับ React frontend (จะ scaffold ใน Phase 3)
- [ ] Initialize Git + first commit

**Deliverable:**
```
GitHub repo ที่ ready
composer.json with dependencies
.env.example configured
Basic folder structure
CORS config placeholder (config/cors.php)
Frontend architecture plan document
```

### Week 2: Authentication Foundation

**Goal:** Build JWT authentication system ที่scalable

#### Day 8-10: JWT Service Implementation
- [ ] Create `JwtAuthService` interface
- [ ] Implement concrete `LaravelJwtAuthService`
- [ ] Setup JWT configuration
- [ ] Create User model with authentication traits
- [ ] Implement password hashing & validation

**Code Structure:**
```
app/Contracts/AuthServiceInterface.php
app/Services/JwtAuthService.php
app/Models/User.php
config/jwt.php
```

#### Day 11-12: Authentication Controllers
- [ ] `RegisterController` with validation
- [ ] `LoginController` with JWT token generation
- [ ] `LogoutController`
- [ ] `RefreshTokenController` (for token renewal)

**Validation Rules:**
```php
register: email(unique), username(unique), password(min:12, uppercase, lowercase, number, special)
login: email, password
logout: authenticated only
```

#### Day 13-14: Authentication Middleware & Tests
- [ ] `JwtAuthMiddleware` for request validation
- [ ] Route middleware registration
- [ ] AuthControllerTest with 6+ test cases
- [ ] Test registration validation
- [ ] Test login token generation
- [ ] Test token expiration

**Test Coverage:**
```
✅ Successful registration
✅ Duplicate email validation
✅ Password strength validation
✅ Login with valid credentials
✅ Login with invalid credentials
✅ Token refresh workflow
```

### Week 3: User Management & Foundation Services

**Goal:** Core user operations + base Service/Repository pattern

#### Day 15-16: User Service & Repository
- [ ] Create `UserRepository` interface + implementation
- [ ] Create `UserService` with business logic
- [ ] Implement quota tracking logic
- [ ] Create User model relationships

**UserService Methods:**
```php
getProfile(User $user)
updateProfile(User $user, array $data)
deleteAccount(User $user)
getStorageUsage(User $user)
checkQuotaAvailable(User $user, int $bytes)
```

#### Day 17-18: User Endpoints & Validation
- [ ] `GET /api/users/me` - Get current user profile
- [ ] `PUT /api/users/me` - Update profile
- [ ] `DELETE /api/users/me` - Delete account
- [ ] Request/Response formatting
- [ ] Validation rules implementation

**Request Validation:**
```
GET /api/users/me: 
  - Requires authentication

PUT /api/users/me:
  - username: string, unique, max:100
  - password: string, min:12 (optional)
  - quota_bytes: integer (admin only)

DELETE /api/users/me:
  - Requires password confirmation
  - Soft/Hard delete strategy
```

#### Day 19-21: Testing & Error Handling
- [ ] UserControllerTest (8+ test cases)
- [ ] Setup standard error response format
- [ ] Global exception handler
- [ ] Test error cases (404, 403, 422, 500)

**Test Cases:**
```
✅ Get user profile authenticated
✅ Get user profile unauthenticated (401)
✅ Update profile validation
✅ Delete account with confirmation
✅ Delete account without auth (401)
✅ Delete non-existent user (404)
```

**Deliverable (Week 1-3):**
```
authentication/ module complete
user-management/ module 70% complete
Tests: 20+ test cases
Git commits: Clear & atomic
```

---

## PHASE 2: Core Development (Days 31-60)

### Week 4: File Management Infrastructure

**Goal:** Upload, storage, retrieval system

#### Day 22-24: File Service & Storage Configuration
- [ ] Setup Laravel Storage configuration
- [ ] Create `FileService` with file operations
- [ ] Create `FileRepository` 
- [ ] Implement file validation (mime type, size)
- [ ] Setup file storage path strategy (UUID-based)

**FileService Methods:**
```php
uploadFile(UploadedFile $file, User $user): File
getFile(File $file, User $user): UploadedFile
deleteFile(File $file, User $user, bool $soft = true): bool
restoreFile(File $file, User $user): bool
listUserFiles(User $user, array $filters): Collection
```

#### Day 25-26: File Upload Endpoints
- [ ] `POST /api/files` - Upload file with validation
- [ ] `GET /api/files` - List files with pagination
- [ ] `GET /api/files/{id}` - Download file
- [ ] `DELETE /api/files/{id}` - Soft delete
- [ ] `POST /api/files/{id}/restore` - Restore deleted file

**Upload Validation:**
```
- Max file size: 50MB
- Allowed types: pdf, doc, docx, txt, xls, xlsx, jpg, png
- User quota check
- Virus scan (async job)
- File path traversal protection
```

#### Day 27-28: File Testing & Soft Deletes
- [ ] FileControllerTest (10+ test cases)
- [ ] Test upload validation
- [ ] Test quota enforcement
- [ ] Test soft delete & restore
- [ ] Test pagination & filtering
- [ ] Verify SoftDeletes trait behavior

**Test Cases:**
```
✅ Upload valid file
✅ Upload exceeds size limit (413)
✅ Upload invalid file type (422)
✅ Upload exceeds quota (413)
✅ List files with pagination
✅ Filter by created_at date
✅ Sort by filename
✅ Soft delete file
✅ Restore soft-deleted file
✅ Access deleted file (404)
```

### Week 5: File Sharing System

**Goal:** Share files with other users with permission control

#### Day 29-31: File Sharing Service
- [ ] Create `FileShareService`
- [ ] Create `FileShareRepository`
- [ ] Implement permission levels (view, download, edit)
- [ ] Add shared files to file query

**FileShareService Methods:**
```php
shareFile(File $file, User $sharedWith, string $permission): FileShare
revokeShare(FileShare $share, User $owner): bool
listSharedFiles(User $user): Collection
updateSharePermission(FileShare $share, string $permission): FileShare
```

#### Day 32-34: File Sharing Endpoints
- [ ] `POST /api/files/{id}/share` - Share with user
- [ ] `DELETE /api/shares/{id}` - Revoke share
- [ ] `PUT /api/shares/{id}` - Update permissions
- [ ] `GET /api/files/shared-with-me` - List received shares

**Sharing Permissions:**
```
view: Can view file details + download
download: Same as view
edit: Can view, download, and update file metadata (future)
```

#### Day 35: File Sharing Tests
- [ ] ShareControllerTest (8+ test cases)
- [ ] Test share creation
- [ ] Test permission levels
- [ ] Test share revocation
- [ ] Test authorization (prevent sharing with self, etc)

**Test Cases:**
```
✅ Share file with valid user
✅ Share with non-existent user (404)
✅ Share with self (422)
✅ Share already-shared file (409)
✅ Revoke share
✅ List received shares
✅ Revoke others' shares (403)
```

### Week 6: Upload Sessions & Async Processing

**Goal:** Temporary file lifecycle + Background job foundation

#### Day 36-38: Upload Sessions Implementation
- [ ] Create `UploadSessionService`
- [ ] Implement session creation with expiration
- [ ] Create session confirmation flow
- [ ] Setup temporary file cleanup

**Upload Session Workflow:**
```
1. POST /api/upload-session → UUID + temp path
2. Client uploads to temp location
3. POST /api/upload-session/{id}/confirm → Move to permanent
4. Scheduler cleans expired sessions hourly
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
- [ ] `POST /api/reports` - Queue report generation
- [ ] `GET /api/reports/{id}` - Get report status
- [ ] `GET /api/reports/{id}/download` - Download report
- [ ] ReportControllerTest
- [ ] ReportJobTest

**Test Cases:**
```
✅ Generate report (202 Accepted)
✅ Poll report status
✅ Report transitions: PENDING → PROCESSING → DONE
✅ Report error handling (FAILED status)
✅ Download completed report
✅ Download pending report (202 response)
✅ Rate limit report generation (429)
```

### Week 7: Scheduler & Security Hardening

**Goal:** Automated cleanup + OWASP security implementation

#### Day 43-45: Scheduler Tasks
- [ ] Create `CleanupExpiredUploadsCommand`
- [ ] Create `CleanupExpiredReportsCommand`
- [ ] Register in `app/Console/Kernel.php`
- [ ] Test scheduler execution

**Scheduled Tasks:**
```php
// Hourly: Clean expired upload sessions
Schedule::command('cleanup:upload-sessions')->hourly();

// Daily: Clean old reports (>30 days)
Schedule::command('cleanup:reports')->dailyAt('02:00');

// Every 5 minutes: Process stuck jobs
Schedule::command('queue:retry')->everyFiveMinutes();
```

#### Day 46-47: Rate Limiting & CORS (React Frontend Ready)
- [ ] Implement throttle middleware per endpoint
- [ ] Configure CORS headers ใน `config/cors.php` ให้รองรับ React App Origin
- [ ] Setup API rate limiting config
- [ ] Test rate limit headers
- [ ] กำหนด `allowed_origins` สำหรับ `http://localhost:5173` (Vite dev) + production domain
- [ ] กำหนด `supports_credentials: true` เพื่อรองรับ JWT Bearer token
- [ ] Exclude CSRF middleware สำหรับ `/api/*` routes (ใช้ JWT แทน)
- [ ] เพิ่ม throttle พิเศษสำหรับ polling: `throttle:120,1` สำหรับ `GET /api/reports/{id}`

**CORS Configuration (config/cors.php):**
```php
return [
    'paths' => ['api/*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => [
        env('FRONTEND_URL', 'http://localhost:5173'), // Vite dev server
    ],
    'allowed_headers' => ['*'],
    'exposed_headers' => ['X-RateLimit-Remaining', 'X-RateLimit-Limit'],
    'max_age' => 0,
    'supports_credentials' => true,
];
```

**Rate Limiting Strategy:**
```
Login: 5 attempts/5 minutes
File upload: 10/hour
Report generation: 3/hour
Report polling: 120/minute (ผ่อนปรนเพื่อรองรับ 5s polling)
General API: 60/minute
```

#### Day 48: OWASP Security Implementation
- [ ] Input validation (all endpoints)
- [ ] SQL injection prevention verification (Eloquent)
- [ ] CSRF token handling (if using sessions)
- [ ] XSS prevention (JSON encoding)
- [ ] Secure headers (X-Frame-Options, etc)

**Security Middleware Stack:**
```php
// In app/Http/Kernel.php
'web' => [
    \App\Http\Middleware\EncryptCookies::class,
    \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class,
    ...
],
'api' => [
    'throttle:60,1',
    \App\Http\Middleware\JwtAuth::class,
    \App\Http\Middleware\ValidateInput::class,
],
```

**Deliverable (Week 4-7):**
```
File management: 100% complete
File sharing: 100% complete
Upload sessions: 100% complete
Background jobs: 100% complete
Scheduler: 100% complete
CORS config: React-ready
Tests: 50+ test cases
Security hardening: OWASP checklist 80%+
Backend API: Fully functional, ready for frontend integration
```

---

## PHASE 3: Frontend, Production & Polish (Days 61-90)

> **สิ่งที่เปลี่ยนจาก v1:** เพิ่ม Frontend Architecture (PRP Section 9) เข้ามาใน Phase 3
> โดยปรับโครงสร้าง Week ให้รองรับทั้ง React UI, Backend Testing, Deployment ครบจบ

### Week 8: Testing & Code Quality

**Goal:** Comprehensive test coverage + code quality standards (Backend)

#### Day 49-51: Unit Testing Completion
- [ ] Cover all services with unit tests
- [ ] Cover all repositories with tests
- [ ] Mock external dependencies
- [ ] Achieve 70%+ code coverage
- [ ] เพิ่ม test สำหรับ module ที่ขาด: `ShareControllerTest`, `UploadSessionTest`, `UserControllerTest`

**Test Files to Create (100+ tests target):**
```
tests/Unit/
  ├── Services/FileServiceTest.php        (4+ tests)
  ├── Services/UserServiceTest.php        (3+ tests)
  ├── Services/AuthServiceTest.php        (3+ tests)
  ├── Services/FileShareServiceTest.php   (4+ tests)
  ├── Repositories/FileRepositoryTest.php (3+ tests)
  ├── Models/UserTest.php                 (2+ tests)
  └── Jobs/GenerateReportJobTest.php      (2+ tests)

tests/Feature/
  ├── Auth/AuthControllerTest.php         (6+ tests)
  ├── Users/UserControllerTest.php        (6+ tests)
  ├── Files/FileControllerTest.php        (10+ tests)
  ├── Sharing/ShareControllerTest.php     (8+ tests)
  ├── Reports/ReportControllerTest.php    (8+ tests)
  ├── UploadSession/UploadSessionTest.php (5+ tests)
  └── Integration/ApiIntegrationTest.php  (5+ tests)
```

#### Day 52-53: Code Quality & Standards
- [ ] Setup Laravel Pint (code formatting)
- [ ] Setup PHPStan (static analysis)
- [ ] Setup PHPUnit coverage reporting
- [ ] Fix code style issues
- [ ] ตรวจสอบ composite indexes ว่าตรงกับ actual query patterns

**Code Quality Commands:**
```bash
# Format code
./vendor/bin/pint

# Static analysis
./vendor/bin/phpstan analyse app --level=6

# Run tests with coverage
php artisan test --coverage

# Target: 70%+ lines covered, 100+ passing tests
```

#### Day 54: Performance Testing (Backend)
- [ ] Load test API endpoints
- [ ] Database query optimization (ตรวจ composite indexes ทำงานถูกต้อง)
- [ ] N+1 query prevention (eager loading)
- [ ] Cache strategy implementation

**Performance Targets:**
```
GET /api/files: <200ms (uses idx_user_deleted_created composite index)
POST /api/files: <2s (for upload)
GET /api/reports/{id}: <100ms (polling-optimized)
Report generation: <120s
Query optimization: <3 DB queries per endpoint
```

### Week 9: Frontend Architecture & React Setup ⚡ NEW

**Goal:** สร้าง React frontend project พร้อมเชื่อมต่อ Backend API ตาม PRP Section 9

#### Day 55-56: React Project Scaffolding
- [ ] `npm create vite@latest frontend -- --template react` (หรือ react-ts)
- [ ] Install dependencies: Axios, Tailwind CSS, React Router
- [ ] Setup Tailwind CSS configuration
- [ ] สร้าง folder structure ตาม PRP Section 9.6:

**React Project Structure:**
```
frontend/
├── src/
│   ├── components/
│   │   ├── LoginForm.jsx
│   │   ├── FileUploader.jsx
│   │   ├── FileList.jsx
│   │   ├── ShareModal.jsx
│   │   └── ReportPanel.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useFileUpload.js
│   │   └── useReportPolling.js
│   ├── services/
│   │   └── apiClient.js          (Axios instance + interceptors)
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── FilesPage.jsx
│   │   └── ReportsPage.jsx
│   └── context/
│       └── AuthContext.jsx
├── package.json
├── tailwind.config.js
└── vite.config.js
```

#### Day 57-58: API Client & Authentication UI
- [ ] สร้าง Axios instance (`apiClient.js`) พร้อม `baseURL` ชี้ไป Laravel API
- [ ] Implement **Axios Interceptors** ตาม PRP Section 9.1:
  - Request interceptor: แนบ JWT Token (`Authorization: Bearer <token>`) ทุก request
  - Response interceptor: ดักจับ 401 → redirect ไป Login page
- [ ] สร้าง `AuthContext` สำหรับจัดการ login state
- [ ] สร้าง `LoginForm` component + `LoginPage`
- [ ] เชื่อมต่อ `POST /api/login` และ `POST /api/register`
- [ ] เก็บ token ใน localStorage/sessionStorage

**Axios Interceptor Example:**
```javascript
// src/services/apiClient.js
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Request: Auto-attach JWT
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response: Handle 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

#### Day 59-60: File Management UI
- [ ] สร้าง `FileUploader` component (drag & drop / file input)
- [ ] สร้าง `FileList` component (ดึงจาก `GET /api/files` + pagination)
- [ ] สร้าง `ShareModal` component (เชื่อมต่อ `POST /api/files/{id}/share`)
- [ ] สร้าง `DashboardPage` แสดง storage usage (`GET /api/users/me`)
- [ ] สร้าง `FilesPage` รวม FileUploader + FileList + ShareModal

### Week 10: Async UI & Report Polling ⚡ NEW

**Goal:** Implement Report Generation UI พร้อม Async Polling ตาม PRP Section 9.2-9.4

#### Day 61-62: Report Panel & State Management
- [ ] สร้าง `ReportPanel` component พร้อม 5 UI States ตาม PRP Section 9.3:

**UI State Machine:**
```
┌────────┐   Click "Generate"   ┌─────────┐   API 202 OK   ┌──────────┐
│  IDLE  ├─────────────────────►│ LOADING ├──────────────►│ POLLING  │
└────────┘                      └─────────┘               └────┬─────┘
    ▲                                                          │
    │            ┌──────────┐   Status: DONE    ┌──────────┐   │
    │◄───────────┤  ERROR   │◄──── FAILED ──────┤ POLLING  ├───┤
    │            └──────────┘                   └────┬─────┘   │
    │                                                │         │
    │            ┌──────────┐   Status: DONE         │         │
    └────────────┤ SUCCESS  │◄───────────────────────┘         │
                 └──────────┘   Show Download Button            │
                                                               │
                              setInterval(5s) ◄────────────────┘
```

- **IDLE:** แสดงปุ่ม "Generate Report"
- **LOADING:** แสดง "Generating... ⏳" + Disable ปุ่ม (ป้องกัน Double Submit)
- **POLLING:** ใช้ `setInterval` ยิง `GET /api/reports/{id}` ทุก 5 วินาที
- **SUCCESS:** แสดงปุ่ม "Download Report"
- **ERROR:** แสดง Toast Notification + กลับไป IDLE

#### Day 63-64: Report Polling Hook Implementation
- [ ] สร้าง `useReportPolling` custom hook

**useReportPolling Hook:**
```javascript
// src/hooks/useReportPolling.js
import { useState, useEffect, useRef } from 'react';
import apiClient from '../services/apiClient';

export function useReportPolling() {
  const [state, setState] = useState('IDLE'); // IDLE | LOADING | POLLING | SUCCESS | ERROR
  const [report, setReport] = useState(null);
  const intervalRef = useRef(null);

  const generate = async () => {
    setState('LOADING');
    try {
      const { data } = await apiClient.post('/reports');
      setReport(data.data);
      setState('POLLING');
    } catch (err) {
      setState('ERROR');
    }
  };

  useEffect(() => {
    if (state === 'POLLING' && report?.id) {
      intervalRef.current = setInterval(async () => {
        try {
          const { data } = await apiClient.get(`/reports/${report.id}`);
          if (data.data.status === 'DONE') {
            setReport(data.data);
            setState('SUCCESS');
          } else if (data.data.status === 'FAILED') {
            setState('ERROR');
          }
        } catch {
          setState('ERROR');
        }
      }, 5000);
    }

    // ⚠️ CRITICAL: clearInterval เมื่อ Component Unmount หรือ state เปลี่ยน
    // ป้องกัน Memory Leak ตาม PRP Section 9.3
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state, report?.id]);

  return { state, report, generate };
}
```

- [ ] ทำ `clearInterval` ทุกครั้งเมื่อ Component Unmount (Memory Leak Prevention)
- [ ] Implement idempotency: ถ้ามี PENDING/PROCESSING report อยู่ → return report ID เดิม
- [ ] สร้าง `ReportsPage` รวม ReportPanel + download link

#### Day 65-66: Frontend Testing & Integration Verification
- [ ] ทดสอบ end-to-end flow: Login → Upload → Share → Generate Report → Poll → Download
- [ ] ทดสอบ error handling: 401 redirect, 413 quota exceeded, 429 rate limit
- [ ] ทดสอบ polling cleanup เมื่อเปลี่ยนหน้า (no memory leaks)
- [ ] ตรวจสอบ CORS ทำงานถูกต้องระหว่าง Vite dev server ↔ Laravel API
- [ ] Responsive UI test (mobile + desktop)

**Frontend Integration Test Checklist:**
```
✅ Login → ได้ token → เก็บใน localStorage
✅ Axios interceptor แนบ token อัตโนมัติ
✅ 401 response → redirect ไป /login
✅ Upload file → แสดงใน FileList
✅ Share file → แสดง ShareModal + POST สำเร็จ
✅ Generate report → polling ทุก 5s → download เมื่อ DONE
✅ Double-click prevention (LOADING state disable button)
✅ Component unmount → clearInterval (no memory leak)
✅ Quota exceeded → แสดง error message
```

### Week 11: Deployment, Documentation & DevOps

**Goal:** Production-ready deployment + comprehensive documentation

#### Day 67-68: Docker Setup (Backend + Frontend)
- [ ] Create Dockerfile for PHP app
- [ ] Create Dockerfile for React frontend (Nginx serve build)
- [ ] Create docker-compose.yml (app + frontend + db + redis)
- [ ] Setup .dockerignore
- [ ] Test local Docker build
- [ ] Document Docker commands

**docker-compose.yml:**
```yaml
services:
  app:
    build: ./backend
    ports: ["8000:8000"]
    depends_on: [db, redis]
  
  frontend:
    build: ./frontend
    ports: ["3000:80"]
    depends_on: [app]
  
  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: workspace
  
  redis:
    image: redis:7-alpine
```

#### Day 69-70: Documentation & API Spec
- [ ] Comprehensive README.md (Backend + Frontend setup)
- [ ] Install Laravel Swagger/OpenAPI documentation
- [ ] Document all 40+ API endpoints with examples
- [ ] Generate interactive API documentation
- [ ] Frontend README with component documentation

**Documentation Structure:**
```
docs/api/
  ├── authentication.md
  ├── users.md
  ├── files.md
  ├── sharing.md
  ├── reports.md
  ├── upload-sessions.md
  └── errors.md

frontend/README.md         (Component docs + setup)
public/api/openapi.json
public/docs/swagger-ui.html
```

**README Sections:**
```
1. Project Overview
2. Technology Stack (Laravel + React + Tailwind)
3. Features
4. Architecture (Backend API + Frontend SPA)
5. Installation (Backend + Frontend)
6. Configuration (CORS, JWT, API URL)
7. Running Tests
8. API Documentation
9. Frontend Component Guide
10. Deployment (Docker)
11. Troubleshooting
```

#### Day 71-72: Security Hardening & Environment Config
- [ ] Run security audit (Composer audit + npm audit)
- [ ] Verify OWASP compliance
- [ ] Setup HTTPS/SSL
- [ ] Configure security headers
- [ ] Create production .env template
- [ ] Setup environment-specific configs for both backend + frontend

**Security Checklist (Backend + Frontend):**
```
Backend:
  ✅ No secrets in .env.example
  ✅ Password validation enforced
  ✅ SQL injection prevention verified
  ✅ Rate limiting configured
  ✅ CORS restricted to frontend domain only
  ✅ File upload validation complete
  ✅ Error logging configured
  ✅ Audit logs for sensitive actions

Frontend:
  ✅ JWT stored securely (not in cookies)
  ✅ 401 auto-redirect implemented
  ✅ No sensitive data in client-side code
  ✅ Environment variables via VITE_* prefix
  ✅ XSS prevention (React auto-escapes)
  ✅ Double-submit prevention on all forms
```

### Week 12: Final Polish & Submission

**Goal:** Portfolio-ready project submission (Full-stack)

#### Day 73-74: Beta Testing & Bug Fixes
- [ ] Manual end-to-end testing (Frontend ↔ Backend)
- [ ] API testing with Postman/Insomnia
- [ ] Test all error cases
- [ ] Performance benchmarks
- [ ] Fix bugs discovered

**Beta Testing Checklist (Full-stack):**
```
Authentication flow (Frontend → Backend):
  ✅ Register → Login → Get token → UI redirects to Dashboard
  
File operations (React UI):
  ✅ Upload → FileList updates → Download → Delete → Restore
  
Sharing (ShareModal):
  ✅ Share → Recipient sees in shared-with-me → Revoke
  
Reports (Async Polling Flow):
  ✅ Click Generate → LOADING state → POLLING every 5s → SUCCESS → Download
  ✅ Component unmount during polling → no memory leak
  ✅ FAILED status → ERROR toast → return to IDLE
  
Error scenarios:
  ✅ Invalid input → Validation errors in UI
  ✅ Duplicate email → Conflict error toast
  ✅ Quota exceeded → 413 error message
  ✅ Rate limit → 429 error + retry message
  ✅ Token expired → 401 → auto-redirect to login
  ✅ Database error → 500 with logging
```

#### Day 75-76: Performance Optimization & Code Review
- [ ] Database query optimization (verify composite indexes)
- [ ] Caching strategy implementation (Redis)
- [ ] Frontend bundle optimization (Vite build analysis)
- [ ] Self-review all code (Backend + Frontend)
- [ ] Refactor duplicated code
- [ ] Performance report

**Optimization Targets:**
```
Backend API Response times:
  GET /api/files: <150ms (composite index: idx_user_deleted_created)
  POST /api/files/share: <100ms
  GET /api/reports/{id}: <50ms (polling-optimized, composite index: idx_user_status_created)

Database:
  Max 3 queries per endpoint
  Eager loading implemented
  Composite indexes verified via EXPLAIN

Caching:
  User profile cache: 1 hour
  File list cache: 5 minutes
  Report status: 30 seconds

Frontend:
  Initial load: <2s (Vite optimized build)
  Bundle size: <500KB gzipped
  Polling interval: 5s (configurable)
```

#### Day 77-78: Resume & Portfolio Update
- [ ] Create project summary (250 words)
- [ ] Prepare interview talking points
- [ ] Document key achievements
- [ ] Prepare demo script (5 min) — รวม frontend demo
- [ ] Create before/after comparison

**Portfolio Highlights:**
```
Technical Achievements:
1. JWT authentication system with refresh token flow
2. Multi-user file sharing with permission control
3. Async report generation with queue system + React polling UI
4. OWASP-compliant security implementation
5. 70%+ code coverage with 100+ automated tests
6. React frontend with Axios interceptors + Tailwind CSS
7. Async polling state management (IDLE→LOADING→POLLING→SUCCESS/ERROR)

Architectural Decisions:
1. Decoupled Architecture: Laravel API + React SPA (Vite)
2. Service layer for business logic separation
3. Repository pattern for data access
4. Queue-based background processing
5. Transaction management for data consistency
6. Soft deletes for audit trail
7. Composite indexes optimized for actual query patterns

Production-Ready Features:
1. Rate limiting & throttling (including polling-specific limits)
2. Error handling & logging (standardized error codes)
3. Database migrations & seeders (with integrity constraints)
4. Docker containerization (Backend + Frontend + DB + Redis)
5. Comprehensive API documentation (OpenAPI/Swagger)
6. CORS configured for React frontend
7. Memory leak prevention in polling UI
```

#### Day 79-80: Interview Preparation
- [ ] Prepare system design explanation (Full-stack)
- [ ] Practice code walkthrough (Backend + Frontend)
- [ ] Prepare for technical questions
- [ ] Document architectural decisions
- [ ] Create decision matrix for key choices

**Interview Questions to Prepare:**
```
Backend:
1. "Walk me through your authentication flow"
   → Explain JWT, token refresh, Axios interceptors auto-attach

2. "How did you handle file upload validation?"
   → Discuss security, quota, mime type validation, CHECK constraints

3. "How does the report generation work asynchronously?"
   → Explain queue, jobs, polling mechanism, idempotency

4. "How did you ensure security?"
   → OWASP mapping, SQL injection prevention, CORS for React

5. "How would you scale this system?"
   → Database replication, caching layers, microservices

6. "Explain your database index strategy"
   → Composite indexes, covering indexes, EXPLAIN analysis
   → idx_user_deleted_created สำหรับ file listing
   → idx_user_status_created สำหรับ report idempotency

Frontend:
7. "Why did you choose polling over WebSockets?"
   → Simplicity, browser compatibility, suitable for low-frequency updates
   → Future upgrade path: Laravel Reverb/Pusher for real-time

8. "How do you prevent memory leaks in React polling?"
   → clearInterval in useEffect cleanup, state machine approach

9. "How does your Axios interceptor handle token expiration?"
   → 401 response → clear token → redirect to login
   → Prevents cascading failed API calls

10. "What's your state management approach?"
    → React Context for auth, local state for UI, custom hooks for async logic
    → No Redux overhead — right-sized solution
```

#### Day 81-90: Project Launch & Feedback Loop

**Day 81-82: Final Quality Check**
- [ ] Run full test suite — Backend: 100+ tests, all pass
- [ ] Run frontend integration tests
- [ ] Security audit final pass (Composer audit + npm audit)
- [ ] Performance benchmarks final pass
- [ ] Deploy to staging environment (Docker)
- [ ] Final smoke tests (full-stack)

**Day 83-84: Go Live**
- [ ] Deploy to production (Backend + Frontend)
- [ ] Monitor for errors
- [ ] Collect metrics
- [ ] Document deployment process
- [ ] Create runbook for operations

**Day 85-87: Case Study & Blog Post (Optional)**
- [ ] Write technical blog post about full-stack system
- [ ] Create architecture deep-dive (Decoupled Backend + React SPA)
- [ ] Document lessons learned (polling vs WebSocket decision)
- [ ] Share on LinkedIn/Medium
- [ ] Prepare for technical discussions

**Day 88-90: Buffer & Polish**
- [ ] Fix any discovered issues
- [ ] Update documentation (Backend + Frontend)
- [ ] Prepare final demo (5 min full-stack walkthrough)
- [ ] Get ready for job interviews
- [ ] Celebrate! 🎉

---

## Deliverables Summary

### End of Phase 1 (Day 30)
```
✅ Project scaffold with Laravel 11
✅ Database design & migrations (with composite indexes + CHECK constraints)
✅ JWT authentication complete
✅ User management basic
✅ CORS config placeholder for React frontend
✅ 20+ passing tests
✅ GitHub repo with clear commits
```

### End of Phase 2 (Day 60)
```
✅ File management complete (40+ API endpoints)
✅ File sharing system complete
✅ Upload sessions complete
✅ Background jobs complete
✅ Scheduler tasks complete
✅ CORS fully configured for React
✅ Report idempotency implemented
✅ 50+ passing tests
✅ All API endpoints functional & ready for frontend
✅ Basic documentation
```

### End of Phase 3 (Day 90)
```
✅ 70%+ code coverage, 100+ passing tests
✅ OWASP security checklist ✅ (Backend + Frontend)
✅ React frontend complete (Vite + Tailwind CSS)
✅ Axios interceptors (JWT auto-attach + 401 redirect)
✅ Async polling UI (Report: IDLE→LOADING→POLLING→SUCCESS/ERROR)
✅ Memory leak prevention (clearInterval on unmount)
✅ Docker setup complete (Backend + Frontend + DB + Redis)
✅ Production-ready deployment
✅ Comprehensive documentation (OpenAPI + Frontend component guide)
✅ Performance benchmarks (composite indexes verified)
✅ Interview-ready full-stack portfolio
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
- [Laravel Documentation](https://laravel.com/docs)
- [JWT Authentication Best Practices](https://auth0.com/docs)
- OWASP Top 10

**Week 3-4:**
- Laravel Service Container
- Repository Pattern
- Database Design & Index Optimization

**Week 5-6:**
- Queue & Background Jobs
- Event-Driven Architecture
- Testing Strategies

**Week 7-8:**
- Security Testing
- Performance Optimization
- DevOps Basics

**Week 9-10 (Frontend):**
- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Axios Interceptors](https://axios-http.com/docs/interceptors)
- React Hooks (useEffect cleanup, custom hooks)
- State Machine patterns for async UI

**Week 11-12:**
- Docker & Containerization
- API Documentation (OpenAPI/Swagger)
- Deployment Strategies
- Interview Preparation (Full-stack)
- System Design Discussions

---

## Success Metrics

### Technical Metrics
```
✅ 70%+ unit test coverage (100+ tests)
✅ All 40+ API endpoints documented
✅ <200ms API response time
✅ Zero security vulnerabilities
✅ Clean, maintainable code
✅ Composite indexes optimized for query patterns
```

### Portfolio Metrics
```
✅ 100+ GitHub commits
✅ Clear project history
✅ Production-ready documentation
✅ Deployment infrastructure (Docker)
✅ Interview-ready demo
✅ Full-stack: Laravel API + React SPA
```

### Career Metrics
```
✅ Can explain every design decision (Backend + Frontend)
✅ Can estimate task complexity accurately
✅ Can identify and fix performance issues
✅ Can lead technical discussions
✅ Can mentor junior developers
✅ Can explain polling vs WebSocket tradeoffs
✅ Can demonstrate async UI state management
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

❌ **Pitfall 7:** Building frontend without stable backend API
✅ **Solution:** Complete all API endpoints (Phase 2) before starting React (Phase 3)

❌ **Pitfall 8:** Forgetting to cleanup polling intervals in React
✅ **Solution:** Always use `useEffect` cleanup function with `clearInterval` — test by navigating away during polling

❌ **Pitfall 9:** Hard-coding API URLs in frontend
✅ **Solution:** Use `import.meta.env.VITE_API_URL` for all API endpoints

---

## Contingency Plans

### If Behind Schedule
- Cut optional features (Redis caching, Swagger UI)
- Focus on core 4 backend modules first
- Use minimal React UI (functional but not polished)
- Extend Phase 2 by 1 week, compress frontend to essentials
- Skip Docker if needed — deploy manually

### If Ahead of Schedule
- Add Redis caching layer
- Implement API rate limiting with Redis
- Add Swagger/OpenAPI interactive docs
- Add Docker + Kubernetes manifests
- Upgrade polling to WebSockets (Laravel Reverb/Pusher) — PRP Section 9.5
- Write technical blog posts
- Add dark mode to React UI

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
6. **Finish backend API before starting frontend** (Phase 2 → Phase 3 dependency)
7. **Always cleanup intervals/subscriptions** in React (prevent memory leaks)

**Success Probability:** 95% if you follow this plan strictly

**Job Interview Readiness:** Day 90 → Ready for Senior Backend Developer interviews + Full-stack demo

**Alignment:** This roadmap is synced with **PRP-Analysis.md v2** (Sections 1-9) including:
- Section 2: Enhanced Database Design (composite indexes + integrity rules)
- Section 3: Full OpenAPI Spec (40+ endpoints, 6 modules)
- Section 9: Frontend Architecture & UI Integration (React + Async Polling)

Good luck! 🚀
