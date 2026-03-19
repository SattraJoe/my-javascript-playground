## Plan: Enhanced PRP-Analysis.md for laravel-project-docs

**TL;DR:** สร้างไฟล์ PRP-Analysis.md ใหม่ที่สมบูรณ์ 100% โดยรวมทุก Section (1-9) ปรับปรุงจากต้นฉบับเดิม + เพิ่ม Section 9 Frontend Architecture ตามที่ให้มา พร้อมเพิ่ม endpoint ที่ขาด (Users, Sharing, Upload Sessions), index strategy ที่ครอบคลุม, constraints เพิ่มเติม และ Summary table ที่อัปเดตรวม Frontend UI เป็น category ใหม่

---

**Steps**

1. **สร้างไฟล์ใหม่** ที่ `code-exercise/docs/laravel-project-docs/PRP-Analysis.md` — โฟลเดอร์ว่างอยู่แล้ว ไม่ต้องลบอะไร

2. **Section 1: PRP Evaluation** — คัดลอกจาก `PRP-Analysis.md` ปรับปรุง:
   - เพิ่ม Gap 5: **Frontend/UI Integration Missing** (ไม่มี client-side architecture, async UX flow, polling strategy)
   - อัปเดตคะแนน Testing Requirements → 8/10 (เพราะตอนนี้มี detailed strategy แล้ว)
   - เพิ่มหมายเหตุว่า Gap 1-4 ได้รับการแก้ไขแล้วในเอกสารนี้

3. **Section 2: Database Design** — ปรับปรุงจากเดิมให้ 100%:
   - **ER Diagram** — คงเดิม + เพิ่ม `reports` relationship กลับไป `users` (1:N) ให้ชัดเจนใน diagram
   - **DDL Enhancement สำหรับทุกตาราง:**
     - `users`: เพิ่ม `CONSTRAINT chk_used_le_quota CHECK (used_bytes <= quota_bytes)` เพื่อป้องกัน data inconsistency
     - `files`: เพิ่ม composite index `idx_user_deleted_created (user_id, deleted_at, created_at)` (covering index สำหรับ file listing query ที่ filter soft delete + sort by date), เพิ่ม `CONSTRAINT chk_size_positive CHECK (size > 0)`
     - `file_shares`: เพิ่ม composite index `idx_shared_user_permission (shared_with_user_id, permission)` สำหรับ "shared-with-me" query
     - `upload_sessions`: เพิ่ม composite index `idx_status_expires (status, expires_at)` สำหรับ cleanup job query, เพิ่ม `CONSTRAINT chk_file_size_positive CHECK (file_size > 0)`
     - `reports`: เพิ่ม composite index `idx_user_status_created (user_id, status, created_at)` สำหรับ idempotency check (ตรวจว่า user มี PENDING/PROCESSING report อยู่ไหม)
   - **เพิ่ม subsection 2.3: Index Strategy Summary** — ตาราง mapping ระหว่าง Query Pattern → Index ที่ใช้ → Reasoning (เช่น "List user's files with soft-delete filter" → `idx_user_deleted_created` → "Covering index eliminates table lookup for most file list queries")
   - **เพิ่ม subsection 2.4: Data Integrity Rules** — สรุป CHECK constraints, UNIQUE constraints, FK cascade rules ทั้งหมดในตารางเดียว
   - **เพิ่ม subsection 2.5: Migration File Naming Convention** — `YYYY_MM_DD_HHMMSS_create_xxx_table.php` พร้อม migration order (users → files → file_shares → upload_sessions → reports)

4. **Section 3: OpenAPI Specification** — เพิ่มให้ครบ 100% โดยรวม endpoint จาก `AI-Context-Pack.md`:
   - **3.1 Authentication** — คงเดิม (register, login) + เพิ่ม `POST /api/logout` และ `POST /api/refresh`
   - **3.2 Users** — เพิ่ม section ใหม่ทั้งหมด:
     - `GET /api/users/me` — response รวม `quota_bytes`, `used_bytes`, `remaining_bytes`, `percentage_used`
     - `PUT /api/users/me` — request/response + validation rules (username max 100, unique)
     - `DELETE /api/users/me` — cascade behavior description
   - **3.3 File Management** — คงเดิม + เพิ่ม `GET /api/files/{id}` (single file detail)
   - **3.4 File Sharing** — เพิ่ม section ใหม่ทั้งหมด:
     - `POST /api/files/{id}/share` — request/response + validation (prevent share with self, check file ownership)
     - `DELETE /api/shares/{id}` — owner or recipient can revoke
     - `GET /api/files/shared-with-me` — paginated list with `meta`
   - **3.5 Upload Sessions** — เพิ่ม section ใหม่ทั้งหมด:
     - `POST /api/upload-session` — สร้าง session ใหม่ (UUID-based)
     - `POST /api/upload-session/{id}/confirm` — confirm + create final file record
   - **3.6 Reports** — คงเดิม + เพิ่ม idempotency behavior description (return existing report ID if PENDING/PROCESSING exists)

5. **Section 4: Security** — คงเดิม + minor enhancements:
   - เพิ่ม CORS config example สำหรับ React frontend (`config/cors.php` — allowed_origins, allowed_methods, supports_credentials)
   - เพิ่ม CSRF note: API uses JWT so CSRF middleware is excluded for `/api/*` routes

6. **Section 5: Error Handling** — คงเดิม (ครบแล้ว)

7. **Section 6: Testing Strategy** — ปรับปรุง:
   - เพิ่ม test examples สำหรับ module ที่ขาด: `ShareControllerTest`, `UploadSessionTest`, `UserControllerTest`
   - เพิ่ม test count target: 100+ tests total (ตาม 90-day roadmap)

8. **Section 7: Deployment & DevOps** — คงเดิม

9. **Section 8: Code Examples** — คงเดิม + เพิ่ม:
   - Axios Interceptor example (JS code) สำหรับ JWT auto-attach + 401 redirect
   - React polling hook example (`useReportPolling`) pseudocode

10. **Section 9: Frontend Architecture & UI Integration** — เพิ่มใหม่ทั้งหมดตามข้อมูลที่ให้มา:
    - **9.1 Technology Stack & Core Setup** — React (Vite), Axios, Tailwind CSS, CORS config, Axios Interceptors
    - **9.2 High-Level Async Data Flow** — ASCII diagram แสดง Report Generation flow (Client ↔ Laravel API ↔ Queue Worker ↔ DB)
    - **9.3 UI State Management** — 5 states (IDLE → LOADING → POLLING → SUCCESS/ERROR) พร้อมคำอธิบาย action แต่ละ state, memory leak prevention (`clearInterval` on unmount)
    - **9.4 API Polling & Rate Limiting Strategy** — throttle:120,1 สำหรับ polling endpoint, idempotency rule สำหรับ POST /api/reports
    - **9.5 Future Enhancements** — WebSocket upgrade path (Laravel Reverb/Pusher)
    - **9.6 React Component Structure** (เพิ่มเติมจาก user input) — suggested component tree:
      ```
      src/
      ├── components/ (LoginForm, FileUploader, FileList, ShareModal, ReportPanel)
      ├── hooks/ (useAuth, useFileUpload, useReportPolling)
      ├── services/ (apiClient.js with interceptors)
      ├── pages/ (LoginPage, DashboardPage, FilesPage, ReportsPage)
      └── context/ (AuthContext)
      ```
    - **9.7 API Client Configuration** — Axios instance setup with `baseURL`, interceptors code, token refresh flow

11. **Section 10 (Summary)** — อัปเดต Summary of Enhancements table:

    | Category | Original PRP | Enhanced v2 | Impact |
    |----------|-------------|-------------|--------|
    | Database Design | Tables only | ER + DDL + Index Strategy + Integrity Rules | 100% |
    | API Spec | 3 modules | All 6 modules (40+ endpoints) + Idempotency | 100% |
    | Security | Generic OWASP | Detailed mapping + CORS for React | ⬆️ +85% |
    | Error Handling | Missing | Complete spec | 100% |
    | Testing | Basic mention | 100+ tests target with all modules | ⬆️ +95% |
    | **Frontend UI** | **Missing** | **Full architecture + Async flow + State management** | **100%** |

12. **Next Steps** — อัปเดตให้สะท้อน implementation plan ตาม `90Day-Roadmap.md`

---

**Verification**
- ตรวจสอบว่าไฟล์ใหม่ใน `laravel-project-docs/` มีครบ Section 1-9 + Summary
- Cross-check endpoint list กับ `AI-Context-Pack.md` ว่าครบ 40+ endpoints
- ตรวจ index ทุกตัวว่า match กับ query pattern ที่ระบุ
- ตรวจ Section 9 ว่าตรงกับข้อความที่ user ให้มาทุกจุด + เพิ่มเติมส่วน 9.6-9.7

**Decisions**
- เลือกรวมทุก Section (1-9) ในไฟล์เดียวแทนแยกไฟล์ — เพื่อเป็น single-source-of-truth
- เพิ่ม `used_bytes <= quota_bytes` constraint — ป้องกัน data inconsistency ที่ application level อาจพลาด
- เพิ่ม composite indexes ตาม actual query patterns จาก API spec — ไม่ใช่ random indexes
- เพิ่ม Section 9.6-9.7 เกินจากที่ user ให้มา เพื่อให้ frontend requirement ครบ 100% (component structure + API client config)
- ใช้ภาษาไทย-อังกฤษผสมเหมือนเอกสารเดิม
