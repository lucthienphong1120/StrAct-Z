# 🧠 AI Coding Rules & Project Context - StrAct Z

This file serves as a persistent memory and rulebook for AI coding assistants working on the **StrAct Z** platform. Follow these guidelines strictly.

> [!IMPORTANT]
> **AI CORE MANDATE (BẮT BUỘC):**
> Hãy luôn đọc file `AI_RULES.md` trong thư mục gốc để nắm bắt kiến trúc dự án, các quy tắc logic vận hành, các tiêu chuẩn versioning của dự án, và file `PLAN.md` để nắm bắt tiến độ thực hiện các tính năng. Luôn tuân thủ các quy tắc trong đó khi bắt đầu phiên làm việc (session) mới và tiếp tục thực hiện các nhiệm vụ tiếp theo.
>
> **Lưu ý về vai trò các tài liệu:**
> - `README.md`: Dành cho người dùng/dev/client xem tổng quan, cách cài đặt và sử dụng cơ bản.
> - `docs/ARCHITECTURE.md`: Chỉ chứa diagram và flowchart kiến trúc hệ thống dạng Mermaid (không chứa text tài liệu).
> - `docs/HANOI_POIS.md`: Danh sách địa danh danh lam thắng cảnh Hà Nội.
> - `AI_RULES.md`: Chứa toàn bộ logic kỹ thuật chi tiết, công thức, tham số cấu hình, quy định phát triển và toàn bộ lịch sử thay đổi (detailed changelog) làm bộ nhớ cho AI assistant làm việc.
>
> Mỗi khi thay đổi một logic cốt lõi nào đó, hãy cập nhật nó vào `AI_RULES.md` để "bộ nhớ" này luôn luôn mới nhất! Đồng thời cập nhật tiến độ hoàn thành các tính năng vào `PLAN.md`, rồi thực hiện `git add`, `git commit`, `git push` để đồng bộ hóa kho mã nguồn lên GitHub immediately!


## 🎨 Theme Standards (v1.50.31+)
- **Fallback (Initial State)**: Default theme (via `:root`) uses a **Grey/Neutral** tone (`#6b7280`). This prevents the "orange flash" for VIP users before their role is identified.
- **Basic User**: Distinguished by the **Strava Orange** theme (`#fc4c02`). Applied via `document.body.classList.add('is-basic')`.
- **VIP User**: Distinguished by the **Gold/Amber** theme (`#f59e0b`). Applied via `document.body.classList.add('is-vip')`.
- **Implementation**: The role-based class is applied in `loadStats()` (dashboard.js) or `initTheme()`.
- **Design System**: Use variables like `--strava-orange`, `--gradient-primary`, and `--body-glow` instead of hardcoded hex/rgba values to ensure theme consistency.
- **Form Layout Consistency**: Settings input fields (such as 'Daily Upload Limit') must occupy the full width of their card wrapper (100% width) for layout harmony. Avoid wrapping single-input groups in `.form-row` grid templates which limits their width to 50% and causes visual mismatch.
- **Favicon Standard**: The official application favicon is the original **SVG runner emoji (`🏃`) on a transparent background**, hosted statically at `public/icons/runner.svg` and `public/favicon.svg` with cache-busting `?v=...`. Avoid adding opaque colored circle backgrounds.
- **Map Layers Standard (v3.5.1+)**: Map tiles use **OpenStreetMap** (Standard and CSS-inversion Dark Mode) and **Esri Satellite**, requiring **NO API KEY** and free from third-party watermarks. Legacy CartoDB keys (`carto_dark`, `carto_positron`, `carto_voyager`) are seamlessly aliased to OSM layers for 100% backward compatibility.
- **Frontend Cache Policy (v3.6.0+)**: Browser client-side caching is completely disabled (`no-store, no-cache, must-revalidate, max-age=0` via Express static headers). The Service Worker operates strictly in **Network-Only** mode to maintain PWA installability without storing assets in `CacheStorage`. All performance caching is centralized on the backend (Strava API 30m TTL cache, Google Fit 10m TTL cache, and in-memory GeoJSON).
- **Account Cards Layout (v3.6.0+)**: Third-party connection cards (**Strava Account** and **Google Fit Account**) are placed together in the **Right Column**, balancing the dashboard visual weight with the Left Column settings.

## 🚀 Workflow & Deployment
- **Repository**: The `StrAct-Z` workspace is a public Git repository.
  - `.gitignore` is used to exclude secrets (`.env`), data (`data/`), and database files.
- **Rules for AI Assistant**:
  - **MANDATORY**: At the start of EVERY session, the AI assistant MUST read `AI_RULES.md` and `PLAN.md` to align on project context, progress, and rules.
  - **TASK TRACKING**: Open and finished tasks live ONLY in `PLAN.md` (checklist `- [ ]` / `- [x]`). Do not create `note.md` or any other task file (`note.md` was merged into `PLAN.md` on 2026-12-11).
  - **COMMIT & PUSH**: Whenever ANY changes or updates are made, the AI assistant MUST run `git add`, `git commit` and `git push` to synchronize the repository immediately. (Lưu ý: Luôn nhớ thực hiện việc này để đồng bộ hóa mã nguồn).
  - **NO LOCAL TESTING**: Code is local, but it is **not tested locally**. Do not assume database/user data exists locally. If any database queries, real activity logs, or verification needs to be performed, **ask the user** to get or execute them on the production environment.
  - **NO SECRETS IN GIT**: Never push sensitive information, tokens, database files (`data/*.sqlite`), or credential configuration files (`.env`) to GitHub.
  - **VERSIONING**: Ensure versioning in `package.json`, `AI_RULES.md`, `PLAN.md`, and `public/index.html` is updated in sync. Additionally, when bumping the version, you **MUST** update `CACHE_NAME` in `public/sw.js` to trigger a Service Worker update and invalidate browser cache, preventing stale JavaScript code errors.
- **Production Deployment**:
  - Code is deployed to the production server via `git pull` in the SSH terminal.
  - Production runtime: `NODE_ENV=production` (auth/OAuth cookies get `Secure`), `HOST=127.0.0.1` (Node port only reachable through local Nginx), `TRUST_PROXY=loopback` (default; use `1` or a subnet list only when the proxy runs on another host).

## ⚙️ Project Logic & Calculations

### 1. Max Heart Rate (MHR)
- **Formula**: `MHR = 220 - Age`.
- **User Age**: Default is 25 (stored in DB as `user_age`).
- **Generator Integration**: Generator uses this MHR to scale intensity (Pace vs HR correlation).
- **Heart Rate Simulation (2026-11-03)**: `generateHeartRate()` in `route-engine.js` không còn dùng sóng sin cố định. Nhịp tim được tính từ:
  - Nhịp nền giữa vùng `minHR..maxHR` + chênh lệch tốc độ thực tế (đã làm mượt ~25s) + độ dốc (làm mượt ~60s).
  - Thời tiết, phong độ ngày, cardiac drift theo thời gian, dao động ngẫu nhiên mean-reverting (~150-300s) và vài cú surge ngắn không theo chu kỳ.
  - Quán tính sinh lý: tăng nhịp tau 30-45s, giảm nhịp tau 30-45s; khởi đầu từ `restingHR` và có thể hạ dần ở cuối buổi.
  - Đèn đỏ: HR giảm dần về ngưỡng nghỉ (không tụt sâu) rồi hồi phục từ từ sau khi chạy tiếp; các point `isPause` phải nằm sau point kích hoạt theo đúng thứ tự thời gian.
  - Luôn kẹp trong `[restingHR, maxHR + 15]`.

### 2. Activity Type Multipliers
- **Walking**: Distance x0.55 / Pace x1.7.
- **Running**: Distance x1.0 / Pace x1.0.
- **Cycling (Ride)**: Distance x2.3 / Pace x0.45.
- These weights are applied in `gpx-generator.js` to ensure realistic pace and duration based on the activity type.

### 3. Priority Areas, Adjacent Boosts & Scenic POIs (v1.56.0+)
- **Priority Area Weights**:
  - Home: `+20.0 (Fully) / +14.0 (Mostly) / +7.0 (Partially)`
  - Work: `+12.0 (Fully) / +7.5 (Mostly) / +3.0 (Partially)`
- **Adjacent Boost Split**:
  - Same district (the district of the last activity itself): `+2.1` boost.
  - Neighboring (adjacent) districts: `+1.4` boost.
  - If multiple last activities exist, the maximum of matching boosts is taken.
- **Free Routing & Ray-Casting (v2.2.3+)**: Logic sinh lộ trình không còn bị gò bó bởi cấu hình "Max Districts per Route" (`max_district_span`). Lộ trình chỉ dựa vào 1 quận xuất phát duy nhất (theo trọng số home/work/POI), OSRM tự do sinh đường chạy và kết quả cuối cùng sẽ được tính toán chéo bằng Ray-Casting (Point-in-Polygon ranh giới thật) để gán nhãn toàn bộ các quận đi qua thực tế.
- **Strava Visibility (v2.2.3+)**: Tích hợp cấu hình `strava_visibility` cho phép chọn Public, Private/Muted, Followers/Muted. Đối với các chế độ ẩn (Private/Followers), hoạt động sẽ được tự động Mute trên Strava (`hide_from_home: true` thông qua API `PUT /activities/{id}`) sau khi tải lên thành công.
- **Simulation Constants**: Centralized in `limits.js` (e.g. 1.5% red light stop probability, 30% weather probability).
- **Scenic Running POIs**: Prioritizes starting and routing coordinates (70% probability) near predefined scenic lakes, parks, and low-traffic running tracks in Hanoi (e.g. Hồ Hoàn Kiếm, Hồ Tây, Công viên Yên Sở, etc.) with a tight radius (150m - 450m) to generate realistic trails.

### 4. Scheduler Rules
- **Variables**: Luôn khai báo rõ ràng các biến cục bộ (ví dụ: `let stravaActivities = []`) trong hàm thực thi scheduler để tránh rò rỉ dữ liệu qua biến toàn cục giữa các lần chạy.
- **Target Date**: Tránh dùng giá trị đặc biệt phụ thuộc UI (như `'Hôm nay'`). Luôn lưu và xử lý `target_date` theo chuẩn `YYYY-MM-DD`. Nếu không có giá trị (null/undefined), fallback về `new Date().toLocaleDateString('sv-SE')` ngay tại thời điểm sử dụng để đảm bảo chính xác khi chuyển ngày (cross-midnight).
- **Custom Time**: Cờ `custom_time_enabled` bị disable sau lần thực thi đầu tiên thành công. Đảm bảo config snapshot trong bộ nhớ được cập nhật để tránh cache stale.
- **Daily Upload Limit**: Hoạt động có trạng thái `'removed'` (đã bị xóa trên Strava và soft-delete cục bộ) sẽ không bị tính vào tổng số lượng hoạt động trong ngày khi kiểm tra giới hạn upload (`totalActivitiesToday`). Điều này tránh việc người dùng test thủ công, xóa hoạt động trên Strava làm kẹt lịch chạy tự động tiếp theo.


### 5. Custom Device Names (v1.56.0)
- **VIP Accounts**: Allowed to enter any custom free-text Device Name (trimmed, max 100 characters).
- **Basic Accounts**: UI restricts custom entries, and the backend validates that their chosen device name strictly matches one of the preset choices in `limits.device_name.choices`.

### 6. Duplicate Protection (Safe Time & Rest Time)
- **Concept**: Prevents new activities from being generated too close to existing ones (already uploaded or in Strava Cloud).
- **Calculation**: Blocked intervals around each existing activity `a` = `[aStart - SafeTime - RestTime(a), aEnd + SafeTime + RestTime(a)]`. The selected random start time (and end time including new activity buffers) must fall outside these intervals.
- **Buffers Configuration**: The user can configure either, both, or none (by setting to 0):
  - **Safe Time** (`overlap_protection_minutes`): A fixed time buffer in minutes (default 30m).
  - **Rest Time** (`rest_time_percent`): A dynamic buffer calculated as a percentage of the activity's duration (default 40% of duration). Specifically, it uses the existing/uploaded activity duration for `RestTime(a)` and the new proposed activity duration for the check before `aStart`.
- **Manual vs Scheduler Draft Filtering**: For manual generation (API endpoints `/generate` or `/generate-and-upload`), the generator bypasses overlap checks with local draft activities that have not been uploaded yet (`upload_status === 'generated'`). This ensures users can regenerate local manual activities freely without conflict. However, for the Scheduler cron runner, these `generated` drafts **MUST** block to prevent overlaps across multiple auto-generated tasks generated in a single loop iteration.

### 7. Map Persistence (v1.51.5+)
- **Storage**: `map_lat`, `map_lng`, and `map_zoom` are saved in the `user_config` table whenever "Activity Areas" are saved.
- **UI Persistence**:
  - **Refresh (Global)**: Restores the last saved map view (position/zoom) and all activity areas.
  - **Reset (Global)**: Resets the map view (position/zoom) to defaults, but **PRESERVES** the saved Home and Work locations (`activity_areas`).
- **Initialization**: The map restores its last saved center and zoom level upon page load via `window.savedMapState`.

### 8. Knowledge Management
- **Read Documentation**: AI assistants MUST read the files in the `docs/` directory (e.g., `ARCHITECTURE.md`, `SETUP_GUIDE.md`) to understand the system's design and intent before proposing major architectural changes.
- **Preserve Memory**: Always update this `AI_RULES.md` file after significant logic changes.
- **Version Headers**: Do NOT update version numbers in the titles/headers/first section of `AI_RULES.md`, `docs/ARCHITECTURE.md`, or `docs/SETUP_GUIDE.md` unless there is a specific, valid issue. (Lưu ý quan trọng: các file `AI_RULES.md`, `ARCHITECTURE.md`, `SETUP_GUIDE.md` nếu không có vấn đề gì thì không cần tự ý cập nhật version vào phần đầu file).

### 9. Log Preservation (v1.50.40+)
- **Soft-Delete Only**: Never hard-delete records from the `activities` table.
- **Status Change**: 
  - If deleted locally (before upload): `upload_status = 'deleted'`.
  - If deleted from cloud (or detected missing): `upload_status = 'removed'`.
- **Reset Config**: The "Reset to Default" action ONLY resets configuration settings. It MUST NOT clear the activity history.

### 10. Target Distance Configuration (v1.57.0+)
- **Concept**: Allows users to configure a daily target distance (5-30km) under the Auto Schedule card.
- **Rules**:
  - Only active when target distance is enabled, and the last activity of the last schedule of the day is running.
  - The last schedule is determined as Schedule 1 if schedule count is 1, or Schedule 2 if schedule count is 2.
  - Strictly not applicable to manual generate actions (either from the dashboard's manual trigger buttons or API endpoints), ensuring manual runs behave normally based on the user's explicit manual inputs.
  - Computes the remaining distance by subtracting the total accumulated activity distance today (both local DB activities and Strava Cloud activities) from the target distance. Uses a 10-minute time-tolerance window to robustly deduplicate identical activities that exist in both the local SQLite DB and Strava Cloud.
  - If remaining distance is positive, it sets the generated activity's distance to the remaining distance -100m to min_distance and +100m to max_distance.
  - The generated target distance is capped between the activity type's minimum and maximum constraints, and strictly capped by the user-configured random max distance (without being affected by the activity's distance multiplier itself) to ensure valid route generation.
  - **Exact Distance Support (`min = max`)**: Hệ thống hỗ trợ cấu hình khoảng cách tối thiểu bằng khoảng cách tối đa (`min_distance_km = max_distance_km`) để tạo lộ trình với cự ly chính xác tuyệt đối. Cơ chế sinh số ngẫu nhiên (`randomInRange`) sẽ trả về chính xác khoảng cách này.
  - **VIP Limits Upgrade**: Đối với tài khoản VIP, giá trị tối đa cho phép của `min_distance_km` được nâng lên `15.0km` (ngang bằng với giới hạn tối đa `max_distance_km` của VIP) để hỗ trợ thiết lập cự ly chạy chính xác cố định (ví dụ: chạy chính xác `10km` hàng ngày). Ràng buộc chéo `min_distance_km <= max_distance_km` được kiểm tra trên cả backend (`validation.js`) và frontend (`config.js`).

### 11. Garmin FIT SDK & ANT+ Device Mapping Rules
- **Manufacturer ID**: Allocated by ANT+ Alliance to member companies. Sending the correct ID is required for Strava to display the correct brand sync logo/badge (e.g., `Zepp App` for Amazfit, `Huawei Health` for Huawei).
- **Product ID Mapping**:
  - **Garmin**: Map correct Garmin product IDs (e.g. `4376` for fēnix 7x Pro, `4315` for Forerunner 965) to let Strava match the watch directly from their database.
  - **Non-Garmin Devices**: ANT+ does not manage Product IDs in FIT SDK. To match them, leave the `product` ID `undefined` in `file_id` and `device_info` messages. Strava will automatically fallback to match the model based on the **`product_name`** string in the `device_info` message.

### 12. Time Standardization in FIT Files
- **FIT Epoch**: All timestamps in the FIT file (`time_created`, `start_time`, `timestamp`) must represent seconds elapsed since the FIT epoch (00:00:00 UTC on December 31, 1989).
- **Timezone Display**: To ensure Strava interprets the local activity timezone properly, the `activity` message needs to record the `local_timestamp` attribute. Calculated as: `local_timestamp = start_time + 7 * 3600` for UTC+7 (Vietnam).

### 13. Device Metadata Hashing
- String serial numbers (e.g. `'grmn_sn_4982_xxxxxx'`) are converted to 32-bit unsigned integers using the DJB2 hashing algorithm to comply with Garmin FIT binary requirements.

### 14. Smart POI-to-POI Routing
- **Start Point Context**:
  - If the start location is a scenic POI, there is a **30% chance** to route to another POI within 1.5km, and **70% chance** to generate a loop/out-and-back route around the starting POI.
  - If the start location is Home/Work/Random, the route will target the nearest scenic POI within 1.5km.
- **Target Distance Constraints**:
  - To target a neighboring POI at distance $d$ meters, the generated distance must satisfy $\text{targetDistM} \ge 2.5 \times d$. Otherwise, it falls back to a standard geometric loop/out-back to avoid clipping.
  - **Custom Time Bypass**: If Custom Time is enabled, target distance constraints may be bypassed to avoid timing mismatches.
- **Return & stopping probabilities**:
  - **POI-to-POI**: 70% chance to finish at the destination POI (P2P), 30% chance to return to start.
  - **Random-to-POI**: 85% chance to finish at the POI (P2P), 15% chance to return to start.
  - **Home/Work / No POI**: 50% chance to finish at a random coordinate (P2P), 50% chance to return to start.

### 15. Manual Request Overrides & One-off Customizations (v2.4.3+)
- **Concept**: Users can type or toggle values on the frontend dashboard inputs (e.g. custom distance, custom pace, custom date/time, custom activity type, custom format) and click **⚡ Generate** or **🚀 Generate & Upload** *without* clicking "Save Configuration".
- **Execution Flow**: 
  - The client-side controller (`getOverrideConfig()` in `config.js`) captures the current state of all UI inputs into a dynamic `overrideConfig` payload (`req.body`).
  - This payload is sent to the backend endpoints `/api/generate` or `/api/generate-and-upload` as overrides.
  - The server reads the DB configurations (`db.getAllConfig`) and merges the custom manual overrides to execute the one-off task via `buildGeneratorConfig(config, overrides)`.
  - **Non-persistence**: These parameters are NOT saved to the `user_config` table and are discarded immediately after execution (refreshing the page loads the saved database settings).

## 🛠️ Developer Rules

### v3.8.0 (2027-01-01)
- **Consent (LUATWEB-3112-01)**: registration needs `acceptTerms === true` and `acceptPrivacy === true`, checked on the server. Table `consents` keeps account, type (`terms`, `privacy`, `strava`, `google_fit`, `location`), version, `granted_at`, `withdrawn_at`. Versions live in `src/config/legal.js`: bump one when the text of `public/terms.html` / `public/privacy.html` changes in a way users must agree to again.
- **Gate** (`src/middleware/consent.js`): `/` redirects to `/consent.html` and `/api/*` returns 403 `CONSENT_REQUIRED` while a consent is missing; a connected Strava/Google Fit without its own consent counts as missing. The scheduler and `/api/public` are not gated. `/auth/connect` and `/api/auth/google` need that service's consent first. GPS asks once on first use.
- **Withdraw / delete** (`src/routes/privacy.js`, mounted before the gate): disconnecting ends the service consent; `DELETE /api/account` needs the password, revokes Strava/Google tokens and removes every row and FIT file. A new table with `account_id` MUST be added to `deleteAccount()` in `sqlite-db.js`; `npm run test:consent` fails if it is not.
- `security_logs` and `failed_token_attempts` rows older than 90 days are deleted daily at 03:30, as stated in the privacy page. Keep `privacy.html` in step with any new data, recipient or retention period.
- The privacy page promises server logs (PM2, Nginx) are kept at most 90 days: keep log rotation on the server within that.
- Bumped version to `v3.8.0`.

### v3.7.1 (2026-12-30)
- **PWA icons (APPMOB-3012-01)**: `icon-192.png` and `icon-512.png` were the same 1024x1024 JPEG; now real PNGs of the declared size, cropped to the inner tile. Added `icon-maskable-512.png` (full artwork, Android adaptive icon) and `apple-touch-icon.png` (180 px). `index.html`, `login.html` and `register.html` all link the manifest and the iPhone icon.
- Bumped version to `v3.7.1` (`package.json`, `package-lock.json`, `public/index.html`, `public/sw.js`, `README.md`, `AI_RULES.md`, `PLAN.md`).

### v3.7.0 (2026-12-30)
- **UI: Settings groups (SAZ-UI-1912)**: rarely changed options moved into collapsible `<details class="cfg-group">` blocks, closed by default, with the current values shown on the closed row (`data-sum` on `.cfg-group-sum`). Always visible: districts, Custom Time with date/time, activity type, visibility, min/max distance, schedule slots, map.
- **UI: Categories**: `#cfgCats` filters the cards by `data-cat` (`hoat-dong`, `lich`, `ban-do`, `tai-khoan`). A new settings card needs a `data-cat`.
- Logic in `public/js/ui/settings-groups.js`; open groups and the chosen category are kept in `localStorage` (`stractz_cfg_open`, `stractz_cfg_cat`). Input ids and the saved payload did not change. `loadConfig()` / `loadSchedule()` call `refreshGroupSummaries()` after filling the inputs.
- Bumped version to `v3.7.0` (`package.json`, `package-lock.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, `PLAN.md`); stylesheets now carry `?v=` too.

### v3.6.8 (2026-12-11)
- **Dependency hardening**: overrode `tar` to `8.1.7` and `node-gyp` to `13.2.0` so `npm audit --omit=dev` reports 0 vulnerabilities. Verified on Node 22 that `sqlite3` 6.0.1 builds from source and opens a database with the new tree.
- **Documentation**: refreshed the README changelog and Hanoi boundary section, and removed stale references to non-existent `USER_GUIDE.md`, `GENERATION_FLOW_MINDMAP.md` and `FEATURES_MANUAL.md`; updated the project structure list.
- Bumped version to `v3.6.8` (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, `PLAN.md`).

### v3.6.7 (2026-12-11)
- **Deployment hardening**:
  - `server.js` listens on `HOST` (default `127.0.0.1`, so Node is reachable only through the local reverse proxy) and derives `trust proxy` from `TRUST_PROXY` (default `loopback`). A directly connected client can no longer spoof `X-Forwarded-For` to bypass rate limits or API IP whitelists.
  - `.env.sample` and `docs/SETUP_GUIDE.md` document `NODE_ENV=production` (Secure auth/OAuth cookies), `HOST` and `TRUST_PROXY`.
- **Security recheck**: browser test confirmed activity names and `?error=` toasts render escaped text (no injected `img`/`script`, no handler execution); Strava OAuth callback rejects missing or mismatched `state` before calling the provider; `npm run test:api` and `npm run test:limits` pass; no JWT or plaintext token found in `data/` or the server log.
- **Deployed to Node 3** (2026-12-11): `NODE_ENV=production`, `HOST=127.0.0.1`, `TRUST_PROXY=loopback` in `.env`, PM2 restart, Node upgraded to `22.24.0`. No backup retention by owner's decision.
- Bumped version to `v3.6.7` (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, `PLAN.md`).

### v3.6.6 (2026-12-11)
- **Small UI/auth fixes**:
  - Escape the remaining local activity name, district name, error text and header name before `innerHTML`.
  - Invalid/expired JWT now returns HTTP 401 instead of 400.
  - The legacy default secret is compared by SHA-256, so the old plaintext no longer appears in the source.
- Bumped version to `v3.6.6` (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, `PLAN.md`).

### v3.6.5 (2026-12-11)
- **API/CSP hardening**:
  - Public API tokens are accepted only via `Authorization: Bearer`; `?token=` is rejected so tokens cannot leak through proxy logs, browser history or referrers.
  - CSP drops `unsafe-eval` and adds `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`; inline scripts/styles stay allowed for the current UI.
- **Dependencies**: `sqlite3` 5.1.7 → 6.0.1 (embedded SQLite 3.52.0; fixes the audit chain), `qs` forced to 6.17.2 via `overrides`. `npm audit --omit=dev` drops from 11 findings to 1 High (`tar` 7.5.24, build/install-time only).
- Bumped version to `v3.6.5` (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, `PLAN.md`).

### v3.6.4 (2026-12-11)
- **VIP activation hardening**:
  - Removed the shared VIP code seeded by older versions; existing rows are marked `revoked` on startup.
  - `activateVip()` now requires `vip_codes.status = 'available'`, enforces `usage_limit` and redeems the code inside a `BEGIN IMMEDIATE` transaction, so concurrent requests cannot exceed the limit.
- Bumped version to `v3.6.4` (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, `PLAN.md`).

### v3.6.3 (2026-12-06)
- **Security hardening** (review 2026-12-06):
  - **XSS**: global `escapeHtml()` (`public/js/core/api.js`); `showToast` always escapes (fixes reflected XSS via `/?error=`); Strava activity name/type, athlete name/avatar/id, `created_by` and error messages are escaped before `innerHTML`. Avatar only accepted if it is an `https://` URL. **Rule: any external data (URL params, Strava/Google data, server messages) must go through `escapeHtml()` before `innerHTML`.**
  - **Password change** (`PUT /api/account/password`) requires `currentPassword`; min password length 8 (register + change).
  - **Session revocation**: JWT carries `pv` (HMAC fingerprint of the password hash, `src/config/secret.js`); `authenticateToken`/`requirePageAuth` reject tokens whose `pv` no longer matches, so changing the password logs out every session. JWT verified with `algorithms: ['HS256']`. Tokens issued before v3.6.3 have no `pv`: everyone logs in again once.
  - **OAuth CSRF**: Strava and Google Fit use a random `state` in an httpOnly cookie (`src/utils/oauth-state.js`), always required in the callback.
  - **Secrets**: `APP_SECRET` has no hard-coded fallback; the server refuses to start if it is missing or equals the old default.
  - **TLS**: Strava and OSRM HTTPS agents no longer set `rejectUnauthorized: false`.
  - Bumped version to `v3.6.3` (`package.json`, `public/index.html` incl. script `?v=`, `public/sw.js`, `AI_RULES.md`, `PLAN.md`).

### v3.6.2 (2026-11-16)
- **Preview Map: Custom Date/Time & Distance for Around Location**:
  - Added `📅 Ngày chạy`, `🕒 Giờ bắt đầu`, `Quãng đường tối thiểu (km)` and `Quãng đường tối đa (km)` controls to the around-location modal in `public/index.html`.
  - `openAroundLocationModal()` now syncs defaults from the saved dashboard config (`cfgMinDist`/`cfgMaxDist`), constrains the date input by `target_date` role limits (past up to `max`, future `3` days basic / `7` days VIP), and keeps `00:00` as the sentinel for a random time inside the configured range.
  - `submitAroundLocationGen()` sends `target_date`, `custom_time_enabled`, `target_time_custom`/`min_time`/`max_time`, `min_distance_km` and `max_distance_km` overrides together with `near_me_lat/lng`, so `/generate` and `/generate-and-upload` reuse `buildGeneratorConfig()` exactly like the manual dashboard flow.
  - Bumped version to `v3.6.2` and `CACHE_NAME` in `public/sw.js`.

### v3.6.1 (2026-11-04)
- **Realistic Heart Rate & Config Editing Headroom**:
  - Reworked `generateHeartRate()` in `route-engine.js`: bỏ sóng sin cố định, tính nhịp theo pace/độ dốc thực tế với quán tính sinh lý, cardiac drift, dao động ngẫu nhiên và surge không chu kỳ.
  - Fixed red-light pause point ordering so FIT timestamps stay monotonic and HR dips/recoveries are gradual.
  - Raised per-IP limits per 15 minutes in `src/routes/api.js`: read `100 → 300`, config `10 → 100`, generate `15 → 50`, scheduler `10 → 50`, delete `15 → 50`. Global limiter in `server.js`: `300 → 1000`.
  - Auth protections unchanged: login/register `5`, OAuth general `15`, sensitive actions `5`.
  - Updated `scripts/test_rate_limits.js` expectations and bumped version to `v3.6.1` across system files.

### v3.5.0 (2026-10-30)
- **Node.js 22 LTS Runtime Upgrade & Project Streamlining**:
  - **Node.js 22 LTS Platform Certification**: Verified complete runtime compatibility with Node.js `v22.23.4` (Active LTS) and npm `10.9.9`. Added `"engines": { "node": ">=20.0.0", "npm": ">=10.0.0" }` in `package.json`.
  - **Script Directory Reorganization**: Moved `verify_pois.js` from root into `scripts/verify_pois.js` with proper module path resolutions, and registered convenient npm scripts (`npm run verify:pois`, `npm run test:api`, `npm run test:limits`) in `package.json`.
  - **Production Setup & Troubleshooting Guide**: Upgraded `docs/SETUP_GUIDE.md` to recommend Node.js 22 LTS via NodeSource (`setup_22.x`), complete PM2 and Systemd service configurations, Nginx reverse proxy (supporting `/etc/nginx/conf.d/` and `sites-available`), Let's Encrypt Certbot instructions, UFW firewall rules, and an end-to-end troubleshooting section covering port collision (`EADDRINUSE`), PM2 `--update-env`, lockfile git conflict resolution, and avoid `npm audit fix --force`.
  - **Browser Cache Invalidation**: Updated `CACHE_NAME` in `public/sw.js` to `stract-z-v3.5.0` to ensure PWA clients flush stale assets upon deployment.
  - Bumped version to `v3.5.0` across system files (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, `README.md`, and `PLAN.md`).

### v3.4.0 (2026-10-28)
- **Comprehensive Pre-Deployment Stability & Logic Fixes**:
  - **Fix Runtime Error in Activity Upload (`POST /upload/:id`)**: Defined `const ov = req.body || {};` in `src/routes/api.js` to eliminate `ReferenceError: ov is not defined` when uploading existing draft activities from history.
  - **Fix Timezone UTC Mismatch in Scheduler Concurrency Lock**: Replaced local date string `route_start_time LIKE ?` with exact UTC timezone window (`route_start_time >= startTimeUTC AND route_start_time <= endTimeUTC`) for `activeLocks` query in `src/services/scheduler.js`, ensuring distributed placeholder locks correctly match early morning runs (00:00 - 06:59:59 AM UTC+7).
  - **Fix Scheduler Draft Overlap Protection**: Updated `activeActivities` filtering in `fit-generator.js` and `gpx-generator.js` to block `upload_status === 'generated'` activities during scheduler runs (`!config.isManual`), strictly enforcing rule #6 so multi-task schedules in the same slot do not overlap. Synchronized status updates back to in-memory `existingActivities` in `scheduler.js`.
  - **Standardize Public API Error Status**: Updated `POST /api/public/activities/generate` to return standard `409 Conflict` on `NO_VALID_TIME_SLOT` matching private APIs.
  - **Service Worker POST Safeguard**: Added `event.request.method === 'GET'` check in `public/sw.js` for dynamic local assets caching to prevent unsupported method errors.
  - **VPS Performance & Index Optimization**: Added composite SQLite indexes (`idx_activities_account_route_time`, `idx_activities_account_status`, `idx_activities_account_strava_id`, `idx_api_tokens_account_id`) in `src/db/sqlite-db.js` to eliminate full table scans.
  - **Process Resilience**: Added global `unhandledRejection` and `uncaughtException` listeners in `server.js` to prevent unhandled background exceptions from abruptly terminating the server on VPS.
  - **Project Maintenance & Setup Guide**: Moved `verify_pois.js` from root into `scripts/verify_pois.js` with path resolution updates, added convenient npm scripts (`verify:pois`, `test:api`, `test:limits`) in `package.json`, and upgraded `docs/SETUP_GUIDE.md` with complete end-to-end production server deployment instructions (Node 20, PM2/Systemd, Nginx reverse proxy, SSL Let's Encrypt, UFW, Strava API).
  - Bumped version to `v3.4.0` across system files (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`).

### v3.3.2 (2026-07-26)
- **Fix Bug: Block Activity Generation when Auto Schedule is Disabled**:
  - Added strict guard check in `executeJob(accountId, slotName, force)` inside `src/services/scheduler.js` to inspect `config.schedule_enabled` before generating activities.
  - Returns early if `schedule_enabled !== 'true'` unless `force` is explicitly passed (such as manual `/scheduler/trigger`).
  - Added automatic `startScheduler(req.user.id)` trigger in `POST /config` route whenever schedule-related configuration settings are updated.
  - Bumped version to `v3.3.2` across system files (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`).

### v3.3.1 (2026-07-26)
- **GPX Activity Type Standardization for Running/Walking/Cycling**:
  - Standardized `gpxActivityType` in `gpx-generator.js` to pass standard GPX activity strings (`'running'`, `'walking'`, `'cycling'`) to the GPX builder instead of raw lowercased strings (`'run'`, `'walk'`, `'ride'`).
  - Correctly ensures Strava GPX parser parses running activities under standard `running` tag when using Strava App or non-Garmin devices.
  - Bumped version to `v3.3.1` across system files (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`).

### v3.3.0 (2026-06-22)
- **API Token Security Hardening & Integrated Documentation Modal**:
  - Hardened the `authenticateApiToken` middleware by removing `X-API-Token` header and request body parameter check sources. Only `Authorization: Bearer <token>` and `?token=<token>` query parameters are accepted.
  - Added a `📄 Hướng dẫn` (API Documentation) button in the API Token card header.
  - Added an integrated `#apiDocsModal` modal detailing authentication mechanisms, endpoints, payload formats, and copyable dynamic `curl` commands matching the current domain.
  - Bumped version to `v3.3.0` across system files (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`).

### v3.2.0 (2026-06-22)
- **API Token Management UI Redesign**:
  - Redesigned the API Token card layout to display only the Token Name and Creation Date.
  - Added a detail popup modal (`#tokenDetailModal`) to view, manage, and edit API Token details.
  - Visually masked the token string in the detail popup (format: `abcd****xyz`) with a dedicated "Copy" button (no show/hide toggle).
  - Centralized token details in the modal, enabling IP Whitelist saving and Token revocation within the popup frame.
  - Restricted IP Whitelist input in the modal dynamically using account role checks (`window.userRole`).
  - Bumped version to `v3.2.0` across system files (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`).

### v3.1.0 (2026-06-22)
- **Rate Limiter Tuning & Fine-Grained API Endpoint Limits**:
  - Reduced global rate limiter in `server.js` from `1000` to `300` requests per 15 minutes per IP to avoid spam while keeping it friendly for PWA static asset serving.
  - Tightened authentication login limiter (`authLoginLimiter` for failed login attempts) to `5` per 15 minutes.
  - Added registration limiter (`authRegisterLimiter`) at `5` per 15 minutes and OAuth general limiter (`authGeneralLimiter`) at `15` per 15 minutes.
  - Replaced the single private write limiter (30req/15min) in `src/routes/api.js` with fine-grained action-specific rate limiters:
    - `apiReadLimiter` (GET routes): `100` reqs/15 mins.
    - `apiConfigLimiter` (configuration updates): `10` reqs/15 mins.
    - `apiGenerateLimiter` (activity generation/uploads): `15` reqs/15 mins.
    - `apiSchedulerLimiter` (scheduler updates/triggers): `10` reqs/15 mins.
    - `apiDeleteLimiter` (activity deletions): `15` reqs/15 mins.
    - `apiSensitiveLimiter` (password updates, VIP activation, token CRUD): `5` reqs/15 mins.
  - Reordered route execution in `src/routes/publicApi.js` to run public rate limiters BEFORE token authentication, protecting cryptographic hashing and database calls from unauthenticated spam.
  - Bumped version to `v3.1.0` across system files (`package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`).

### v3.0.0 (2026-06-22)
- **Programmatic API Access & Auto Token Authentication**:
  - Implemented secure API token authentication using SHA-256 database hashing for lookup and AES-256-CBC encryption for recovery/copy.
  - Implemented public routes `/api/public/activities/generate` (5 reqs/15 mins rate limit), `/api/public/activities` and `/api/public/stats` (60 reqs/15 mins rate limit).
  - Added SQLite IP Lockout brute-force tracking: locks IP for 24 hours after 10 consecutive failed attempts.
  - Built an API Token Management dashboard panel under Account Settings, supporting token generation, IP whitelisting for VIPs, listing, copy, and revocation.
  - Added reverse geocoding inside API trigger using OpenStreetMap Nominatim with a fallback mechanism.
  - Bumped version to `v3.0.0` across system files.

### v2.9.0 (2026-06-22)
- **Hanoi POIs Reorganization & Boundary Sync**:
  - Reorganized `docs/HANOI_POIS.md` to be grouped by district instead of categories to align with project standards.
  - Adjusted coordinates of border POIs (e.g. Đại học Bách Khoa, NEU, Xây dựng, Bách Thảo, Mai Xuân Thưởng, Hồ Tây Trích Sài, Đường Thanh Niên, Mai Dịch, CV1, Hồ Rùa, Công viên Nhân Chính, Phùng Khoang, Chu Văn An park, The Manor Central Park) by small offsets (5m - 280m) to strictly lie inside their respective district polygons in `hanoi_full_districts.geojson`.
  - Relocated mismapped POIs in both `route-engine.js` and `HANOI_POIS.md` to match their actual location: `Trường THPT Chu Văn An` and `Đường chạy Ciputra` moved to `tay_ho`; `Hồ Sài Đồng` and `Công viên Gia Lâm` moved to `long_bien`.
  - Bumped version to `v2.9.0` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.8.9 (2026-06-21)
- **FIT Label Color Update**: Changed FIT format tag from green (`#10b981`) to cyan/teal (`#06b6d4`) to avoid visual conflict with the SCHEDULE label (also green).
  - District tag font-size tweaked to `0.7em` with `text-transform: capitalize`.
  - Bumped version to `v2.8.9` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.8.8 (2026-06-21)
- **POI Probability Tuning**:
  - `getDistrictTargetCenter` (no home/work): POI start probability `75%` → `80%`, random fallback `25%` → `20%`.
  - `generateLoopWaypoints` & `generateOutBackWaypoints`: POI-to-POI targeting `30%` → `60%`, Home/Work-to-POI `40%` → `75%`, Random-to-POI `85%` → `90%`.
  - Weighted top-3 POI selection updated to `50% / 30% / 20%` (3+ eligible); `60% / 40%` (2 eligible); unchanged at `100%` (1 eligible).
  - Updated `docs/ARCHITECTURE.md` Mermaid flowchart to reflect new probability values.
  - Bumped version to `v2.8.8` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.8.7 (2026-06-21)
- **Hanoi POIs Registry Integration, Restoration and Outlying Districts Keys**:
  - Restored all deleted and missing running POIs across all commits in `docs/HANOI_POIS.md`, totaling 149 unique landmarks.
  - Defined Sóc Sơn (`soc_son`) and Sơn Tây (`son_tay`) as official districts in `src/config/districts.js` and `public/js/ui/dashboard.js`.
  - Moved outlying landmarks (`Hồ Đồng Đò`, `Hồ Hàm Lợn`, `Thành cổ Sơn Tây`) out of the generic `ngoai_tinh` key into their respective `soc_son` and `son_tay` keys in `src/services/route-engine.js`.
  - Registered `Tuyến đê sông Đuống` coordinate pair (`21.0450, 105.9550`) in `route-engine.js` under the `gia_lam` district list.
  - Synchronized and verified all coordinate pairs between documentation and the active backend code.
  - Bumped version to `v2.8.7` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.8.6 (2026-06-21)
- **Hanoi POIs Registry Further Expansion**:
  - Expanded `RUNNING_POIS` in `route-engine.js` with even more comprehensive scenic coordinates, parks, lakes, and gardens (e.g. Vườn hoa Tao Đàn, Vườn hoa Bác Cổ, Vườn hoa Pasteur, Vườn hoa Yersin, Vườn hoa Lênin, Vườn hoa Lý Tự Trọng, Hồ Đầm Trị, Vườn hoa Lạc Long Quân, CV1, Hồ Nghĩa Tân, Hồ Nam Đồng, Hồ Văn Chương, Công viên Nhân Chính, Công viên Phùng Khoang, Hồ Đầm Sòi, Vườn hoa Gia Lâm, Hồ Ngọc Thụy, Công viên Thiên văn học, Vườn hoa Hà Đông, Sân vận động Hà Đông, Starlake, Mỹ Đình, Hồ điều hòa Văn Điển, Công viên Gia Lâm).
  - Bumped version to `v2.8.6` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.8.5 (2026-06-21)
- **Hanoi POIs Registry Expansion & Cross-District Routing Upgrades**:
  - Expanded `RUNNING_POIS` in `route-engine.js` with comprehensive scenic coordinates for all existing districts in Hanoi.
  - Implemented cross-district POI matching by globally pooling all POIs across all districts during waypoint generation, removing administrative border locks.
  - Designed weighted top-3 POI selection to introduce route variety while preserving proximity preferences (60% chance for closest, 30% for second, 10% for third).
  - Bumped version to `v2.8.5` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.8.4 (2026-06-20)
- **Geocoding Location Resolution & City/Province Detection Fix**:
  - Implemented `VN_PROVINCE_CODES` lookup dictionary mapping ISO 3166-2:VN codes to their standard Vietnamese names.
  - Rewrote Nominatim reverse geocoding parser in `around-location.js` to combine suburb, city_district, and state elements hierarchically.
  - Resolved `10.7701, 106.6951` coordinate to correctly include "Thành phố Hồ Chí Minh" (via VN-SG lookup fallback).
  - Ensured all other regions (Hanoi, Nam Dinh, central Vietnam) always resolve city/province names correctly without omission.
  - Implemented case-insensitive deduplication of administrative name components (ward, district, city, state).
  - Checked off "fix lỗi hiển thị strava app" from the plan backlog.
  - Bumped version to `v2.8.4` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.8.3 (2026-06-19)
- **Coordinate Memorization & Fallback for Preview Map**:
  - Implemented client-side coordinate persistence using `localStorage` under `preview_saved_lat` and `preview_saved_lng`.
  - Set default fallback coordinate of Preview Map to Hanoi's center: Bach Mai, Hai Ba Trung (`lat: 21.0035`, `lng: 105.8488`) when no previously saved coordinate exists.
  - Triggered coordinate saving strictly on:
    1. Successful GPS Geolocation (only queries once upon button click).
    2. Successful activity generation (either Draft generation or Direct Upload).
  - Explicitly avoided saving coordinate updates during manual marker drag or map click interactions.
  - Bumped version to `v2.8.3` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.8.2 (2026-06-19)
- **Preview Map & Avoid Workhours Bypass**:
  - Renamed modal popup from "Generate around location" to "Preview Map".
  - Removed "Khoảng cách chạy (km)" input field from the modal, falling back automatically to user's database configuration.
  - Replaced it with a "Bypass avoid workhour" checkbox toggle (default off).
  - Implemented backend routing and generator overrides to bypass working hours constraints when bypass toggle is enabled.
  - Cleared empty override parameters from frontend payloads before backend validation to prevent validation exceptions for default values ("Theo hệ thống").
  - Bumped version to `v2.8.2` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.8.1 (2026-06-19)
- **Strava Visibility Override Fix & Info Tooltip**:
  - Fixed a synchronization issue where backend manual run routes ignored the `strava_visibility` override value sent from the UI.
  - Updated the visibility tooltip message in `limits.js` to clearly state that the API doesn't change privacy directly but instead mutes the activity.
  - Bumped version to `v2.8.1` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.8.0 (2026-06-19)
- **Strava App Device Source Compatibility Fix**:
  - Restructured `DEVICE_TESTCASES.md` table to split `Tested Status` into separate `GPX Test` and `FIT Test` columns.
  - Fixed FIT generator device parameters: updated the product ID of Strava device configuration from `265` to `102` to match the official Strava App.
  - Fixed GPX generator device parameters: updated the creator field of Strava GPX files from `Strava App` to `Strava Android App` to bypass parser errors on Strava.
  - Bumped version to `v2.8.0` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.7.0 (2026-06-19)
- **Feature: Custom Map Layers Selection**:
  - Implemented map layer selection option on the UI, supporting 5 styles: CartoDB Dark Matter, OpenStreetMap Standard, CartoDB Voyager, CartoDB Positron, and Esri World Imagery (Satellite).
  - Saved `map_type` into `DEFAULT_CONFIG` inside `sqlite-db.js`, with validation constraints added to `limits.js` and `validation.js`.
  - Dynamically switched active map layers on the main map and preview modal maps upon dropdown selection.
  - Automatically saved map type configurations on select change.
  - Aligned override params builder to merge `map_type` overrides during manual generations.
  - Bumped version to `v2.7.0` across `package.json`, `public/index.html`, `public/sw.js`, `AI_RULES.md`, and `PLAN.md`.

### v2.6.0 (2026-06-19)
- **Feature: Generate Around Location (Tạo quanh vị trí)**:
  - Added a new button `📍 Generate around location` in the Quick Actions section.
  - Implemented a glassmorphic Popup Modal containing a Leaflet preview map.
  - Users can select a custom location worldwide using either browser GPS (Geolocation API) or by clicking/dragging the orange marker.
  - Integrates client-side reverse geocoding via OpenStreetMap Nominatim API to resolve city/province names.
  - Bypasses Hanoi district check restrictions on the backend and generates routes snaps using the global Project-OSRM service.
  - Saves the reverse geocoded location name into `district_keys` (with fallback to `ngoai_tinh`) and sets `created_by: 'Custom'`.
  - Bumped version to `v2.6.0` across `package.json`, `public/index.html`, `public/sw.js`, and `AI_RULES.md`.

### v2.5.0 (2026-06-19)
- **Feature: Expand Schedule Count Limits and Add 8-Hour Window Toggle**:
  - Expanded schedule counts to support up to 2 slots for basic accounts and 3 slots for VIP accounts.
  - Added the `limit_schedule_time_window` toggle option, restricting auto-generated activity times to an 8-hour relative window before the schedule's trigger time.
  - Dynamically sort slot names chronologically (`Schedule 1`, `Schedule 2`, `Schedule 3`) based on earliest to latest active time.
  - Enforced 24h format for schedule inputs with `lang="vi-VN"`.
  - Bumped version to `v2.5.0` across `package.json`, `public/index.html`, `public/sw.js`, and `AI_RULES.md`.

### v2.4.6 (2026-06-16)
- **Bug Fix & Distance Boundary Enhancements**:
  - Fixed an issue where the background scheduler skipped runs due to daily upload limit checks counting `'removed'` (soft-deleted) activities.
  - Raised the maximum limit of `"min_distance_km"` for VIP accounts from `5.0km` to `15.0km` in `limits.js` to support larger distance settings.
  - Added cross-field validation for `min_distance_km <= max_distance_km` on the backend (`validation.js`) and relaxed frontend validation (`config.js`) to support exact distance configurations (`min = max`).
  - Bumped version to `v2.4.6` across `package.json`, `public/index.html`, `public/sw.js`, and `AI_RULES.md`.

### v2.4.5 (2026-06-15)
- **Fix: Device Labels Alignment**:
  - Updated device labels to strictly match testcase requirements.
  - Bumped version to `v2.4.5`.

### v2.4.4 (2026-06-15)
- **Chore: Device Presets Maintenance**:
  - Removed unsupported devices from selection options.
  - Bumped version to `v2.4.4`.

### v2.4.3 (2026-06-15)
- **Feature: Manual Override Verification & Documentation**:
  - Restructured trigger logic and layout flow charts in `docs/ARCHITECTURE.md` to cleanly illustrate user config loading, cache synchronizations, and daily limit evaluations.
  - Resolved Mermaid syntax rendering parser warnings by stripping parentheses from flowchart transition links.
  - Documented manual UI override mechanisms (direct client payload request bodies bypassing persistent database storage) in `README.md` and `AI_RULES.md`.
  - Bumped version to `v2.4.3` across `package.json`, `public/index.html`, `public/sw.js`, and `AI_RULES.md`.

### v2.4.2 (2026-06-15)
- **Documentation Overhaul, Code Logic Refactoring & Version Bump**:
  - Unified activity generation, weighted district selection, and POI routing logic into a single flowchart in `docs/ARCHITECTURE.md`.
  - Converted Garmin FIT SDK, ANT+ device mapping, and time standards from text descriptions to flowchart diagrams in `docs/ARCHITECTURE.md`.
  - Moved detailed theoretical references (device mapping, time standardization, POI routing weights) from `docs/ARCHITECTURE.md` to `AI_RULES.md` under core calculations.
  - Refactored scheduler remaining target distance logic to `Remaining -100m to min_distance and +100m to max_distance` using user-configured `min_distance_km` and `max_distance_km` bounds.
  - Bumped version to `v2.4.2` across `package.json`, `public/index.html`, `public/sw.js`, and `AI_RULES.md`.

### v2.2.4 (2026-06-12)
- **Fix: Broken Layout from Missing `</div>` Tag**:
  - Commit v2.2.3 khi xóa block "Max Districts per Route" đã vô tình xóa mất thẻ đóng `</div>` của `form-row` chứa Allowed Districts, khiến cấu trúc HTML lồng nhau bị vỡ và layout 2 cột (`content-grid`) bị co lại thành 1 cột.
  - Khôi phục thẻ `</div>` bị thiếu trong `index.html`.
  - Xóa dòng export `window.checkMaxSpan = checkMaxSpan` bị sót trong `config.js` gây lỗi `ReferenceError` chặn khởi tạo UI.

### v2.2.3 (2026-06-12)
- **Free Routing & Strava Visibility Config**:
  - Loại bỏ hoàn toàn cấu hình "Max Districts per Route" (`max_district_span`) trên giao diện và trong logic generator. Lộ trình chạy tự do, tính toán quận thực tế bằng Ray-Casting.
  - Bổ sung tùy chọn cấu hình `Strava Visibility` (everyone, only_me, followers) trên UI.
  - Tích hợp gọi API `PUT /activities/{activityId}` với tham số `{ hide_from_home: true }` để Mute hoạt động đối với các chế độ ẩn (only_me và followers) sau khi upload thành công phục vụ dev test.

### v2.2.2 (2026-06-12)
- **Non-Garmin Device Mapping Fix**:
  - Cập nhật Manufacturer ID cho Huami/Amazfit từ 339 thành 88 và Coros từ 294 thành 264 trong FIT generator.
  - Hướng dẫn người dùng chuyển sang sử dụng FIT thay vì GPX do giới hạn kỹ thuật của Strava đối với GPX.

### v2.2.1 (2026-06-12)
- **UI & File Storage Refinements**:
  - Đổi nhãn nút Generate FIT Only thành Generate Activity Only tĩnh để phù hợp với việc sinh cả GPX và FIT.
  - Đổi nhãn FIT OSRM Routing thành Snap OSRM Routing để làm nhãn chung.
  - Gom toàn bộ tệp tin GPX và FIT vào chung thư mục lưu trữ 'data/activity'.
  - Thay đổi cách đặt tên file GPX thành định dạng run_YYYY-MM-DDTHH-mm-ss.gpx theo thời gian thực tế của hoạt động.

### v2.2.0 (2026-06-12)
- **Feature: GPX Format Support alongside FIT**:
  - Restored GPX generation and upload capabilities alongside FIT to resolve device recognition/Sync Badge issues for non-Garmin devices.
  - Added user configuration `export_format` (FIT or GPX) selectable from the UI dashboard.
  - GPX filename format is synchronized to standard activity names `activity_[random_11_digit_id].gpx` and stored in `data/fit` to ease database structure management.
  - GPX metadata attribute `creator` is set to the corresponding connecting app name (e.g. `Garmin Connect`, `Zepp App`) based on the watch brand to display correct sync badges on Strava.
  - Integrated `getActualDistrictKeysForRoute` (using GeoJSON point-in-polygon checks) into GPX generation to save actual districts crossed.

### v2.1.8 (2026-06-11)
- **Fix: Actual Route District Tags**:
  - Local Generated History district tags now use the districts actually crossed by the final trimmed route points, instead of the preselected route plan.
  - Multi-district route selection now constrains each additional district to an adjacent district of the previous selected district when adjacency data is available, preventing unrealistic far-apart pairs such as Long Bien + Thanh Xuan on a short route.
  - Actual route districts are resolved using GeoJSON point-in-polygon checks sampled from the generated track after distance trimming.

### v2.1.4 (2026-06-11)
- **Refactor: Normal to Basic Role**:
  - Renamed all backend and frontend occurrences of `'normal'` user role and theme classes to `'basic'` / `'is-basic'` / `'theme-preview-basic'`.
  - Migrated database role values in `accounts` table on startup to convert `'normal'` to `'basic'`.
  - VIP role, activation endpoints, and badges remain intact.
- **Feature: FIT Generator Software and Serials**:
  - Added realistic alphanumeric serial templates and LTS software versions per watch manufacturer.
  - Implemented DJB2 hashing to encode serial strings into valid numeric uint32 primitives inside FIT structures.
- **Feature: Scheduler Custom Time Support**:
  - Auto Scheduler now evaluates `custom_time_enabled` config. If active, the first activity run uses the target date/time, after which custom time is reset to `false` in the database.
- **Feature: Device Preset Verification**:
  - Updated `test_devices.js` script to dynamically test and save FIT files for all 47 presets into `./tmp/fit-testcase`.
- **Feature: Documentation**:
  - Documented OSRM/POI routing and feature behavior in `docs/ARCHITECTURE.md` and `README.md`.

### v2.4.1 (2026-06-14)
- **Feature: Process Lifecycle and Network Timeouts Optimization**:
  - Implemented aggressive network timeouts (`req.setTimeout` and `AbortSignal.timeout`) for Strava API, OSRM routes, and Google Fit fetches to forcefully destroy hanging sockets and unblock the Node event loop.
  - Added a `closeDb` method to SQLite handler and executed it gracefully on `SIGTERM` / `SIGINT` inside `server.js`.
  - Resolved an issue where accumulated LiteSpeed `lsnode` processes remained alive due to unhandled network request hangs keeping `node-cron` schedulers stuck.

### v2.4.0 (2026-06-14)
- **Feature: Major Release 2.4.0**:
  - Consolidates and ships the timezone-aware scheduler concurrency lock, automatic synchronization of local activity times and details with Strava, and state preservation for Custom Time toggle switches on UI devices.
  - Implements daily max activity limit checks to prevent duplicates or over-generation under concurrency, ensuring strict compliance with subscription quotas.
- **Documentation & Version Bump**:
  - Synchronized version bump to `v2.4.0` across `package.json`, `public/index.html`, `public/sw.js`, `PLAN.md`, and `AI_RULES.md`.

### v2.3.21 (2026-06-14)
- **Bugfix: Timezone-aware Scheduler Concurrency Lock**:
  - Replaced the local date string `LIKE` query with UTC timezone range boundary checks (`route_start_time >= startTimeUTC AND route_start_time <= endTimeUTC`) when querying existing activities. This fixes scheduler locking failures for early morning runs (e.g. before 07:00 AM in UTC+7) where the UTC date falls on the previous day.
- **Bugfix: Daily Max Activity Pre-generation Limits**:
  - Enforced a strict combined daily activity limit check before generation by query-merging and deduplicating local DB records with Strava's cloud records. This accurately respects account max activity limits even under high API delays.
- **Bugfix: Custom Time UI Loading & Validation**:
  - Fixed an issue where the `custom_time_enabled` switch state failed to render properly on phone/secondary browser logins by standardizing string coercion (`String(val) === 'true'`).
- **Bugfix: GPX and FIT Activity Timestamp End Alignments**:
  - Adjusted the GPX file metadata generator and FIT file writer structures to correctly record the end timestamp matching the computed duration and route start time of the activity.
- **Feature: Auto-synchronization of Local Activity Details with Strava**:
  - Enhanced `syncLocalActivitiesWithStrava` to check for and sync any differences in start time, name, distance, and duration between local database records and matching Strava cloud activities. This automatically corrects timezone discrepancies (e.g. `05:32` vs `04:40` mismatches) and user edits from Strava.
- **Documentation & Version Bump**:
  - Synchronized version bump to `v2.3.21` across `package.json`, `public/index.html`, `public/sw.js`, `PLAN.md`, and `AI_RULES.md`.

### v2.3.20 (2026-06-13)
- **Feature: Concurrency Lock for Automated Scheduler**:
  - Implemented SQLite database-level concurrency locking using a placeholder activity record with `upload_status: 'generating'`.
  - Added race condition resolution where only the earliest inserted placeholder ID (ordered ascending) proceeds, preventing duplicates in multi-process/Passenger nodeenv environments.
  - Updated the activity generation loop to update the placeholder lock record on the first iteration (`i === 0`) instead of saving a new record, and to update it to `failed` upon scheduler or generator errors.
  - Synchronized version bump to `v2.3.20` across `package.json`, `public/index.html`, `public/sw.js`, `PLAN.md`, and `AI_RULES.md`.

### v2.3.19 (2026-06-13)
- **Feature: Flexible Returning and P2P Routing for Home/Work/Random starts**:
  - Implemented metadata tagging inside `getDistrictTargetCenter` to track starting point type (`isHomeWork`, `isPoi`, `isRandom`, `isFallback`).
  - Added start-type-aware POI targeting probabilities (`shouldTargetPoi`): POI starts have a 30% chance to target another POI, Home/Work starts have a 40% chance, and Random starts have an 85% chance.
  - Implemented start-type-aware return probabilities (`shouldReturn`): POI-to-POI has a 30% return chance, Home/Work-to-POI has a 60% return chance, and Random-to-POI has a 15% return chance.
  - Updated default loop/out-back routes (where no POI is targeted) to have a 50% return chance and 50% random finish (P2P) chance.
  - Fixed out-and-back routing to immediately return the outbound path without appending return trackpoints when `shouldReturn` is false.
- **Feature: Adjust Random (rush) Activity Type Weights**:
  - Adjusted `Random (rush)` activity distribution weights to `60% Ride, 30% Run, 10% Walk` in `limits.js`.
  - Updated the frontend UI hint text for `Random (rush)` to match the new `60% Ride, 30% Run, 10% Walk` weights.
  - Synchronized version bump to `v2.3.19` across `package.json`, `public/index.html`, `public/sw.js`, `PLAN.md`, and `AI_RULES.md`.

### v2.3.17 (2026-06-13)
- **Feature: Flexible Point-to-Point Routing & Destination Stopping Probability**:
  - Upgraded loop and out-and-back routing to support Point-to-Point (non-returning) runs. Out-and-back has a 50% chance to be point-to-point (stopping at target destination with full distance mapped outbound).
  - Implemented stop-at-destination probabilities for targeted POI runs: POI-to-POI has a 70% chance to finish at the second POI (looping around it to complete target distance), while Random-to-POI has an 85% chance to finish at the POI.
  - Restored OSRM route segments generation and resolved unclosed comments in `route-engine.js`.
  - Synchronized version bump to `v2.3.17` across `package.json`, `public/index.html`, `public/sw.js`, `PLAN.md`, and `AI_RULES.md`.

### v2.3.16 (2026-06-13)
- **Feature: Smart POI-to-POI & Upgraded Out-and-Back Routing**:
  - Implemented dynamic waypoint targeting for loop and out-and-back routes. If the starting point is Home/Work or random, it targets the nearest scenic POI within 1.5km. If starting at a POI, it has a 30% chance to target a neighboring POI.
  - Implemented mathematical path planning for targeted loops: short distances utilize a perpendicular detour triangle calculated via Pythagore, whereas longer distances generate a detailed loop around the targeted POI to prevent overlaps.
  - Updated system flowchart, ER diagram details, and documentation in `docs/ARCHITECTURE.md` to map the upgraded POI-aware routing and PWA version synchronization.
  - Synchronized version bump to `v2.3.16` across `package.json`, `public/index.html`, `public/sw.js`, `PLAN.md`, and `AI_RULES.md`.

### v2.3.15 (2026-06-13)
- **Refactoring & Optimization: Deprecated Span Cleanup, Loop Scaling & Rejection Sampling Optimization**:
  - Removed all remaining backend remnants of the deprecated `max_district_span` config option (deleted from `limits.js`, `activity-config-builder.js`, `sqlite-db.js`, and cleaned up dead multi-district traversal branches in `route-engine.js`).
  - Removed the arbitrary `1500m` maximum loop radius clamp in `generateLoopWaypoints`, allowing loop route sizes to scale naturally with distance targets, avoiding spaghetti overlaps.
  - Increased rejection sampling attempts from 50 to 100 in `getRandomPointInDistrict` (`geo.js`) and returned the last attempted random bounding box point as a fallback instead of `null`, completely preventing hardcoded fallback to district centers.
  - Synchronized version bump to `v2.3.15` across `package.json`, `public/index.html`, `public/sw.js`, `PLAN.md`, and `AI_RULES.md`.

### v2.3.14 (2026-06-13)
- **Feature: POI Running Registry Expansion**:
  - Added "Công viên Hoàng Văn Thụ" to the Hoàng Mai district scenic POI registry in `route-engine.js` so it can be dynamically selected for randomized routes.
  - Synchronized version bump to `v2.3.14` across `package.json`, `public/index.html`, `public/sw.js`, `PLAN.md`, and `AI_RULES.md`.

### v2.3.13 (2026-06-13)
- **Feature: Rest Time & Routing Proximity Adjustments**:
  - Decreased default Rest Time (rest buffering percentage) from 50% to 40% globally in frontend configs, SQLite defaults, FIT generator, and GPX generator fallback logic.
  - Adjusted coordinate offset ranges for "Start Near Favorite Place": Home/Work start locations are randomized within 100m-300m (down from 200m-500m), while scenic POIs are randomized within 0m-200m (down from 150m-450m).
  - Synchronized version bump to `v2.3.13` across `package.json`, `public/index.html`, `public/sw.js`, `PLAN.md`, and `AI_RULES.md`.

### v2.3.12 (2026-06-13)
- **UI: Local Generated History Labels Refinement**:
  - Updated the FIT badge styling to use green (`var(--accent-green)`) and matching semi-transparent values, ensuring clear visual distinction from GPX (which remains orange `#f97316`).
  - Synchronized and bumped versions across `package.json`, `public/index.html`, `public/sw.js`, `PLAN.md`, and `AI_RULES.md` to trigger a clean automatic client cache clear.

### v2.3.11 (2026-06-13)
- **Bugfix: Critical Scheduler & Validation Fixes**:
  - Fixed `stravaActivities` global variable leak in `scheduler.js` which caused spamming of activities up to the daily limit.
  - Fixed stale `config` snapshot for `custom_time_enabled` in `scheduler.js` to ensure the correct activity time generation.
  - Enforced strict `YYYY-MM-DD` date logic across the scheduler, validation, limits, and configuration UI, completely removing the unstable `'Hôm nay'` fallback.
  - Escaped HTML in error messages rendered inside `dashboard.js` to fix layout issues with the status badge tooltip.
  - Synchronized and bumped versions across all files including `public/index.html`.

### v2.3.10 (2026-06-12)
- **Feature: Limited Adjacent Boost & User Age Constraints Adjustment**:
  - Restructured the Adjacent Boost (Boost Adjacent) logic to only evaluate the first element of the last uploaded activity's `district_keys` (representing the starting district), ignoring subsequent traversed districts. Applied this change symmetrically across FIT/GPX generator backends and the frontend weights debugger.
  - Expanded the permissible `user_age` range from `18-90` to `6-85` years.
  - Configured matching limits for `max_heart_rate` from `130-202` to `135-214` to support the expanded age range safely (`220 - Age`).

### v2.3.9 (2026-06-12)
- **Feature: Device Options & Presets Synchronization**:
  - Added missing verified Garmin models (Forerunner 955, 255, Venu 2S, Venu 2 Plus, Venu Sq 2) with ★ suffix to the UI presets list.
  - Added untested models (Suunto, Amazfit, Polar, Xiaomi/Redmi) to the UI presets list, marked in `docs/DEVICE_TESTCASES.md` as `Chưa test`.
  - Added `Samsung Health` (GPX OK) to the whitelist of device choices in `limits.js` and HTML presets.
  - Removed all non-functional devices (marked `Không nhận thiết bị - bỏ` in `docs/DEVICE_TESTCASES.md`) from the UI datalist and documentation.
  - Cleared fallback notes and updated verified devices to `GPX OK` in `docs/DEVICE_TESTCASES.md`.

### v2.3.8 (2026-06-12)
- **Feature: Standardized Device Mappings & GPX Mappings**:
  - Updated device choices, Manufacturer ID and Product ID mappings per `docs/DEVICE_TESTCASES.md`.
  - Configured Polar (Manufacturer: 80) and Strava App (Manufacturer: 265, Product: 265) in FIT.
  - Added generic fallbacks for Garmin, COROS, Suunto, Amazfit, Xiaomi/Redmi.
  - Implemented `shouldForceGPX` in `src/services/gpx-generator.js` so all brands except Garmin and Strava App force GPX format.
  - Aligned GPX creator attribute to proper sync application names via `getGPXCreator` and descriptions via `getShortDescription`.

### v2.3.7 (2026-06-12)
- **Refactor: Legacy 'Normal' Role Terminology Cleanup**:
  - Removed database startup migration code from `src/db/sqlite-db.js` that converted `'normal'` role to `'basic'`, as the migration has already completed successfully.
  - Removed legacy `|| sysL.heart_rate_zones?.normal` fallback lookup in `public/js/ui/config.js`.
  - Cleaned up `NORMAL` from username cleanup regex pattern in `public/js/ui/dashboard.js`.
  - Updated references to `normal`/`Normal` role in `README.md` and `AI_RULES.md` to reference `basic`/`Basic` and `.is-basic`.

### v2.3.6 (2026-06-12)
- **Bug Fixes: GPX & FIT Active Overlap Filter Synchronization**:
  - Synchronized the active activity filter logic in `gpx-generator.js` with `fit-generator.js` to correctly evaluate `config.isManual` for local `generated` draft activities, and explicitly ignore `'failed'`, `'deleted'`, or `'removed'` activities during collision detection.

### v2.3.5 (2026-06-12)
- **Feature: Standardized YYYY-MM-DD Locale & 24-Hour Input Enforcement**:
  - Replaced the `'en-CA'` (English Canada) locale string format references across the entire codebase with `'sv-SE'` (Swedish Sweden) to produce the standard ISO-8601 `YYYY-MM-DD` date format without referencing Canada.
  - Standardized all 9 `<input type="time">` elements in `index.html` by setting `lang="vi-VN"`, forcing browsers (like Chrome/Edge) to display inputs in 24-hour notation (00:00 - 23:59) instead of 12-hour AM/PM format.

### v2.3.4 (2026-06-12)
- **Feature: Unsaved Config Scope Limits on UI Live Updates**:
  - Restored "Pending (until target_date target_time_custom)" scheduler banner status to evaluate from the last saved status (`window.lastSavedScheduleStatus`) instead of unsaved input controls in the Time Configuration card.
  - Automatically reload the schedule settings using `loadSchedule()` upon successfully saving the general configuration.
  - Removed immediate event listeners from `cfgTargetDate` and `cfgCustomMinTime`, and removed update triggers from `toggleCustomTime()`.
  - Changed `scheduleEnabled` checkbox toggle behavior in the Auto Schedule card to only update the UI in real-time. Toggling this switch no longer automatically saves to the database; it must be committed by clicking the Save button.

### v2.3.3 (2026-06-12)
- **Bug Fixes: Time Slot 2 Close Bug**:
  - Tapped/clicked areas around the margins of Time Slot 2 closed the slot due to the "Remove" button being nested inside the flex-layout `<label>` tag. Separated the button from the `<label>` tag, resolving undesired HTML event delegation.

### v2.3.2 (2026-06-12)
- **Feature: Explicit Card Save Buttons & Real-Time Scheduler Display Update**:
  - Moved auto-saving scheduler settings and `Daily Max Activity` configuration to explicit manual "Save" buttons in their respective cards (`Auto Schedule` and `Strava Account`).
  - Allowed `scheduleEnabled` toggle checkbox to still immediately commit scheduler activation status to the database.
  - Fixed a race condition where time slot 2 was lost on page load/refresh because `loadSchedule()` was executed before `loadStats()` populated `window.userRole = 'vip'`. Now `loadStats` is awaited sequentially first in `loadDashboard`.
  - Implemented real-time scheduler pending/next-run display updates (`refreshScheduleDisplayFromUI`) responding immediately to custom time, date picker inputs, and scheduler card changes without requiring database saving or page reloads.

### v2.3.1 (2026-06-12)
- **Bug Fixes: Manual Custom 00:00 Generation & Scheduler UI Past Pending State**:
  - Fixed client-side `getOverrideConfig()` setting `min_time` and `max_time` to `'00:00'` during manual activity generation when Custom Time was active and set to `'00:00'`. Now correctly falls back to Global Random Time bounds.
  - Added `customTimePending` field to scheduler status payload and updated scheduler UI display logic to only show `Pending` status if the custom target time is in the future.
  - Explicitly passed `custom_time_enabled` and `target_time_custom` overrides from client-side payload to correctly align backend builder config logic during manual generations.

### v2.3.0 (2026-06-12)
- **Feature: Custom Target Time Bounds & Future Date Constraints**:
  - Implemented logic where `target_time_custom` of `00:00` randomizes activity time within Global Random Time bounds, while other times generate exactly at the custom target time, bypassing Global Random Time.
  - Restricted future date scheduling validation in `validation.js` and UI `toggleCustomTime()` date picker to 3 days for basic users and 7 days for VIP users.
  - Added an info banner showing the respective future date limits in the Auto Schedule card.

### v2.2.9 (2026-06-12)
- **Feature: Pending Auto Scheduler on Custom Time & Future Date Allowance**:
  - Implemented scheduler pending logic: when `custom_time_enabled` is active, the Auto Scheduler stops executing (skips runs) if the current time is before the custom time. The first run after custom time is reached will execute the job using the custom time, and then automatically disable `custom_time_enabled`.
  - Updated validator `validation.js` to allow future dates for `target_date` (up to the role's maximum range limit) only when `custom_time_enabled` is active.
  - Dynamically updated the date picker `max` constraint on the UI based on the Custom Time toggle state.
  - Displayed the pending custom time notice next to the auto-run text on the dashboard.

### v2.2.8 (2026-06-12)
- **Feature: Save & Load target_date in Time Configuration**:
  - Updated `saveConfig()` to save `target_date` to the database (falling back to `'Hôm nay'` if cleared).
  - Updated `loadConfig()` to load the saved target date on UI startup or refresh, instead of always overwriting it with `today`.

### v2.2.7 (2026-06-12)
- **Fix: Resolve 'Invalid field: source' FIT Creation Error**:
  - Removed the invalid `source` property from `device_info` payload when generating FIT files for Amazfit/Zepp devices. The `device_info` message in the standard FIT profile does not support this field and throws an error at runtime. Device brand identification is already fully resolved by custom manufacturer, product, and product name attributes.

### v2.2.6 (2026-06-12)
- **UI: Reposition Separator Line in Route Configuration**:
  - Moved the horizontal separator border style from above the "Start Near Favorite Place" row to above the "Snap OSRM Routing" and "Boost Adjacent" row, creating a cleaner visual separation between the district checklist and the routing toggles.

### v2.2.5 (2026-06-12)
- **Fix: Strava Device Source Badge Detection for Zepp/Amazfit**:
  - Restructured GPX output to exactly match real Zepp GPX structure (using `creator` for device name, using `ns3` extension namespace, removing `gpxtpx`, adding `ns3:speed`, `ns3:cad`, `ns3:hr`).
  - Restructured FIT output for Zepp/Amazfit devices by mapping `manufacturer` to `255`, `product` to `0`, and explicitly writing `product_name` directly into the `file_id` and `device_info` messages, matching the Zepp development profile.
  - Added `source` attribute inside `device_info` for Zepp/Amazfit matching `run.10944771.huami.com`.
  - Modified Strava API upload logic to generate custom `external_id` (e.g., `stripped_...-activity.fit/gpx`) mimicking the exact format used by Zepp App's OAuth sync, ensuring proper source tracking by Strava.

### v2.0.2 (2026-06-11)
- **Fix: Garmin Venu 2 product mapping**:
  - Remapped Garmin Venu 2 product code to `3703`, Venu 2S to `3704`, and Venu 2 Plus to `3851`.
- **Feature: Strava App support**:
  - Added `'Strava App'` to the presets list, mapping it to manufacturer/product ID `255`.
- **Feature: Presets Datalist expansion**:
  - Expanded `<datalist id="devicePresets">` to support Forerunner 965, 265, 975, fēnix 8 Solar, and Apple Watch models.
- **Feature: Target Random Weights Adjustment**:
  - Adjusted 🏠 Home weights to `+20 / +14 / +7` and 💼 Work weights to `+12 / +7.5 / +3`.
  - Reset all device verification test cases status in `docs/DEVICE_TESTCASES.md` to `⏳ Untested`.
- **Fix: Console Refresh Reference & Duplicate Logs**:
  - Switched UI Refresh onclick to use `window.userRefresh()` explicitly to avoid reference resolution issues.
  - Set `CACHE_NAME` in `public/sw.js` to match the version (`v2.0.2`) to trigger automatic cache invalidation and SW updates.
  - Implemented `isManual` flag in generator configurations, skipping overlap checks for local `generated` (unuploaded) drafts for manual runners while preserving scheduler safety.

### v2.0.1 (2026-06-11)
- **Cleanup: Unused GPX references**:
  - Removed obsolete fallbacks to `gpx_file` from database methods (`sqlite-db.js`).
  - Removed `gpx_file` reference check and fallback logic from endpoints `/api/upload/:id`, `DELETE /api/activities/:id`, and `GET /api/fit/:filename` (`api.js`).
- **Fix: Version Mismatch**:
  - Aligned frontend version tag in `public/index.html` with `package.json` to resolve version checking popup modal mismatch.

### v2.0.0 (2026-06-10)
- **Feature: FIT route generation (Garmin FIT)**:
  - Transitioned from GPX route format to standard binary Garmin FIT format (`.fit`) using `@markw65/fit-file-writer` to resolve sync badges and calorie calculations on Strava.
  - Standardized device manufacturer IDs for Garmin, Coros, Suunto, Amazfit, Huawei, Samsung, Suunto, Apple.
  - Added automated migration of activities database (renaming `gpx_file` column to `fit_file`) and renamed storage path `data/gpx` to `data/fit`.
  - Switched file naming of generated FIT files and activity external IDs to randomized UUID files (e.g., `uuid-activity.fit`).

### v1.60.7 (2026-06-10)
- **Feature: Custom Upload Limit & Basic Username Badge**:
  - Swapped positioning of Google Fit Account (move to Left Column) and Strava Account (move to Right Column) cards.
  - Added editable `Daily Max Activity` setting (editable integer from `1` to account's `daily_upload_limit`) directly under `Daily Upload Limit`.
  - Extended Custom Time (date/time override) functionality to both GPX Generation and GPX Upload manual flows.
  - Rendered standard pulsing orange `.basic-badge-standard` badge next to athlete name in header and settings panel for basic/standard accounts.
  - Added frontend and backend validations to enforce basic accounts strictly choosing preset device name choices.
  - Skips validation checks against time ranges when target time input is exactly `'00:00'`.
- **Feature: Cache Clearing & Load Optimization**:
  - Implemented service worker unregistration and browser cache purge on both login and logout flows to resolve version mismatch.
  - Reduced default query parameter limit in `loadActivities()` from `10000` to `200` items.
  - Shared fetched local activities globally as `window.localActivities` and reused it in `debugDistrictWeightRatios()`.
  - Prevented parallel redundant API fetches by passing `triggerUpdate = false` to `loadStravaActivities()` on startup.

### v1.60.6 (2026-06-10)
- **Fix: Respect Disabled Auto Schedule on All Time Slots**:
  - Fixed a critical scheduler bug where the second schedule slot (`Schedule 2`) would be registered via `cron.schedule` even if the global `schedule_enabled` was turned off. Now immediately exits and schedules no tasks if `schedule_enabled` is false.

### v1.60.5 (2026-06-10)
- **Feature: Clean Configuration and UI-Only Star Indicators**:
  - Filtered device choices to keep only verified/OK models and untested models, removing failed ones.
  - Device values are stored as clean strings (without `★`) in `limits.js` and database configurations.
  - Added visual star `★` suffixes purely in the HTML datalist options for UI suggestions.
- **Feature: Global Empty Upload Description**:
  - Forced activity upload `description` parameter to be empty (`""`) globally to comply with user preference.
- **Feature: Allowed Devices & Verification Tracking Documentation**:
  - Added `docs/ALLOWED_DEVICES.md` detailing verified/unverified lists and GPX parsing.
  - Added `docs/DEVICE_TESTCASES.md` test verification log.

### v1.60.4 (2026-06-10)
- **Feature: Centralized Caching and Activity Sync Layer**:
  - Implemented centralized in-memory caching of the latest 50 activities with a 30-minute TTL to optimize API load.
  - Automatically runs database synchronization whenever fresh activities are fetched from Strava, marking deleted activities as `removed`.
  - Clears the cache on successful uploads, generate-and-uploads, deletes, or configuration resets.
- **Feature: Swapped GPX Creator & Upload Description**:
  - Swapped metadata properties: GPX `creator` attribute (source) now maps to the full device name (e.g. `Amazfit Balance 2`), and Strava upload `description` maps to the connecting app name (e.g. `Zepp App`).
  - Mapped Amazfit device app connection name to `'Zepp App'` instead of `'Amazfit'`.

### v1.60.3 (2026-06-10)
- **Fix: Automated Deletion Sync from Strava Cloud**:
  - Implemented dynamic database synchronization during generation and scheduler jobs.
  - Automatically identifies local database activities marked as `uploaded` that are no longer present in Strava Cloud, and updates their status to `removed`.
  - This prevents "ghost" activities (deleted on Strava) from remaining as active blockades in the local database and triggering incorrect `NO_VALID_TIME_SLOT` overlap conflicts.

### v1.60.2 (2026-06-10)
- **Fix: Ignore Inactive Activities in GPX Overlap Protection Check**:
  - Filtered `existingActivities` inside `gpx-generator.js` so that local database records with `upload_status` equal to `'failed'`, `'deleted'`, or `'removed'` are excluded from the overlap checks.
  - This prevents failed generation attempts (which store a `failed` record) or deleted/removed activities from locking out subsequent manual generation attempts for the safe-time period.

### v1.60.1 (2026-06-10)
- **Feature: Restored GPX Creator and Mapped Amazfit for Strava Badge**:
  - Reverted the GPX Creator and Upload Description metadata swap to ensure Strava can parse the creator field properly to show the sync source badge.
  - Set the GPX Creator attribute back to the application sync source (retrieved via `getShortDescription(deviceName)`).
  - Set the Strava upload activity description payload back to the full device name (`deviceName`).
  - Updated `getShortDescription` mapping for Amazfit devices to return `'Amazfit'` instead of `'Zepp App'`, allowing Strava's parser to successfully recognize and display the Amazfit sync source badge.

### v1.60.0 (2026-06-10)
- **Feature: Improved GPX Pace Realism and Smoothness**:
  - Implemented `resampleRoute` to resample generated OSRM and fallback points to a uniform 10-meter spacing.
  - This uniform density prevents Strava's parser from creating massive smooth pace "humps" and "valleys" caused by sparse OSRM segments.
  - Clamped the elevation gradient calculation in `generateTimestamps` to max absolute grade of 0.08 to prevent extreme pace spikes on tiny segments.
  - Rounded GPS point timestamps to the nearest second and enforced a minimum of 1-second interval progression between consecutive trackpoints.

### v1.59.0 (2026-06-10)
- **Feature: Swapped GPX Creator and Upload Description for Devices & Fixed Amazfit Badging**:
  - Swapped device name (e.g. Amazfit Active 3 Premium) and short app source (e.g. Zepp App) in GPX creator attribute and Strava activity upload description payload.
  - GPX creator now receives the full watch model name, while the Strava activity description receives the short app source.
  - Updated Apple Watch short source mapping from 'Apple Health' to 'Apple Sport' as requested.

### v1.58.6 (2026-06-06)
- **Feature: Sửa lỗi hiển thị log daily distance 2 lần**:
  - Thêm tham số `logDistance` cho hàm `loadActivities()` (mặc định là `false`) trong `dashboard.js`.
  - Chỉ gọi `loadActivities(true)` tại các luồng khởi tạo chính của `loadDashboard()` hoặc sau khi tạo/xóa/cập nhật hoạt động mới, các luồng cập nhật ngầm (như `loadStravaActivities`) sẽ gọi `loadActivities(false)`.
  - Giúp loại bỏ việc in log duplicate `[Scheduler] Distance covered today` 2 lần khi tải trang.

### v1.58.5 (2026-06-06)
- **Feature: Remove Backend Distance Logging**:
  - Removed the redundant daily distance calculation and logging from the server-side auto-scheduler (`scheduler.js`) to keep logs clean, keeping it exclusively in the browser console.

### v1.58.4 (2026-06-06)
- **Feature: Browser-side Daily Distance Logging**:
  - Added total daily distance calculation and logging to the browser developer console (`[Scheduler] Distance covered today: X.XX km`) on page load and refresh within `dashboard.js`.

### v1.58.3 (2026-06-06)
- **Feature: Distance Logging & Manual Exclusions & Version Bump**:
  - Cleaned up the temporary diagnostics helper file `diag.js` (committing deletion).
  - Explicitly documented that target distance rules are only evaluated for the last cron scheduled run of the day, and never apply to manual generate actions.

### v1.58.2 (2026-06-06)
- **Feature: Robust Deduplication with Time Tolerance**:
  - Replaced exact ISO timestamp matching in the scheduler's daily target distance calculation with a 10-minute time-tolerance window.
  - This prevents minor second/millisecond adjustments from Strava's GPX parsing or cropping from causing deduplication failures (which led to double-counting activities and disabling the remaining target distance calculations).
  - Added a server-side diagnostic script `diag.js` to assist in querying configuration, target date activities, and validating deduplication logic directly on production database environments.

### v1.58.1 (2026-06-05)
- **Feature: Service Worker Skip Cache & UI version badge**:
  - Added service worker exclusions for non-http(s) browser extensions.
  - Cleaned up console log checks and centered target version checker popup.

### v1.58.0 (2026-06-05)
- **Feature: Layout Positioning, Premium VIP Badge UI, Centered Update Popup & Responsive Overflows**:
  - Moved Toast notifications to the top-right corner on both PC and mobile devices.
  - Redesigned the VIP badge indicator in the header to a pulsing gold-gradient element (`.vip-badge-premium`) and wrapped the username in `.auth-username-text` to enable clean truncation on mobile without obscuring the VIP badge.
  - Centered the Update Version notification popup modal in the middle of the screen (on both PC and mobile) and styled it as a small modal with a bouncing rocket icon.

### v1.57.0 (2026-06-05)
- **Feature: Daily Target Distance (5-30km) for Auto-Scheduler**:
  - Implemented toggle target distance enabled and target distance km settings under the Auto Schedule card.
  - Calculated remaining daily target distance in the scheduler for the last slot/activity, applied +/- 50-200m randomness, and strictly clamped it to the user-configured maximum random distance constraint.
  - Disables target distance input controls when the toggle is turned off.

### v1.56.0 (2026-06-05)
- **Feature: Scenic POIs Routing & VIP Custom Device Name Free-Text**:
  - Predefined coordinates for famous lakes, parks, and low-traffic tracks in Hanoi (`RUNNING_POIS`) are used to select starting/traversing waypoints with 70% probability.
  - Replaced Device Name select dropdown with a text input coupled with a datalist presets autocomplete.
  - Implemented backend/frontend validation to restrict custom Device Name strings to VIP accounts only, preventing non-VIP accounts from bypassing security constraints.

### v1.55.0 (2026-06-05)
- **Feature: Refined Scheduler, Simulation Centralization & New Weights Split**:
  - Refined auto scheduler iteration delay execution to run after upload attempt (success or failure) and changed loop block on `NO_VALID_TIME_SLOT` from `break` to `continue` to log all failed tasks.
  - Centralized OSRM route simulation constants (1.5% red light stop probability, 30% weather probability, and durations) in `limits.js` as source of truth.
  - Increased Home weights to `+7.0 / +5.2 / +2.8` and Work weights to `+5.5 / +3.2 / +1.5`.
  - Split Adjacent Boost into same district of last activity (`+2.7`) and neighboring districts (`+1.8`).
  - Randomized the traversed district span (between 1 and `max_district_span`) instead of forcing it to always equal `max_district_span`.

### v1.54.0 (2026-06-03)
- **Feature: Centralized Config Constants under limits.js**:
  - Unified all priority area weights, adjacent boost weights, and activity distance/pace multipliers into `src/config/limits.js` as the single source of truth.
  - Rewrote backend [gpx-generator.js](src/services/gpx-generator.js) to import and read weights dynamically from the configuration.
  - Replaced hardcoded values in frontend HTML files and debugger helper [dashboard.js](public/js/ui/dashboard.js) with dynamic DOM interpolation and configuration loading.

### v1.53.1 (2026-06-03)
- **Feature: Adjusted Priority Area Coverage Weights**:
  - Updated Home coverage weights to `+4.5 (Fully) / +3.2 (Mostly) / +1.5 (Partially)`.
  - Updated Work coverage weights to `+2.8 (Fully) / +1.5 (Mostly) / +0.8 (Partially)`.
  - Synchronized these new weight definitions across backend GPX generator, frontend dashboard weight analyzer, and HTML weight legend table.

### v1.53.0 (2026-06-03)
- **Feature: Upgraded Adjacent District Boost**:
  - Modified Adjacent Boost logic to apply to both the district of the most recent activity itself and all its adjacent (neighboring) districts.
  - Increased Adjacent Boost weight from `+1.2` to `+1.5`.
  - Synchronized weight calculations within frontend dashboard debug tools (correcting Home/Work boosts and Adjacent boost) to align perfectly with backend GPX generator.

### v1.52.9 (2026-06-03)
- **Feature: Synchronized UI Card Titles and Clean Comments**:
  - Updated the Map Card title in the UI to match the exact grouping title: `📍 Map & Priority Areas`.
  - Removed Vietnamese parenthesized translations from the block comments in `src/config/limits.js` for cleaner configuration titles.

### v1.52.8 (2026-06-03)
- **Feature: Restructured Limits Configuration Order**:
  - Reorganized the keys within the central `LIMITS` object in `src/config/limits.js` to match the exact visual display order of settings groups and inputs in the UI.
  - Grouped and commented configuration keys into 6 visual blocks:
    1. Route Configuration (🗺️ Route Configuration)
    2. Map & Priority Areas (Vùng bản đồ & Vùng ưu tiên)
    3. Time Configuration (⏱️ Time Configuration)
    4. Activity Settings (⚙️ Activity Settings)
    5. Auto Schedule (⏰ Auto Schedule)
    6. Hidden / System / Other UI Info (Hệ thống & Thông tin khác)

### v1.52.7 (2026-06-03)
- **Feature: Detailed Activity Type Hints on UI**:
  - Updated the Activity Type description text shown directly below the dropdown selector in the UI.
  - Descriptions are dynamically mapped and translated as follows:
    - Random (misc): `🎲 55% Run, 30% Walk, 15% Ride`
    - Random (rush): `🎲 70% Ride, 20% Run, 10% Walk`
    - Run: `🎲 90% Run, 5% Walk, 5% Ride`
    - Walk: `🎲 90% Walk, 5% Run, 5% Ride`
    - Ride: `🎲 90% Ride, 5% Run, 5% Walk`
  - Triggered the activity type hint update during config loading on page load and reset, ensuring the correct description displays immediately.

### v1.52.6 (2026-06-03)
- **Feature: Dynamic Randomized Activity Type Weights**:
  - Overhauled the Activity Type configuration dropdown to support detailed random weights for all select options:
    - Random (misc) [Default]: 55% Run, 30% Walk, 15% Ride
    - Random (rush): 70% Ride, 20% Run, 10% Walk
    - Run: 90% Run, 5% Walk, 5% Ride
    - Walk: 90% Walk, 5% Run, 5% Ride
    - Ride: 90% Ride, 5% Run, 5% Walk
  - Updated generator and UI tooltip components to dynamically display the exact weights configuration.

### v1.52.5 (2026-06-03)
- **Feature: Customized Activity Multipliers**:
  - Adjusted Walking and Cycling multipliers according to user preference to keep Running as the 1.0x baseline.
  - Walk: Distance x0.55 / Pace x1.7.
  - Cycling (Ride): Distance x2.3 / Pace x0.45.

### v1.52.4 (2026-06-03)
- **Feature: Synchronized Multiplier Baseline**:
  - Re-anchored activity multipliers directly to Running (Run = 1.0x). The Min/Max Pace and Min/Max Distance inputs in Settings now directly represent running values.
  - Walk: Distance x0.55 / Pace x1.75.
  - Cycling (Ride): Distance x2.4 / Pace x0.4.

### v1.52.3 (2026-06-03)
- **Feature: Realistic Activity Type Multipliers**:
  - Adjusted distance and pace multipliers for Walking (`Walk`) and Cycling (`Ride`) in generator and configs to match realistic athletic performance ratios.
  - Walk: Distance x0.55 / Pace x1.4.
  - Cycling (Ride): Distance x2.4 / Pace x0.33.

### v1.52.2 (2026-06-03)
- **Feature: Enriched Insights Chart & Hardened Limit Checks & Role-based Scheduler Colors**:
  - Implemented visual split in Activity Insights chart: activities created by StrAct-Z are shown in orange, and other activities from Strava cloud are shown in purple. Added "StrAct Z" and "Strava Cloud" to the chart legend, and updated tooltips to display detailed splits.
  - Simplified insights chart by removing the duration/time line chart and changing the distance line chart color to yellow (gold/amber) to avoid visual clutter.
  - Hardened daily upload limit checks in the scheduler and API routes by bypassing cache (`forceRefresh = true` parameter) to ensure calculations are based on live cloud data.
  - Standardized next auto-run display styling in scheduler card: neutral grey by default/fallback, Strava Orange for basic users and preview basic theme, and VIP Gold for active VIP users.

### v1.52.1 (2026-06-01)
- **Fix: Restored lastUploaded Variable & Cleanup Stale Migrations**:
  - Restored missing `lastUploaded` query definition inside `/api/generate` and `/api/generate-and-upload` API endpoints.
  - Optimized new version update popup responsive styling on mobile (flex-direction column, full-width button).
  - Cleaned up one-time token salt migration and stale `v1.51.43` `district_key` migration blocks from `sqlite-db.js` and `encryption.js`.

### v1.52.0 (2026-06-01)
- **Feature: Comprehensive System Hardening & Performance Fixes**:
  - Fixed undeclared variable `lastActivity` in auto scheduler causing reference errors in strict mode.
  - Removed duplicate `getActivities` export from Strava API helper.
  - Secured Strava OAuth flow by appending the account ID as the state parameter to prevent CSRF.
  - Enhanced API security by removing the global TLS verification bypass.
  - Hardened sqlite-db operations by adding a whitelist validation check to `updateActivity` parameters to block SQL injection.
  - Replaced hardcoded cryptographic salt with a dynamic environment-based salt configuration, featuring automatic on-startup token migration to re-encrypt existing database tokens with the new salt.
  - Configured auth token cookies with the `SameSite=Lax` attribute.
  - Refactored generation parameters across API endpoints and scheduler into a unified utility helper `buildGeneratorConfig`.
  - Added a scheduled GPX file cleanup cron task running weekly on Sunday at 03:00 AM.
  - Enforced a maximum entries capacity limit (500 items) on local in-memory caches to prevent unbounded growth memory leaks.
  - Optimized PWA service worker with a network-first strategy for dynamic HTML/JS/CSS assets and cache-first for fonts/media/CDNs.
  - Removed duplicate require and double ALTER TABLE migration script.
  - Read Google Fit application version dynamically from `package.json`.
  - Implemented graceful shutdown handles for SIGTERM/SIGINT signals to wait for active scheduler jobs.
  - Added `offset` query parameter for query pagination support.
  - Enabled SQLite WAL (Write-Ahead Logging) journal mode for better concurrency performance.
  - Introduced a public `/health` endpoint for uptime monitoring.
  - Restricted CORS origin matching the configured `BASE_URL`.

### v1.51.56 (2026-06-01)
- **Feature: Adjusted District Weighting Coefficients**:
  - Re-calibrated district selection weights based on Strava Year in Sport and Strava Metro user behaviors (targeting ~60% Home, ~25% City, and ~15% Work in a standard 10-district configuration).
  - Updated Home coefficients to +4.5 (Fully), +3.2 (Mostly), and +1.8 (Partially).
  - Updated Work coefficients to +2.5 (Fully), +1.2 (Mostly), and +0.8 (Partially).
  - Adjusted Adjacent Boost to +1.2 (from +0.8) and aligned system configurations.

### v1.51.55 (2026-06-01)
- **Feature: Updated Supported Devices List**:
  - Added a popular Amazfit watch ('Amazfit T-Rex 3') to the configuration choices, mapping its GPX creator/short description metadata to 'Zepp App'.
  - Removed one of the Coros watches ('Coros Vertix 2S') from the choices, keeping 'Coros Pace 3'.
  - Removed Xiaomi watches from the choices entirely.

### v1.51.54 (2026-05-31)
- **Fix: Restructured Daily Limit Violation to Record FAILED Activities Instead of Early Exit**:
  - Restructured `POST /api/generate-and-upload` daily limit check to run after GPX file generation. If the daily upload limit is exceeded, the activity is still saved to the local database with `upload_status: 'failed'` containing the limit details inside `error_message`, and returns a `403` status.
  - Updated auto scheduler (`scheduler.js`) daily limit checks to run inside the loop after activity generation. If the limit is exceeded, it saves the generated activity as `failed` with the limit error message in the local database and continues loop execution, ensuring users have system history logs that the scheduler executed.

### v1.51.53 (2026-05-30)
- **Fix: Daily Limit Errors, Limit Separation for Offline/Online Generation & Cache Sync**:
  - Modified frontend API helper to return full response metadata on failure, allowing the UI to display the exact backend limit message instead of generic "Upload failed".
  - Exempted local GPX generation route (`/api/generate`) from daily upload limits so users can generate local activities without constraint.
  - Enforced daily limits on manual uploads (`/api/upload/:id`) and background scheduler jobs (`scheduler.js`) to prevent bypassing daily quotas.
  - Resolved cache synchronization issue by invalidating all cached queries for a user during a force refresh of Strava activities.

### v1.51.52 (2026-05-30)
- **Fix: Timezone-Aware Activity Overlap Checking & Safety/Rest Math**:
  - Fixed database activity retrieval in `getActivitiesByDate` to query using absolute UTC intervals matching the local Vietnam (+07:00) day, preventing morning activities (00:00 - 06:59 AM local time) from being ignored during overlap checks.
  - Updated Strava activity filters in API routes and scheduler to filter based on `start_date_local` instead of UTC `start_date` to prevent overlap failures.
  - Corrected overlap calculation formulas in `gpx-generator.js` by subtracting the existing activity's rest duration from the starting boundary of the blocked range, and updated `isOverlap` check to correctly verify the start-time forbidden range `[aStart - safeMs - aRestMs, aEnd + safeMs + aRestMs]`.

### v1.51.51 (2026-05-30)
- **Feature: Device Choices, App Sync Source Customization & Manual Badge Fix**:
  - Dynamically mapped GPX creator parameter to respective device brand application (e.g. "Garmin Connect", "Huawei Health", "Samsung Health", "COROS") to restore native sync source icons/labels at the bottom of Strava.
  - Simplified Strava description text box to display only the specific watch device name, avoiding the redundant two-line description.
  - Updated Device Name choices: removed Garmin Enduro 3, updated Apple Watch Series 10 to 11, Samsung Galaxy Watch 7 to 8, Huawei Watch GT 5 Pro to Watch GT 6 Pro, Huawei Watch Fit 3 to Watch Fit 5 Pro, and added Coros Pace 3 and Coros Vertix 2S (with COROS sync source mapping).
  - Fixed missing `created_by: 'Manual'` field in `/generate-and-upload` API route so that manually created activities correctly display the `MANUAL` badge in local history.
  - Adjusted Hanoi district weights: Work place Partially coverage boost to +0.3 (from +0.2), Boost Adjacent to +0.8 (from +0.5), Home Fully to +1.5 (from +1.0), and Work Fully to +1.0 (from +0.8).

### v1.51.50 (2026-05-30)
- **Feature: Output Realism & Upload Metadata Optimization**:
  - Resolved activity categorization bug: Returned resolved `activityType` from generator and passed it to Strava upload to prevent resolved random activities from defaulting to "Workout" (Tập luyện). This automatically restores Pace (Nhịp độ) in min/km and the Pace chart on Strava for Run/Walk activities.
  - Added short activity descriptions mapped to chosen device (e.g. "Garmin Connect", "Huawei Health", "Samsung Health", etc.).
  - Added Garmin TrackPointExtension schema location in GPX XML header to ensure Strava successfully parses heart rate and cadence extensions.
  - Optimised elevation generator to clamp within 2m-20m and smoothed out high-frequency noise to yield a realistic 1m-5m elevation gain on Strava.
  - Fixed responsive layout wrapping of the Avoid Workhours time inputs by implementing a CSS flexbox wrapping container to stack items automatically on narrow settings cards.

### v1.51.49 (2026-05-29)
- **UI & Debug: Responsive Layout Fixes & Console Log Formatting**:
  - Filtered out unselected/disallowed districts (0% probability) and formatted the allowed districts weight ratios debug log as a clean table using `console.table()` to save console space.
  - Resolved responsive layout cramping of the Activity Areas Map card by wrapping header action buttons and stacking the 2-column map info grid into a single column at viewport widths under 1100px.

### v1.51.48 (2026-05-29)
- **Feature: Frontend District Weight Ratios Debug Utility**: Added `debugDistrictWeightRatios()` helper function on the client dashboard. It automatically runs on page load/refresh and prints out a detailed analysis of Hanoi districts, their allowed status, calculated weight values (with Home/Work and Adjacent boost breakdowns), and their final selection percentages to the browser console.

### v1.51.47 (2026-05-29)
- **Debug: District Weight Ratios Logs**: Added console log statements to display calculated weight values and percentage distributions of allowed Hanoi districts prior to performing the weighted selection in GPX generator.

### v1.51.46 (2026-05-28)
- **Fix: Live District Borders (Activity Areas) Map Color Update**: Resolved issue where map borders (District highlights) did not change color when user used "Preview Basic Theme" or "Restore to VIP Theme". Changed `getDistrictStyle` in `map.js` to dynamically determine the VIP status using body classes instead of `window.userRole` (which doesn't change on preview). Restored original static colors for Home (#ff7800) and Work (#3b82f6) circles and legend text.

### v1.51.45 (2026-05-28)
- **Fix: Live Activity Area Circles Color Update**: Updated Leaflet maps' Activity Areas (Home/Work) circle colors to dynamically update style using CSS variables when toggling themes (VIP Gold vs. Basic) or previewing. Also updated the frontend legend text colors in `index.html` to reflect theme variable changes properly.

### v1.51.44 (2026-05-28)
- **Clean: Removed Stale Configurations**: Cleaned up the deprecated `district_key` configuration parameters completely across the frontend configuration panel (`config.js`), the backend endpoint (`api.js`), and the scheduled runner (`scheduler.js`) to prevent any potential storage of unused parameters in `user_config` database table.
- **Fix: Live Map Color Update**: Ensured the Leaflet maps' polygon colors update immediately when switching themes between VIP Gold and Basic without requiring a page refresh.

### v1.51.43 (2026-05-28)
- **Fix: Weighted District Selection Bug**: Fixed root cause of all activities generating in Hoàn Kiếm. The `districtKey` parameter in `gpx-generator.js` had a hardcoded default of `'hoan_kiem'` which bypassed the entire weighted random selection algorithm whenever `district_key` was not set in the user's DB config. Changed default to `null` so the code correctly falls into the weighted probability path. Also fixed the unknown-key fallback to use random from `allowedDistricts` instead of hardcoded `'hoan_kiem'`.
- **UI: Refactor Daily Upload Limit to static HTML**: Moved the Daily Upload Limit input from a dynamically generated JS template string in `auth.js` to a static HTML element in `index.html`. The JS (`renderAccountInfo`) now only injects athlete-specific dynamic data (avatar, name, ID, VIP badge) into `#accountProfile`.

### v1.51.42 (2026-05-28)
- **UI: Expanded Daily Upload Limit Width**: Removed the wrapping `.form-row` from the Daily Upload Limit input field in `renderAccountInfo` within `auth.js`, allowing it to span the full card width (100%) to match other settings input layouts.
- **UI: Form Layout Consistency Rule**: Established a design rule under Theme Standards requiring all standalone settings inputs to occupy the full card width (100%) and avoid single-child `.form-row` containers.

### v1.51.41 (2026-05-28)
- **Database: Thread-safe DB Initialization**: Wrapped `getDb()` initialization inside a cached Promise pattern. If multiple endpoints query the session/database concurrently on startup, it will open the SQLite database, execute table creation, and run migrations exactly once, resolving concurrent SQLITE_BUSY / locked database issues.
- **Middleware: Authorization Header Fallback**: Re-added support for the `Authorization` header fallback in both `authenticateToken` and `requirePageAuth` middleware for full API client compatibility.
- **UI: Robust Dashboard Error Handling**: Updated the dashboard frontend to handle non-array error responses gracefully from `/api/strava-activities` and `/api/insights`, avoiding client-side runtime crashes. Added detailed server-side logs to API catch blocks.

### v1.51.40 (2026-05-28)
- **Security: BAC (Broken Access Control) Prevention**: Updated authentication middleware to query the SQLite database on each request to fetch the fresh, latest user role instead of trusting stale/manipulated JWT cookie payloads.
- **Security: Server-Side Parameter Overrides Validation**: Enforced `validateConfig` on overrides passed via body parameters to manual GPX generation endpoints (`POST /api/generate` and `POST /api/generate-and-upload`). This prevents normal users from using custom HTTP clients to bypass VIP limits.
- **Security: Time Parameters Validation**: Added server-side validation checks for all custom time settings (e.g. format and boundary checks for `min_time`, `max_time`, and work hours) to prevent malformed values from bypassing safety restrictions.
- **Security: GPX Ownership Validation**: Secured the GPX file download endpoint (`GET /api/gpx/:filename`) by validating file ownership in the SQLite activities database, preventing IDOR (Insecure Direct Object Reference) file disclosure.

### v1.51.39 (2026-05-23)
- **Config: Safe Time Range Bounds**: Expanded the allowable range for safe time buffer (`overlap_protection_minutes`) to 15-45 minutes for Normal accounts and 15-90 minutes for VIP accounts (updated in `limits.js`).
- **Logic: Rest Time Pass-Through & Persistence**: Fixed a bug where `rest_time_percent` was not properly persisted and passed down to the GPX generator engine. Updated the `/generate` and `/generate-and-upload` route handlers to pass correct override configurations down to the generator.
- **Maintenance: Client-Side Version Mapping**: Bumped version to v1.51.39 to align frontend version checking with the `/api/version` endpoint.

### v1.51.38 (2026-05-23)
- **Logic: Robust Toggle Override Evaluations**: Fixed boolean toggle overrides (such as `use_osrm`, `sim_weather`, `sim_redlights`, `heart_rate_enabled`, and `boost_adjacent`) in route handlers to robustly check both boolean and string values. Fixed bug where disabled `sim_weather` and `sim_redlights` parameters were ignored and always active during GPX generation by properly passing these options from config to route-engine generator functions.

### v1.51.37 (2026-05-23)
- **Feature: 2025-2026 Sports Watch Devices**: Updated device name configuration choices in both frontend select list and backend database/generator validation options to contemporary 2025-2026 models (such as Garmin Forerunner 975, Garmin Fenix 8 Solar, Garmin Enduro 3, Apple Watch Ultra 3, Apple Watch Series 10, Samsung Galaxy Watch Ultra, Samsung Galaxy Watch 7, Huawei Watch GT 5 Pro, Huawei Watch Fit 3, Xiaomi Watch S4 Sport, Strava Android App). Set `Garmin Forerunner 975` as the new system-wide fallback/default device name.

### v1.51.36 (2026-05-23)
- **UI: Separate Time Configuration Card**: Extracted Safe Time and Time Configuration into its own "Time Configuration" panel. Added an editable Rest Time (%) slider/input (range 0-100), and left-aligned the Custom Time toggle switch. Relocated Daily Limit into the Strava Account panel.
- **Logic: Rest Time Buffer**: Incorporated rest time buffer (percentage of preceding activity duration) into the Safe Time interval spacing check within `gpx-generator.js`.
- **Logic: Heart Rate Prevention**: Ensured heart rate data is fully stripped from GPX points when Heart Rate Data is disabled.

### v1.51.35 (2026-05-23)
- **Feature: Customizable Device Name**: Added configuration choice to set GPX creator device metadata (such as Garmin, Apple Watch, Samsung, Huawei Fit, Xiaomi, Strava Android App).
- **Logic: Target Time Fallback**: Handled `00:00` Target Time by falling back to the user's global random bounds.
- **UI: Tooltip Fixes and Relocations**: Fixed incorrect tooltip displays for heart rate zones, avoid workhours, random bounds, history lists, and relocated map/schedule icons.

### v1.51.34 (2026-05-19)
- **UI: Recolor Chart Series**: Adjusted Activity Insights chart colors:
  - **Activities** (stacked bar): Orange (`rgba(252, 76, 2, 1)`).
  - **Distance** (line): Blue (`rgba(59, 130, 246, 1)`).
  - **Duration** (line): Yellow (`rgba(234, 179, 8, 1)`).

### v1.51.33 (2026-05-19)
- **UI: Insights Color Palette Shift**: Swapped series colors on the Activity Insights chart:
  - **Activities** (stacked bar): Orange (`rgba(252, 76, 2, 1)`).
  - **Distance** (line): Blue (`rgba(59, 130, 246, 1)`).
  - **Duration** (line): Yellow (`rgba(234, 179, 8, 1)`).

### v1.51.32 (2026-05-19)
- **UI: Remove Line Charts Background Fill**: Disabled gradient fill for Distance and Duration line datasets (set `fill: false`) to show clean boundary lines.

### v1.51.31 (2026-05-19)
- **Config: Default Max Schedule Count**: Set default value of `schedule_count_max` to `1` (previously `2`) in both backend db schema configuration (`sqlite-db.js`) and validation rules (`limits.js`).
- **UI: Color Palette Swapping**: Updated Activity Insights chart color scheme:
  - **Activities** is now blue (`rgba(59, 130, 246, 1)`).
  - **Distance** is now green (`rgba(16, 185, 129, 1)`).
  - **Duration** is now orange (`rgba(252, 76, 2, 1)`).

### v1.51.30 (2026-05-19)
- **UI: Stacked Bar Chart for Activities**: Refactored the Activity Insights count dataset into stacked bar sub-datasets so that each activity is represented as a single block segment (1 activity = 1 box).
- **UI: Scaled Down Axes**: Hidden the 3rd y-axis (`y2`) to clean up chart layout. Chart only displays `km` on the left axis and `min` on the right axis. Legend filters out sub-datasets to show a single clean "Activities" item.
- **UI: Tooltip Optimization**: Consolidated tooltip output for stacked sub-datasets into a single hover value displaying `Activities: X`.
- **UI: Reverted Card Subtitles**: Changed Vietnamese source tags on the 4 stats cards back to their original `(Generated & stored in local DB)` English captions.

### v1.51.29 (2026-05-19)
- **Logic: Database Stats Calculation**: Reverted client-side calculations for the 4 dashboard stats cards. Calculated `Total Activities` (all-time, all statuses in DB), `Uploaded` (strictly status is `uploaded`), `Total Distance`, and `Total Duration` (sum of `distance_km` and `duration_min` for `uploaded` and `generated` statuses only) directly in backend SQL database stats query.
- **UI: Label Data Sources**: Sourced descriptions of 4 cards from `Local DB` and Activity Insights from `Strava Cloud` in `index.html`.
- **UI: Insights Chart 3-Series**: Refactored `updateActivityChart` to render 3 series: Activity Count (bar, `y2` axis right offset), Distance (line, `y` axis left), and Duration (line, `y1` axis right).

### v1.51.28 (2026-05-19)
- **Logic: Auto-schedule Quota & Limit Separation**: Removed `daily_upload_limit` checking from automated scheduler. Daily limits now only apply to manual generations. Capped `taskCount` safely against system max but independent of daily counts.
- **Config: Max Schedule Count Limit**: Hardcoded `schedule_count_max.max` to `2` for both Normal and VIP roles, preventing VIP users from spawning 3 events per schedule slot.
- **Feature: Client Version Checker**: Added `/api/version` endpoint to return version from `package.json`. Frontend performs periodic checks. If client version (retrieved from UI small tag) differs from backend, shows a popup modal requesting reload. Click-to-update unregisters service workers, clears cache keys, and performs a hard reload.
- **UI: Grammar & Table Fixes**: Updated weight description table in `index.html` to match actual backend weights (+1.0/+0.8/+0.5 for Home, +0.8/+0.5/+0.2 for Work). Corrected English grammar on VIP card banner ("✨ VIP Account Active!").

### v1.51.27 (2026-05-19)
- **Feature: FAILED Activity Status**: Added a 5th activity status `failed` (alongside uploaded/generated/deleted/removed). Saved to DB with `error_message` when generation is impossible.
- **Logic: NO_VALID_TIME_SLOT Guard**: `gpx-generator.js` now throws a named error (`err.code = 'NO_VALID_TIME_SLOT'`) instead of silently falling back to `Date.now()` when all time slots are blocked by workhours + existing activities.
- **API: 409 Response**: Both `/generate` and `/generate-and-upload` routes catch `NO_VALID_TIME_SLOT`, save a `failed` DB record, and return HTTP 409 with a user-friendly Vietnamese message.
- **Scheduler: Graceful Handling**: Scheduler catches `NO_VALID_TIME_SLOT` per-slot, saves a failed record, then `break`s the retry loop instead of crashing or retrying.
- **UI: FAILED Badge**: New `.status-badge.failed` CSS class (bold red, higher opacity than deleted). Badge shows error_message as tooltip title.
- **UI: Toast Warning**: Frontend shows ⏰ warning toast (not error) when 409 is received from generate actions.

### v1.51.26 (2026-05-17)
- **Cleanup: Remove Google Fit Sync**: Completely removed the "Sync to Google Fit" activity upload feature from UI (`cfgSyncGoogleFit` toggle) and backend (`scheduler.js`, `api.js`). Google Fit now only reads/displays step counts.
- **UI: Tooltip Fallback**: All `data-tooltip` attributes in `index.html` are now set to `"?"` as fallback. Full tooltip content is declared exclusively in JS (`config.js`) to avoid duplication.

### v1.51.25 (2026-05-17)
- **Fix: Mobile Responsive**: Comprehensive mobile layout fixes. `.form-row` stacks to 1-col at ≤768px. Map card buttons wrap via `.map-card-actions`. History controls stack via `.history-card-controls`. District checkboxes: 2-col at 600px, 1-col at 500px. Quick actions: 2×2 grid.

### v1.51.24 (2026-05-17)
- **Logic: Adjacent District Boost**: Auto-adds +0.5 weight to districts adjacent to the most recent uploaded/removed activity's district. Toggle `boost_adjacent` (default: enabled). `ADJACENT_DISTRICTS` mapping in `src/config/districts.js`.
- **Logic: Reduced Home/Work Weights**: Home: Fully+1.0/Mostly+0.8/Partially+0.5. Work: Fully+0.8/Mostly+0.5/Partially+0.2.
- **DB: `getLastUploadedActivity`**: New helper in `sqlite-db.js` to fetch the most recent uploaded or removed activity.

### v1.51.23 (2026-05-17)
- **Logic: Activity Areas Coverage**: Cập nhật thuật toán tính toán mức độ bao phủ giữa khu vực ưu tiên và các quận. Thay vì dùng khoảng cách tâm, thuật toán mới sử dụng công thức tính diện tích giao nhau (Intersection Area) chia cho diện tích của vòng tròn nhỏ hơn.
- **Fairness**: Giải quyết triệt để sự bất cân xứng do diện tích các quận khác nhau, đảm bảo mọi quận đều được xét ưu tiên một cách công bằng (Ratio >= 0.85 cho Fully, >= 0.35 cho Mostly).

### v1.51.22 (2026-05-13)
- **UI: Activity Source Style**: Updated the source badge color to neutral grey (`var(--text-secondary)`) to match the district labels.

### v1.51.21 (2026-05-13)
- **UI: Refined Schedule Labels**: Renamed slots to "Mốc thời gian 1" and "Mốc thời gian 2".
- **UX: Unified Tooltip**: Moved schedule documentation to a single common tooltip in the card header.

### v1.51.17 (2026-05-13)
- **Feature: Dual-Slot Scheduling**: Added support for configuring up to two independent daily schedule times.
- **UI: Dynamic Slots**: Introduced "+ Add Time Slot" and "Remove" buttons to toggle the second schedule slot.
- **Logic: Multi-Cron Support**: Refactored the backend scheduler to manage multiple cron jobs per account simultaneously.

### v1.51.16 (2026-05-13)
- **Fix: CSS Compatibility**: Added standard `background-clip` properties to resolve warnings in `components.css` and `theme.css`.

### v1.51.15 (2026-05-13)
- **UX: Mobile Responsiveness**: Implemented a comprehensive responsive design. Grids now stack vertically on small screens, the header supports wrapping, and activity list items are optimized for narrow displays.
- **UI: Utility Classes**: Introduced `.grid-responsive` to standardize layout behavior across devices.

### v1.51.14 (2026-05-13)
- **Fix: Layout Corruption**: Resolved an issue in `index.html` where Avoid Workhours inputs were duplicated and corrupted.
- **Fix: JS Null Pointer**: Fixed a crash in `loadConfig` caused by attempts to set values on non-existent UI elements (`cfgCustomMaxTime`).
- **Logic: Safe UI Updates**: Introduced `setVal` and `setChecked` helpers in `config.js` to prevent future null pointer errors when UI elements are missing.

### v1.51.12 (2026-05-13)
- **Standard: 24h Time Format**: Standardized all time inputs and displays to use the 24-hour format (`HH:mm`).
- **UI: 24h Enforcement**: Added `lang="en-GB"` to time inputs to encourage 24h rendering in browsers and updated all tooltips/labels to emphasize the 24:00 format.

### v1.51.11 (2026-05-13)
- **Map UI Restoration**: Restored the "count/max" format and specific colors (red/green/orange/blue) for the Activity Areas info display.
- **State Persistence Fix**: Ensured map position, zoom, and lock state are correctly loaded from the database on page refresh.
- **Save Logic Update**: The `Save` button now persists the latest map view and auto-locks the map as intended.

### v1.51.10 (2026-05-13)
- **UI: Full-width Workhours**: Reorganized the Avoid Workhours layout to occupy the full row width, with each time range taking up exactly 50%.
- **Logic: 24h Time Format**: Standardized time formatting across the entire application to use 24-hour notation (hour12: false), ensuring consistency in both UI and server logs.

### v1.51.9 (2026-05-13)
- **UI: Refined Time Config**: Streamlined the Time Configuration interface by making Random Time Bounds standard-sized, removing redundant borders from Avoid Workhours, and simplifying Target Time to a single input for precise scheduling.
- **Logic: Fixed-Time Scheduling**: Enhanced GPX generation to support exact-time scheduling (Custom Time mode) while maintaining safety checks against work hours and overlapping activities.

### v1.51.8 (2026-05-13)
- **UI: Time Configuration Overhaul**: Separated "Random Time Bounds" into a global setting that remains visible regardless of the "Custom Time" toggle.
- **UI: Target Time Validation**: Renamed "Time Range" to "Target Time" for GPX generation and added validation to ensure it stays within the global "Random Time Bounds".
- **Logic: Weekday-Only Workhours**: Updated "Avoid Workhours" logic to only apply on weekdays (Mon-Fri). Weekend activities are no longer restricted by work hour settings.

### v1.51.7 (2026-05-13)
- **UX: Auto-Lock Map**: Implemented automatic map locking when saving "Activity Areas". This secures the map view immediately after configuration and persists the locked state to the database.

### v1.51.6 (2026-05-13)
- **Fix: Config Validation**: Resolved a bug in `getLimits` that caused fields without explicit `max` limits (like `map_lat`) to default to a maximum of `0`, leading to "400 Bad Request" errors during save.

### v1.51.5 (2026-05-13)
- **Feature: Map View Persistence**: Enabled saving of map position (lat/lng) and zoom level when saving Activity Areas.
- **Logic: Persistence Rules**: Refined the behavior of "Refresh" (restores saved view) vs "Reset" (resets view to default but keeps markers).
- **Documentation**: Updated `ARCHITECTURE.md` and added a "Read Documentation" rule to `AI_RULES.md`.

### v1.51.4 (2026-05-13)
- **UI: Logic Refinement**: Hidden the "View" button for activities in the `REMOVED` state. The button is now only visible for `UPLOADED` activities that exist on Strava Cloud.

### v1.51.3 (2026-05-13)
- **Fix: Config Persistence**: Resolved a critical issue where Route Configuration (Allowed Districts) changes were not saved because of a key mismatch (`selected_districts` vs `allowed_districts`) between the frontend and backend validation logic.
- **Consistency**: Standardized the district selection key to `selected_districts` across `limits.js`, `validation.js`, and the frontend.

### v1.51.2 (2026-05-13)
- **Activity Area Limits**: Refined limits for preferred activity areas on map.
  - **Home Point**: Max 1 for all accounts (VIP and Normal).
  - **Work Point**: Max 2 for VIP, Max 1 for Normal.
- **Dynamic Radius**: Circle radius slider in UI now dynamically respects the `scale_radius` limits (3000m for Normal, 4000m for VIP).

### v1.51 (2026-05-13)
- **Major Logic Refinement**: Completed the overhaul of data synchronization and log preservation logic.
- **Sync**: Improved cross-check accuracy using a 200-item cloud activity buffer.
- **Privacy & Logs**: Transitioned to mandatory soft-delete for all activity records to maintain permanent history.
- **Reliability**: Fixed `Reset` function crash by implementing missing backend methods.

### v1.50.40 (2026-05-13)
- **Feature: Log Preservation**: Removed `clearActivities` from the configuration reset flow. History is now preserved during reset.
- **Logic: Soft-Delete**: Updated `deleteActivity` and API routes to ensure activities are only soft-deleted (status changed to `deleted` or `removed`) to maintain a persistent log.
- **UI UX**: Reverted Reset confirmation message to exclude history clearing.

### v1.50.39 (2026-05-13)
- **Fix: Data Asynchrony**: Improved the cross-check logic for "Local Generated History" status mapping. It now uses a 200-item buffer from Insights data instead of paged Cloud Activities (10 items), preventing false "REMOVED" status for older activities.
- **Fix: Reset Function**: Implemented missing `clearActivities` backend method in `sqlite-db.js` to prevent crashes when resetting configuration.
- **UI UX**: Updated Reset confirmation message to be more explicit about clearing local history.
- **Cache Management**: Unified cloud activity reset logic in `loadDashboard`.

### v1.50.38 (2026-05-13)
- **Bug Fix**: Fixed a validation error where `activity_type` could not be saved because its limit defaulted to 0.
- **Limit Synchronization**: Added `min: 1` and `max: 1` to `activity_type` in `limits.js` to ensure proper validation for single-choice selections.
- **VIP Perk Update**: Increased the `home_count` limit for VIP users to 2, matching the previously updated `work_count` limit.

### v1.50.37 (2026-05-13)
- **Bug Fix**: Resolved `ReferenceError: center is not defined` in `addActivityCircle` function (map.js).
- **Dynamic Limits**: Replaced hardcoded activity area limits with dynamic values from `sysLimits` (allowing up to 2 areas for VIP).
- **Localization**: Updated map interaction toasts to Vietnamese for consistency with the rest of the UI.

### v1.50.36 (2026-05-13)
- **Google Fit Sync Optimization**: Refactored the Google Fit integration to use more reliable data aggregation and simplified the dataset patching logic.
- **Role Management Guide**: Finalized the documentation for manual VIP role downgrades.
- **UI & Logic Cleanup**: Removed legacy Google Fit clear-queue endpoints and consolidated frontend dashboard logic.

### v1.50.35 (2026-05-12)
- **Manual Role Management**: Added documentation to `README.md` for manual account role downgrades (VIP to Normal) via Node.js CLI.
- **Testing Standard**: Established a pattern for manual database overrides during the testing phase.

### v1.50.34 (2026-05-12)
- **VIP Logo Fix**: Corrected issue where the VIP logo text appeared solid orange and the icon box was empty.
- **Text Clipping Isolation**: Moved `background-clip: text` from the `.logo` container to the inner `span` for VIP users to prevent it from clipping the icon box and making inner text transparent.
- **Variable Sync**: Updated `--gradient-premium` for VIP users to ensure the gold icon box matches the theme.

### v1.50.33 (2026-05-12)
- **Normal Theme Refinement**: Removed text gradients from `.logo` (title) and `.stat-value` (stats) in Normal/Fallback themes, using solid colors instead for better readability.
- **Button Gradient Restoration**: Restored the original bright orange/grey gradients for buttons (`--gradient-primary`) to maintain UI consistency.
- **Icon Premium Logic**: Introduced `--gradient-premium` specifically for icon boxes to keep the dark-start "VIP-like" aesthetic without affecting text clarity.

### v1.50.32 (2026-05-12)
- **Darker Grey Fallback**: Darkened the fallback grey variables (`#4b5563`) for a more "Stealth" and premium feel.
- **Premium Gradients Overhaul**: Updated `--gradient-primary` for both Fallback and Normal themes to use multi-stop gradients (starting from deep dark) mimicking the VIP aesthetic.
- **UI Depth**: Enhanced `--shadow-glow` and `--body-glow` intensity for better visual depth in non-VIP themes.

### v1.50.31 (2026-05-12)
- **Theme Fallback Overhaul**: Changed default CSS variables to grey/neutral to prevent orange flash for VIP users.
- **Role-Based Classes**: Implemented `.is-basic` class for the Strava Orange theme and updated logic to toggle between `.is-basic` and `.is-vip`.
- **Variable Synchronization**: Replaced hardcoded orange hex/rgba values in `layout.css` and `components.css` with CSS variables (`--strava-orange`, `--strava-orange-glow`, etc.).
- **Improved Initial Load**: Neutral fallback ensures a premium feel during the brief authentication/stats fetching phase.

### v1.50.30 (2026-05-11)
- **Capitalization Fixes**: Standardized all tooltips and UI labels to Sentence Case.
- **Inheritance Fix**: Added `text-transform: none` to `.tooltip-icon` to prevent tooltips from inheriting uppercase styling from parent containers.
- **Localized Labels**: Updated Map Info grid labels to Vietnamese sentence case ('Khóa bản đồ', 'Điểm Nhà', etc.).
- **Consistent Roles**: Standardized role names to capitalized 'Basic' and 'VIP' in tooltips.

### v1.50.29 (2026-05-11)
- **Map Info Structure**: Separated map stats into a 2-row grid for better readability.
- **Section Headers & Hints**: Added dedicated titles ('Hoạt động ưu tiên', 'Trọng số tác dụng') and hint icons for all 4 map configuration items.
- **Metadata Documentation**: Unified hints for Map Locked, Home/Work points, and Scale Radius via the dynamic configuration system.
- **UI Polish**: Improved spacing and alignment for the Activity Areas card body.

### v1.50.28 (2026-05-11)
- **Map Hint Refinement**: Updated Activity Areas tooltip to explain the 1:1 base ratio and additive boost system.
- **UI Optimization**: Removed redundant limit lists from the Map tooltip as they are now prominently displayed in the stats grid and boost table.
- **Educational Context**: Improved examples in hints to clearly demonstrate the mathematical priority calculation for districts.

### v1.50.27 (2026-05-11)
- **Map Activity UI Overhaul**: Added a dedicated stats grid and boost table to the Activity Areas card.
- **Enhanced Status Monitoring**: Real-time display for Map Lock status, marker counts (Home/Work), and current radius limits.
- **Boost Logic Documentation**: Integrated a visual table explaining the additive boost system (+2.0/1.5/1.0 for Home, +1.2/0.8/0.4 for Work) based on coverage.
- **Logic Sync**: Ensured UI values reflect the underlying additive boost system for better user transparency.

### v1.50.26 (2026-05-11)
- **Map Activity Documentation**: Enhanced Activity Areas Map hint with weight and limit details (Home/Work points, Radius).
- **Dynamic Tooltips**: Integrated Activity Areas metadata into the unified dynamic tooltip system in `config.js`.
- **Role-Based Scaling**: Updated limits for map markers (Normal: 1, VIP: 2) and radius (Normal: 3km, VIP: 4km) to reflect premium features.

### v1.50.25 (2026-05-11)
- **UI Documentation**: Added informational tooltips to History and Cloud Activities headers to explain status mapping and activity types.
- **Enhanced Transparency**: Clear definitions for UPLOADED, GENERATED, DELETED, and REMOVED states now visible via UI hints.

### v1.50.24 (2026-05-11)
- **Status Logic Optimization**: Simplified history status to a single badge system (Uploaded, Generated, Deleted, Removed).
- **Cross-Check Optimization**: Status mapping now leverages cached Strava data, reducing redundant API calls.
- **Backend Persistence**: Modified `getActivities` to include soft-deleted activities in fetch results, ensuring full history logging as requested.
- **Improved UI/UX**: Tooltips now provide clear explanations for each of the 4 unified states.

### v1.50.23 (2026-05-11)
- **Local History Overhaul**: Added time filter (Last 3/5/7/14/30/90 days) to Local Generated History.
- **Two-Status Event Logic**: Implemented "Tình trạng" (Generated/Deleted) and "Đồng bộ" (Uploaded/Not Uploaded) badges for each local activity.
- **Strava Cross-Mapping**: Local activities now cross-check against Strava Cloud data to identify activities deleted from Strava while maintaining local logs.
- **Enhanced Status UI**: Redesigned status badges with semantic colors (Yellow for Active, Red for Deleted, Green for Uploaded, Blue for Local Only).

### v1.50.22 (2026-05-11)
- **Range Logic Fix**: Optimized `buildRangeString` to display single values instead of ranges (e.g., "2" instead of "2-2") when min and max are equal for a specific user role.
- **Improved Information Density**: Tooltips now accurately reflect fixed limits versus variable ranges, reducing user confusion.

### v1.50.21 (2026-05-11)
- **UI UX Polish**: Moved Daily Upload Limit tooltip to the right for better visibility on small screens.
- **Improved Metadata**: Updated `daily_upload_limit` with detailed "Tác dụng" description and localized label.
- **Heart Rate Education**: Enhanced HR Zone examples with more descriptive, person-centric scenarios.

### v1.50.20 (2026-05-11)
- **Syntax Fix**: Restored missing `user_age` key in `limits.js` that caused "Type annotations" errors in JavaScript.
- **UI Finalization**: All tooltips are now fully dynamic and follow the improved map-based hint format.

### v1.50.19 (2026-05-11)
- **Centralized Tooltip Architecture**: Successfully migrated all UI tooltips to a dynamic system powered by `limits.js`.
- **Special Format for Map Multipliers**: Implemented a cleaner format for Multiplier and HR Zone tables (Label/Tác dụng/Ví dụ) without technical jargon.
- **Improved Semantic Labels**: Updated labels for User Age and Heart Rate Data to include English and Vietnamese descriptions.

### v1.50.18 (2026-05-11)
- **Metadata Synchronization**: Updated simulation and activity metadata in `limits.js` to ensure tooltips correctly reflect detailed effects on metrics (HR, Pace, Time).
- **Tooltips Polish**: Fixed a bug where manual UI tooltips were overwritten by the dynamic configuration loader.

### v1.50.17 (2026-05-11)
- **Advanced UI Polish**: Finalized Activity Settings layout with Min/Max Distance on the same row and Activity Type full-width.
- **Detailed Simulation Hints**: Updated tooltips for Weather Simulation and Red Lights to explain specific effects on Heart Rate, Elapsed Time, and Pace.
- **Improved Transparency**: Added titles and hints for all reference tables (Distance/Pace Multipliers, HR Zones) to explain their functional impact.

### v1.50.16 (2026-05-11)
- **Advanced UI Layout**: Reorganized Activity Settings with dedicated multiplier tables for Distance and Pace, mimicking the HR Zones format.
- **Improved Hierarchy**: Grouped Min/Max inputs into single rows for better vertical density.
- **Consistency Fix**: Reverted labels to uppercase (WALK, RUN, RIDE) for better visibility across all reference tables.

### v1.50.15 (2026-05-11)
- **UI Refinement**: Reorganized Activity Settings by moving Distance inputs near Activity Type and adding a readonly multipliers reference.
- **Visual Polish**: Standardized Heart Rate Zones with lowercase labels and cleaner typography (non-bold).
- **Metadata Update**: Fixed tooltips for Heart Rate Zones and Activity Type to show correct default values.

### v1.50.14 (2026-05-11)
- **Fix Safe Time Logic**: Improved activity overlap prevention by accounting for the estimated duration of new activities during time randomization.
- **Scheduler Update**: Fixed a bug where auto-generated activities in the same job could overlap because they weren't aware of each other's schedules.
- **Improved Validation**: Standardized time selection to avoid working hours and existing activities more robustly.

### v1.50.13 (2026-05-11)
- **AI Rule Update**: Updated versioning rules to exclude `README.md`'s first line from automatic version bumps.
- **Documentation Policy**: Standardized `README.md` as a feature/setup guide rather than a strict version tracker.

### v1.50.12 (2026-05-11)
- **Google Fit UI Polish**: Integrated the official Google Fit logo and refined the status display text for a more premium look.
- **Visual Branding**: Updated both connection and connected states to use consistent Google Fit branding.
- **Maintenance**: Updated Service Worker cache version.

### v1.50.11 (2026-05-11)
- **Fix Scheduler Bug**: Resolved an issue where "Min Count" would reset from 0 to 1 after a page reload due to incorrect falsy value handling in the UI.
- **Improved Logic**: Updated scheduler initialization to properly handle numeric 0 values.

### v1.50.10 (2026-05-11)
- **UI Cleanup**: Removed the redundant "Logout System" button from the Strava Account card.
- **Visual Consistency**: Standardized the "Disconnect Strava" button style to match the Google Fit disconnect button (outline-danger).
- **Maintenance**: Updated Service Worker cache version.

### v1.50.9 (2026-05-11)
- **Unified Caching & Refresh**: Implemented a backend cache layer for Google Fit stats and unified it with Strava Cloud activities.
- **Consolidated UI**: Removed individual refresh buttons in favor of a single global Refresh button that force-updates all cloud and fit data.
- **Improved Reset Logic**: The Reset button now explicitly clears all backend caches to ensure a completely fresh state.

### v1.50.8 (2026-05-11)
- **Reliable Parent Reload**: Implemented `BroadcastChannel` API for high-reliability cross-window notifications. This ensures the main dashboard reloads even if the popup window reference is lost or isolated.
- **Popup Flow Fix**: Prevented the dashboard from accidentally loading inside the OAuth popup window.

### v1.50.7 (2026-05-11)
- **Auto-Refresh Fix**: Improved Google Fit OAuth flow to explicitly reload the parent window upon completion, ensuring the dashboard updates immediately.
- **Improved Reliability**: Added a fallback redirect mechanism for OAuth callbacks in case of popup block or lost window references.

### v1.50.6 (2026-05-11)
- **Fix Google Fit READ Permissions**: Added `.read` scopes for activities, body, and location to allow fetching step counts.
- **Improved Compatibility**: Simplified the Google Fit aggregation query by removing specific `dataSourceId` requirements.
- **Maintenance**: Updated the Service Worker cache version.

### v1.50.5 (2026-05-11)
- **Fix Service Worker Cache**: Resolved a crash (`Failed to execute 'addAll' on 'Cache'`) caused by a missing `style.css` in the cache list.
- **PWA Enhancements**: Updated the asset list in `sw.js` to include all modern CSS and JS components for better offline support.

### v1.50.4 (2026-05-11)
- **Proper Deauthorization**: Fixed Strava and Google Fit disconnect functions to properly revoke tokens via their respective APIs (Deauthorize/Revoke).
- **Token Refresh on Disconnect**: Ensured Strava token is refreshed before revoking to guarantee API success.

### v1.50.3 (2026-05-11)
- **Detailed Google Fit Stats**: Added today's total step count display and manual refresh button.
- **Improved Auth Flow**: Fixed a bug where the dashboard didn't automatically update after Google Fit connection.
- **Backend Analytics**: Added `/api/google-fit/stats` endpoint to fetch real-time data from Google Fit API.

### v1.50.2 (2026-05-11)
- **Improved Google Fit Callback**: Replaced the blank redirect page with a full HTML status page and fallback "Close" button.
- **Enhanced Auth Debugging**: Added console logging for cross-window messages.

### v1.50.1 (2026-05-11)
- **Fix Disconnect Bug**: Corrected the API call format in `disconnectGoogleFit` that was causing CORS errors.
- **Fix Config Validation**: Added `sync_google_fit` to system limits to prevent it from being stripped during save.

### v1.50.0 (2026-05-10)
- **Google Fit Integration**: Added direct sync support for Google Fit (Sessions, Distance, Speed, Steps, HR).
- **External Tokens Architecture**: Implemented a generalized storage for third-party OAuth2 tokens.
- **Estimated Steps Logic**: Added automatic step count estimation (~1250-1400 steps/km) during generation.

### v1.48.0 (2026-05-10)
- **Generalized Validation System**: Implemented a robust, data-driven validation system that synchronizes frontend and backend with `limits.js`.
- **Real-time Feedback**: Added real-time input validation with visual indicators (red borders) and toast notifications.
- **Backend Security**: Centralized configuration validation in `src/utils/validation.js` to protect against invalid API updates.

### v1.47.6 (2026-05-10)
- **Fix: Auto Schedule Logic**: Resolved an issue where random activity counts (e.g., 1-2 or 0-2) often defaulted to the maximum.
- **Improved Persistence**: Fixed a bug that prevented saving `0` as a valid activity count.
- **Default Refinement**: Standardized fallback values for scheduler min/max activities to match system defaults.

### v1.47.3 (2026-05-10)
- **District Registry Update**: Refined the suburban district list by removing Ứng Hòa, Thạch Thất, Mê Linh, and Sóc Sơn, and adding Huyện Đan Phượng.
- **Geographic Precision**: Added specific centroid and radius for Đan Phượng.

### v1.47.2 (2026-05-10)

### v1.45.1 (2026-05-10)

### v1.44.0 (2026-05-10)
- **Config Overhaul**: Centralized all system and UI limits into `src/config/limits.js`.
- **Dynamic UI**: Constraints and tooltips now update automatically based on user role (Normal vs VIP).

### v1.43.2 (2026-05-10)
- **Fix: Strava Sorting**: Resolved an issue where time filtering caused results to be returned in oldest-first order.
- **Fix: Filter Logic**: Corrected dashboard range filter mapping.

### v1.43.1 (2026-05-10)
- **VIP UI Enhancement**: Applied the premium gold glow "Save" button effect across all configuration cards for VIP users.
- **Consistency**: Converted secondary save actions to primary actions to leverage the dynamic VIP theme.

### v1.43.0 (2026-05-10)
- **Map Persistence**: The activity map now saves and restores its exact zoom level and center coordinates across sessions.
- **Reset to Default**: Added a global "Reset" feature to restore all configurations to system defaults while optionally preserving activity areas.
- **Refresh Optimization**: Enhanced the refresh logic to perform a clean reload of both local and cloud data, bypassing caches.

### v1.42.0 (2026-05-10)
- **Dynamic Pace Multipliers**: Introduced activity-type-based pace multipliers (Walk: x1.25, Run: x0.8, Ride: x0.5) to make randomized routes more realistic.
- **UI Updates**: Enhanced tooltips and dynamic hints to reflect the new pace and distance scaling logic.

### v1.41.0 (2026-05-10)
- **Overlap Protection**: Implemented a new core logic to prevent auto-generated activities from overlapping with existing ones.
- **Safe Time Config**: Added `overlap_protection_minutes` (default 30 min) to ensure a safety buffer around activity start and end times.
- **Smart Filtering**: The generation engine now fetches and analyzes both Strava cloud activities and local pending activities for the target date to identify blocked time slots.

### v1.40.1 (2026-05-09)
- **Map Interaction**: Added interactive tooltips that display district names on hover, styled to match the account role color.
- **Visual Refinement**: Reduced district highlight fill opacity by 50% to improve visibility of underlying map details and street names.

### v1.40.0 (2026-05-09)
- **Map Theme Upgrade**: Switched to **CartoDB Dark Matter** tiles for a more premium, high-contrast look that integrates better with the dark UI.
- **Dynamic Styling**: District boundaries now feature dynamic colors (Gold for VIP, Electric Blue for Normal) with refined transparency for better visibility.

### v1.39.3 (2026-05-09)
- **Bugfix**: Renamed `public/data/` directory to `public/geo/` to resolve a conflict with `.gitignore` that was preventing the GeoJSON file from being deployed to production.

### v1.39.2 (2026-05-09)
- **Fix**: Added an explicit server route for the Hanoi urban districts GeoJSON to resolve 404 errors during client-side fetching.

### v1.39.1 (2026-05-09)
- **Architecture**: Formally integrated Hanoi urban district GeoJSON data into the project structure.
- **Documentation**: Updated `AI_RULES.md` and `README.md` to reflect new data assets and the distinction between visual polygons and logic-based circular weighting.

### v1.39.0 (2026-05-09)
- **Map Integration**: Replaced simplified circular highlights with actual geographical boundaries (polygons) for all 12 urban districts of Hanoi using GeoJSON data.
- **Enhanced UI**: Significantly improved border visibility with thicker, darker red lines and a subtle area tint for better spatial context.

### v1.38.3 (2026-05-09)
- **Fix**: Corrected tooltip line break behavior by updating CSS `white-space` property, ensuring "Work" and other sections are properly forced to new lines.

### v1.38.2 (2026-05-09)
- **Documentation**: Refined the tooltip for Activity Areas Map to better explain the base random ratio logic and improved formatting with line breaks.

### v1.38.1 (2026-05-09)
- **Map Visualization**: Added light red dashed borders for all Hanoi districts to provide better geographic context.
- **Documentation**: Updated on-map instructions to include guidance on adjusting activity area radii.

### v1.38.0 (2026-05-09)
- **Map Interaction Control**: Added a "Lock Map" feature to prevent accidental zooming and panning. Map is locked by default for a smoother experience.
- **Customizable Activity Areas**: Introduced a radius slider for Home and Work areas.
  - Constraints: Minimum 2000m (default), Maximum 4000m (2x).
  - Improved UI with real-time radius display in the marker popup.

### v1.37.2 (2026-05-09)
- **UI Consistency**: Updated the tooltip in the activity history list to match the global "hint" style (blue circle with '?').

### v1.37.1 (2026-05-09)
- **Refinement**: Further reduced Home location weights to **+2.0 / +1.2 / +0.5** as requested.
- **Robustness**: Improved the `api` helper and `saveConfig` function with try-catch blocks and better error handling to ensure the "Save" toast always appears.

### v1.37.0 (2026-05-09)
- **UI Optimization**: Moved `Min/Max Pace` settings below `User Age/MHR` for better ergonomic layout.
- **Location Logic**: Reduced weights for Home and Work locations to balance route generation.
  - Home: +2.0 / +1.5 / +1.0
  - Work: +1.2 / +0.8 / +0.4
- **Bug Fix**: Fixed a critical issue where the "Save" button in Activity Settings was non-functional due to a missing heart rate input field in the frontend script.

### v1.36.0 (2026-05-09)
- **Settings Reorganization**: Moved `Min Pace` and `Max Pace` settings to the **Activity Settings** card for better logical grouping.
- **Conditional UI Logic**: Added automatic disabling and dimming of `User Age` and `Max Heart Rate` inputs when `Heart Rate Data` is disabled.

### v1.35.0 (2026-05-09)
- **Tooltip Refinement**:
  - Fixed clipping issues by changing card overflow to visible.
  - Increased tooltip z-index to ensure visibility above all UI elements.
  - Improved text wrapping with fixed width and word-wrap.
  - Added smart alignment (`tooltip-left`/`tooltip-right`) for tooltips near screen edges.

### v1.34.0 (2026-05-09)
- **Theme Refinement**:
  - Restored **Orange** hover shadow for the Normal theme.
  - Normal users can now preview the VIP Gold theme (unsaved).
  - VIP users' theme choices are now persistent across sessions.
  - Fixed hover shadow bugs during theme preview for VIP users.

### v1.33.0 (2026-05-09)
- **Theme Switcher (VIP)**: VIP users can now preview the Normal (Orange) theme and switch back to Gold. Added a "Theme Preview" button in Account Settings.
- **UI Enhancements**: Added neutral gray hover shadows for all cards for non-VIP users to match the premium feel.

### v1.32.0 (2026-05-09)
- **PWA Support**: StrAct Z is now a Progressive Web App! You can install it as an app on Windows (Chrome) and Android for a native-like experience.
- **Manifest & Icons**: Added `manifest.json` and high-quality premium icons with VIP Gold aesthetic.
- **Service Worker**: Integrated a service worker for basic offline asset caching and installability.

### v1.31.6 (2026-05-09)
- **Maintenance**: Minor bug fixes and "version": "1.45.0" alignment.

### v1.31.5 (2026-05-09)
- **VIP GOLD Refinement**: Finalized the mysterious Gold-Black theme. Removed brown tones, enhanced contrast with bright yellow highlights, and added a VIP badge in the header.
- **UI Polish**: Stabilized hover effects (removed lift/scaling for a sleeker feel) and standardized card borders.
- **Bug Fixes**: Resolved local history refresh synchronization and Strava cloud sorting order.

### v1.31.0 (2026-05-09)
- **VIP GOLD Theme**: Added dynamic UI branding for VIP accounts. VIP users now enjoy a premium Gold/Amber theme across the dashboard (similar to premium bank apps).
- **Stat Card Redesign**: Compacted statistic cards with horizontal layout for better space efficiency.
- **Strava Cloud Sync v2**: Restored time-range filtering and implemented a robust sorting mechanism to ensure newest-first activities.
- **Bug Fixes**: Resolved Activity Insights timezone grouping and synchronization issues.

### v1.30.1 (2026-05-09)
- **Merge Refresh**: Combined "Refresh All" (Cloud) into the main "Refresh" dashboard button.
- **Sorting Fix**: Guaranteed newest-to-oldest sorting for Strava Cloud Activities by removing problematic date filters.
- **Timezone Fix**: Fixed Activity Insights chart grouping for early morning activities (Hanoi time).
- **Deletion Policy**: Restricted deletion of activities already uploaded to Strava.
- **Workflow**: Updated `AI_RULES.md` with deployment and Git repository guidelines.

### v1.30.0 (2026-05-09)
- **Centralized Config**: Chuyển toàn bộ các giới hạn validate và đặc quyền VIP vào hệ thống cấu hình tập trung (`src/config/limits.js`).
- **Dynamic UI Limits**: Giao diện tự động cập nhật các ràng buộc (min/max), thông báo lỗi và **Tooltips** dựa trên vai trò của người dùng (Normal/VIP) lấy từ server.
- **GPX Engine Refactor**: Bộ máy tạo GPX giờ đây sử dụng các trọng số xác suất và dải nhịp tim động từ file cấu hình, cho phép tùy chỉnh nhanh trên production server.
- **Increased VIP Limits**: Nâng giới hạn upload hàng ngày cho VIP lên 10 hoạt động/ngày.

### v1.29.1
- **Bug Fixes**: Sửa lỗi ReferenceError trong `app.js` và vấn đề lưu trữ cấu hình.

### v1.29.0
- **Dual Metric Insights**: Cải tiến biểu đồ **Activity Insights (Cloud)** thành dạng kết hợp (Dual Metrics):
  - **Bar Chart (Orange)**: Thống kê tổng quãng đường (km).
  - **Line Chart (Blue)**: Thống kê tổng thời gian vận động (min).
  - Hỗ trợ trục Y kép (Y-axis) để quan sát hai thông số có thang đo khác nhau.
- **Default Range**: Thiết lập mặc định cho phần Insights là **7 ngày** gần nhất.

### v1.28.0
- **Realtime Cloud Sync**: Added "Refresh" buttons to both **Strava Cloud Activities** and **Activity Insights** cards.
  - Những nút này cho phép người dùng bỏ qua bộ nhớ đệm (cache 5 phút) để lấy dữ liệu mới nhất trực tiếp từ Strava.
- **UI Improvements**: Thêm biểu tượng 🔄 vào các nút Refresh để dễ nhận diện.

### v1.27.1
- **Bug Fixes**:
  - Fixed a critical bug in Strava upload polling where the account ID was missing from the status check request.
  - Fixed configuration persistence issues for "User Age" and district settings.
  - Corrected VIP validation logic to allow 3 districts per route.
  - Enabled **Long Biên** by default in the system's global configuration.

### v1.27.0
- **Multi-User VIP Codes**: VIP codes can now be used by multiple users with detailed usage logging.
- **VIP UI Status**: Added "You already VIP account!" message for activated users.
- **UI Cleanup**: Removed redundant support email from footer.

### v1.26.1
- **Support Contact Update**: Updated support email to `stract-z@crfnetwork.com`.
- **VIP Seed**: Added default VIP activation code `CRF@2026`.

### v1.25.0
- **AI-Assisted Coding Context**: Created `AI_RULES.md` for persistent project context.
- **Rule Enforcement**: Standardized versioning and UI/UX rules.

### v1.24.0
- **UI Navigation**: Pagination buttons (Prev/Next) now automatically dim and disable when you reach the first or last page of your activity history.
- **Tooltip Updates**: Refined tooltips for Weather and Red Lights to accurately describe HR behavior (heat stress and pause decay).

### v1.23.0
- **Age-based MHR**: Added "User Age" field. Max Heart Rate (MHR) is now automatically calculated using the standard formula `220 - Age`.
- **Read-only MHR**: MHR field is now read-only and updates instantly when Age changes.
- **Intensity Verification**: Verified HR intensity zones for all activity types (Walk 50-60%, Ride 60-70%, Run 70-85%).

### v1.22.0
- **Smart Heart Rate Logic**: Simplified HR settings by removing "Min HR". HR ranges are now automatically calculated based on your **Max Heart Rate (MHR)** and activity type:
  - **Walk**: 50% - 60% MHR
  - **Ride**: 60% - 70% MHR
  - **Run**: 70% - 85% MHR
- **HR Tooltips**: Added formula `MHR = 220 - Age` and intensity zone info to tooltips.
- **Bug Fixes**: Unified internal HR calculation logic.

### v1.20.0
- **Activity Type Multipliers**: Introduced automatic distance scaling based on the sport type:
  - **Walk**: 0.7x target distance.
  - **Run**: 1.0x target distance.
  - **Ride**: 1.5x target distance.
- **Logic Fix**: Resolved an issue where activities were generated with excessive distances (30km+) regardless of user settings.
- **Activity Insights Prep**: Starting migration of insights to use cloud data instead of local history.

### v1.19.0
- **Refined Weighting Logic**: Transitioned from distance-decay to a precise additive boost system based on circle coverage.
  - **Base Weight**: 1.0 for all enabled districts.
  - **Home (Orange) Boosts**: +2.5 (Fully Inside), +2.0 (Mostly Inside), +1.0 (Partially Inside).
  - **Work (Blue) Boosts**: +1.5 (Fully Inside), +1.0 (Mostly Inside), +0.5 (Partially Inside).
- **UI Simplification**: Replaced the "General Area" marker with a focused Home/Work system.
- **Map Tooltips**: Added a detailed hint explaining the weighting math to the Map card.

### v1.18.0
- **Activity Areas Map**: Integrated a Leaflet-based map to visually configure activity zones. Drag and resize circles to define your preferred generation areas.
- **Weighted District Selection**: The generation engine now uses your configured Map Areas to prioritize nearby districts, making random routes more localized.
- **Activity Insights Chart**: Added a dynamic bar chart using Chart.js to visualize your activity distance over the last 14 days.
- **Strava API Caching**: Implemented an in-memory caching layer for Strava activity lists (5-minute TTL) to optimize performance and respect API rate limits.

### v1.17.0
- **Multi-User Registration**: Opened up registration for all users. The "First-Time Setup" lock has been removed to allow a true multi-tenant experience.
- **User Roles (VIP vs Normal)**: Introduced role-based restrictions. Default users are `normal`, with limits on district span (max 2) and daily scheduled activities (max 2). `vip` users can extend these limits.
- **Backend Role Enforcement**: Added server-side validation to prevent non-VIP users from exceeding their quota via API.
- **UI Tooltips**: Added interactive `(?)` icons next to all configuration fields. Hovering reveals detailed information about field purpose, units, and min/max ranges.
- **Improved Dashboard Refresh**: The refresh button now reloads all statistics, configurations, schedules, and activity lists simultaneously.

### v1.16.0
- **Unified Toast Notifications**: Fully redesigned toast system with colored borders, slide-in animation, per-type auto-dismiss durations (error stays longer), and manual dismiss button. Applied consistently across all UI actions.
- **Max Distance default changed to 8km** (from 10km) for more realistic urban route generation.
- **OSRM description note** added below the toggle explaining what it does and its fallback behavior.

### v1.15.0
- **Documentation Split**: Documentation split into `docs/ARCHITECTURE.md`, `docs/SETUP_GUIDE.md`, and `README.md`.
- **Bug Fix**: Fixed delete button silently failing when browser pop-up dialogs were blocked.
- **Account Settings**: Added Account Settings card for changing password.
- **Hà Đông default**: Hà Đông district set as ON by default; auto-migration script for existing configs.
- **Version Badge**: Version badge displayed in UI header.

### v1.14.0
- **Multi-Tenant Architecture**: Full multi-tenant architecture: per-user database, config, Strava tokens, and schedulers.
- **Security**: JWT + bcrypt authentication; IP rate-limiting on login (brute-force protection).
- **Setup Wizard**: First-time Admin registration wizard at `/register.html`.
- **Districts Expansion**: Added 4 new districts: Long Biên, Hà Đông, Bắc Từ Liêm, Nam Từ Liêm (3-column layout).
- **Simulations**: Weather Simulation & Red Light Stops toggles added to UI.
- **Scheduler**: Multi-user Scheduler with independent cron jobs per account.

### 1. Versioning
- ALWAYS update the version string in the following 3 locations:
  1. `AI_RULES.md` (top header)
  2. `package.json`
  3. `index.html` (header small tag)
- **CRITICAL**: Do NOT update the version number at the first line of `README.md`.
- **README.md Usage**: This file is primarily for feature descriptions, setup instructions, and user guides. Only add to its `Changelog` for major feature changes.
- Format: `v1.x.y` (e.g., `v1.44.0`).

### 2. Project Structure
- `server.js`: Express entry point, security headers, rate limiters, static files and route mounting.
- `src/db/sqlite-db.js`: SQLite schema, migrations and data access.
- `src/routes/`: `auth.js`, `api.js` and `publicApi.js`.
- `src/middleware/auth.js`: JWT/API-token authentication and page guards.
- `src/services/scheduler.js`: Per-account cron jobs, locking and execution.
- `src/services/strava-api.js`: Strava OAuth, upload and activity sync.
- `src/services/route-engine.js`: District selection, POI weighting and route shaping.
- `src/services/gpx-generator.js`, `src/services/fit-generator.js`: GPX/FIT output.
- `src/config/limits.js`, `src/config/secret.js`: limits/weights and secret validation.
- `src/utils/`: Encryption, OAuth state and activity config helpers.
- `public/`: Dashboard UI (`index.html`, `js/core`, `js/ui`, `js/app.js`), service worker and `geo/`.
- `scripts/`: `verify_pois.js`, `test_public_api.js`, `test_rate_limits.js`.
- `docs/`: Architecture, setup guide, device test cases, Hanoi POIs and running spaces.
