# Connecting Paws (React Native) – App Flow & Project Documentation

This document describes the **current implemented app flow** based on the code inside:

- `App.js`
- `src/auth/*`
- `src/HomePages/*`

It is written to be easy to convert into **flowcharts and UI screen maps**.

---

## 1) Project Overview

- **App name**: Connecting Paws
- **Purpose**: Connect Paw Parents, Volunteers, Shelters, and Brands to help stray dogs via reporting, rescue coordination, adoption, donations, and product support.
- **Platforms**: Android + iOS

### Tech Stack (as implemented / implied)

- **Mobile**: React Native
- **Navigation**: Custom in-component routing using `useState` (no React Navigation currently)
- **UI**: React Native core components + `react-native-safe-area-context` + `react-native-vector-icons/Ionicons`
- **Maps** (Paw Parent shelters map): `react-native-maps`
- **Image picking** (register + adoption request photo): `react-native-image-picker`
- **Backend/API**: Not implemented in this codebase (screens use demo data and `Alert` placeholders)
- **Auth**: Demo login + demo OTP inside UI (no token persistence)
- **Payments**: Not implemented (Shop/Buy actions are UI-only)

---

## 2) Roles & Access Levels (as implemented)

> **Important**: Role selection is done at **Login UI level** and passed to `App.js`.

Roles:

- **Paw Parent** (`pawparent`)
- **Volunteer** (`volunteer`)
- **Shelter** (`shelter`)
- **Brand** (`brand`)

### How roles are used in code

- Role is selected on `LoginScreen` via tabs.
- On “Login”, `onLogin(role)` is called.
- `App.js` renders one of:
  - `PawParentHome`
  - `VolunteerHome`
  - `ShelterHome`
  - `BrandHome`

### Admin approval

- Not implemented as a backend feature.
- However, **Register** UI simulates approval intent:
  - Volunteer/Brand registration shows “Request submitted for approval (demo)”
  - Adoption request + Medical requests mention “Admin approval” via alerts

---

## 3) App Entry / Global Navigation

### Entry files

- **App entry**: `index.js` → registers `App`
- **Root component**: `App.js`

### Root routing model (important)

`App.js` uses local state (not a navigation library):

- `route` state:
  - `login`
  - `register`
  - `home`

- `userRole` state:
  - `pawparent | volunteer | shelter | brand | null`

#### Root flow

1. App starts → `route = 'login'`
2. Login screen:
   - “Register Now” → `route = 'register'`
   - “Login” → sets `userRole` and `route = 'home'`
3. Register screen:
   - “Back to Login” → `route = 'login'`
4. Home:
   - renders a role-specific home component
5. Logout (from any role profile screen):
   - calls `onLogout` from `App.js`
   - resets `userRole = null` and `route = 'login'`

---

## 4) Authentication & Onboarding (Implemented Screens)

### 4.1 Login

- **File**: `src/auth/screens/LoginScreen.js`
- **Inputs**:
  - Email/Phone (single input)
  - Password
- **Role selection**:
  - Horizontal role tabs: PawParent / Volunteer / Shelter / Brand
- **Behavior**:
  - On press Login → calls `onLogin(role)` (demo; no validation against backend)
  - Forgot password → placeholder alert (“Not implemented yet”)

### 4.2 Register

- **File**: `src/auth/screens/RegisterScreen.js`

#### Role selection

- Tabs: `PAWPARENT`, `VOLUNTEER`, `SHELTER`, `BRAND`

#### OTP simulation

- On first submit:
  - Generates a random 6-digit OTP
  - Shows alert “OTP Sent (demo)”
- On second submit:
  - Validates entered OTP == generated OTP

#### Role-wise registration fields (current)

- **Paw Parent**
  - Name, mobile, optional email, password/confirm, terms checkbox, optional profile image

- **Volunteer**
  - Name, mobile, optional email
  - Government ID image (required)
  - Why join + how contribute (required)
  - Confirm checkbox
  - Submission message implies approval: “Request submitted for approval (demo).”

- **Shelter**
  - Representative name, mobile, optional email, password/confirm
  - Shelter name, location, capacity
  - Ownership type + “Other” text if ownership type == OTHER
  - Verification document upload (required)

- **Brand**
  - Brand name, mobile, optional email, password/confirm
  - Products (required)
  - Website optional
  - Brand logo optional
  - Submission message implies approval: “Request submitted for approval (demo).”

---

## 5) Role-wise App Flow (Implemented)

## 5.1 Paw Parent (Home)

- **Entry component**: `src/HomePages/PawParent/PawParent.js`

### Navigation model (inside Paw Parent)

Paw Parent uses **internal state** (no stack navigator):

- `currentPage`:
  - `dashboard` (default)
  - `notifications`
  - `profile`

- Dashboard has its own bottom action tabs:
  - `shelter`
  - `report`
  - `marketplace`
  - `adoption`

### Screen map

#### A) Dashboard shell

- **Header**
  - Notifications icon → `currentPage = 'notifications'`
  - Profile icon → `currentPage = 'profile'`

- **Bottom QuickActionBar**
  - Shelters
  - Report
  - Shop
  - Adoption

#### B) Shelters / NGOs / Clinics (Map)

- **File**: `src/HomePages/PawParent/Sections/SheltersSection.js`
- **Key features**:
  - Map with markers (`react-native-maps`)
  - Search bar: “Search shelters, NGOs, clinics…”
  - Generates demo shelters + NGOs + Medical points around a region
  - Can recenter using device geolocation (`navigator.geolocation.getCurrentPosition`)
  - Map controls:
    - Zoom in/out
    - Recenter
    - Cycle map type (standard/satellite/hybrid)
    - Navigate/directions (opens Apple Maps / Google Navigation, fallback to web maps)
  - Bottom info card shows selected entity contact details + “Contact” button (alert)

#### C) Report Stray Dog

- **File**: `src/HomePages/PawParent/Sections/ReportSection.js`
- **Views inside this section** (`activeView` state):
  - `main`
  - `form`
  - `status`

Flow:

1. Report tab opens `main` view
2. Choose:
   - “Report a Stray Dog” → `activeView = 'form'`
   - “Check Status” → `activeView = 'status'`
3. Report form:
   - Description + Location required
   - Image upload / map picker are placeholders (alerts)
   - Submit → success alert → returns to `main`
4. Status list:
   - Shows dummy reports passed from `PawParent.js`

#### D) Shop / Marketplace

- **File**: `src/HomePages/PawParent/Sections/ShopSection.js`

Features:

- Toggle source:
  - From Brands
  - From Community
- Category filter:
  - All / Food / Toys / Meds / Accessories
- Product list:
  - Brand products show rating
  - Community products show “condition” badge
- “Buy” button exists but is UI-only (no checkout)

#### E) Adoption Request

- **File**: `src/HomePages/PawParent/Sections/AdoptionSection.js`

Flow:

- Fill adoption request form:
  - Pet name, breed, foods, vaccinations, available from/to, photo required
  - Optional: allergies, notes
- Upload photo using image library
- Submit:
  - Alert: “Request submitted … sent to admin for approval (demo)”
  - Resets form

#### F) Notifications

- **File**: `src/HomePages/PawParent/PawParentNotifications.js`
- List of demo notifications
- “Mark all read” is UI-only

#### G) Profile

- **File**: `src/HomePages/PawParent/PawParentProfile.js`
- Profile sections:
  - Header (Back + edit icon UI-only)
  - Stats row
  - Personal info
  - About
  - Settings list (UI-only)
  - Logout button → calls `onLogout` (returns to login)

---

## 5.2 Volunteer (Home)

- **Entry component**: `src/HomePages/Voluntier/Volunteer.js`

### Navigation model (inside Volunteer)

- `currentPage`:
  - `dashboard` (default)
  - `profile`
  - `notifications`
  - `assistance`
  - `tasks` (task manager)

- Dashboard tabs (`activeTab`):
  - `tasks` (dashboard view)
  - `pets` (animals in care)

- Bottom bar actions:
  - Tasks (switch tab)
  - Pets (switch tab)
  - Assist (opens Assistance page)
  - Manage (opens Task Manager page)

### Screen map

#### A) Dashboard

- Shows Overview stats + My Tasks list (demo)
- Animals in care list (demo)

#### B) Assistance Requests

- **File**: `src/HomePages/Voluntier/VolunteerAssistance.js`

Features:

- Shows nearby assistance requests (demo) across types:
  - Emergency Medical
  - Pet Feeding
  - Violence Prevention
- Request actions:
  - View details (modal)
  - Accept request (confirmation alert → marks status to “accepted” in local state)

Note:

- Filter modal exists in code but the header filter button does not toggle it (currently not wired).

#### C) Task Manager (Volunteer)

- **File**: `src/HomePages/Voluntier/VolunteerTaskManager.js`

Features:

- List of scheduled tasks (demo)
- Add task (modal)
- Edit task (modal)
- Delete task
- Mark task complete
- View task details (modal)

#### D) Notifications

- **File**: `src/HomePages/Voluntier/VolunteerNotifications.js`

#### E) Profile

- **File**: `src/HomePages/Voluntier/VolunteerProfile.js`
- Includes Logout button → returns to login

---

## 5.3 Shelter (Home)

- **Entry component**: `src/HomePages/Shelter/Shelter.js`

### Navigation model (inside Shelter)

- `currentPage`:
  - `dashboard` (default)
  - `profile`
  - `notifications`
  - `rescue` (AddRescue)
  - `pet` (AddPet)
  - `medical` (Medical)
  - `task` (TaskManager) *(note: not reachable from current dashboard quick actions)*

- Bottom quick actions on dashboard:
  - Add Rescue → sets `currentPage = 'rescue'`
  - Add Pet → sets `currentPage = 'pet'`
  - Medical → sets `currentPage = 'medical'`

### Screen map

#### A) Shelter Dashboard

- Shows:
  - Overview stats (dogs in care, rescues, treatments, adoption readiness, volunteers, donations)
  - Active rescue requests list (demo)
  - Medical tracker summary
  - Adoption management summary
  - Donations & inventory alerts
  - Impact summary

Buttons inside cards are mostly UI-only (Assign/Track etc.).

#### B) Add Rescue Request

- **File**: `src/HomePages/Shelter/AddRescue.js`
- Form:
  - Location (required)
  - Description
  - Severity (Critical/Moderate/Minor)
  - Optional reporter details
  - Photos/map pick placeholders
- Submit:
  - Success alert and returns back

#### C) Add Pet

- **File**: `src/HomePages/Shelter/AddPet.js`
- Form:
  - Pet name (required)
  - Breed, age
  - Gender, size, status
  - Vaccinated/sterilized toggles
  - Description
  - Photo upload placeholders
- Submit:
  - Success alert and returns back

#### D) Medical Tracker

- **File**: `src/HomePages/Shelter/Medical.js`

Tabs:

- Vaccinations
  - Shows a “Vaccination Drive” card with progress
  - Shows vaccination list (demo)
- Treatments
  - Treatment list (demo)
- Sterilization
  - Sterilization list (demo)

Admin approval request (UI simulation):

- Add button opens modal “Request Admin Approval”
- Choose request type + details
- Send → alert: request sent to admin

#### E) Task Manager (Shelter)

- **File**: `src/HomePages/Shelter/TaskManager.js`

Features:

- Shows tasks list (demo)
- Assign volunteer:
  - Alert prompts available volunteers
  - Updates local state to set assignee
- Create task modal

**Note**: `Shelter.js` has a `case 'task'` but no dashboard button routes to it.

#### F) Notifications

- **File**: `src/HomePages/Shelter/ShelterNotifications.js`

#### G) Profile

- **File**: `src/HomePages/Shelter/ShelterProfile.js`
- Supports edit mode (local state) with Save/Cancel simulation
- Logout button returns to login

---

## 5.4 Brand (Home)

- **Entry component**: `src/HomePages/Brands/Brands.js`

### Navigation model (inside Brand)

- `currentPage`:
  - `dashboard` (default)
  - `profile`
  - `notifications`
  - `product` (AddProduct)
  - `sponsor` (Sponsor)
  - `orders` (Orders)
  - `campaign` (Campaign)

- Bottom action bar routes to these pages.

### Screen map

#### A) Brand Dashboard

- Overview stats
- Products (demo)
- Recent Orders (summary)
- Sponsorship programs (summary)
- Impact stats
- Campaigns & promotions (summary)
- Reviews (demo)

#### B) Add Product

- **File**: `src/HomePages/Brands/AddProduct.js`
- Form:
  - Name + price required
  - Stock, category, description
  - Image upload placeholders
- Submit:
  - Success alert and returns back

#### C) Orders

- **File**: `src/HomePages/Brands/Orders.js`

Tabs:

- All
- Processing
- Shipped
- Delivered

Order cards have buttons for “Mark Shipped” / “Mark Delivered” and “View Details” but they are UI-only (no state change / backend).

#### D) Sponsor Program

- **File**: `src/HomePages/Brands/Sponsor.js`
- Shows active sponsorships (demo)
- Create new sponsorship:
  - Select sponsor type
  - Amount required
  - Duration selection
- Submit:
  - Success alert and returns back

#### E) Campaigns

- **File**: `src/HomePages/Brands/Campaign.js`
- Create campaign modal (local state)
- Campaigns list shows statuses (Active/Scheduled/Draft)

#### F) Notifications

- **File**: `src/HomePages/Brands/BrandNotifications.js`

#### G) Profile

- **File**: `src/HomePages/Brands/BrandProfile.js`
- Logout returns to login

---

## 6) Screen Inventory (Quick List)

### Global

- `App.js` routes:
  - Login
  - Register
  - Role Home

### Auth

- `LoginScreen`
- `RegisterScreen`

### Paw Parent

- Dashboard shell (with internal tabs)
  - SheltersSection (Map)
  - ReportSection (Main/Form/Status)
  - ShopSection
  - AdoptionSection
- Notifications
- Profile

### Volunteer

- Dashboard shell
- Assistance Requests
- Task Manager
- Notifications
- Profile

### Shelter

- Dashboard shell
- Add Rescue Request
- Add Pet
- Medical Tracker
- Task Manager
- Notifications
- Profile

### Brand

- Dashboard shell
- Add Product
- Orders
- Sponsor Program
- Campaigns
- Notifications
- Profile

---

## 7) Notifications & Communication (Current State)

- Implemented as **static in-app notification lists** per role.
- No push notifications / FCM integration.
- No in-app chat in current code.
- No email/SMS (OTP is demo-only).

---

## 8) Error Handling & Edge Cases (Current Implementation)

- Uses `Alert.alert(...)` for:
  - Missing required fields
  - Success confirmations
  - Demo placeholders (“Coming soon”)

Common handled cases:

- Login: missing fields
- Register: field validation + OTP mismatch
- Form screens: required field checks

Not implemented:

- Offline caching
- API error handling (no API calls)
- Rejected approval states (no backend)

---

## 9) Security & Privacy (Current Implementation)

Current code is **UI/demo-driven**, so security is minimal:

- No token storage
- No backend authentication
- No secure document upload

If you add backend integration, the recommended minimum:

- JWT access/refresh tokens stored securely
- Role-based access control on API
- Private storage for verification docs (S3/Cloudinary with signed URLs)
- Rate limiting for OTP

---

## 10) Notes / Gaps vs Product Vision

These are the main differences between the product vision and current implementation:

- **No real backend**: all data is dummy and flows are UI-only.
- **No true admin** module or approval workflow: approval is only implied via alerts.
- **No real payments** or checkout.
- **No adoption/rescue workflows across roles** (e.g., a report created by Paw Parent does not become a task visible to Volunteer/Shelter).
- **Navigation is custom state-based**, not React Navigation.

---

## 11) Suggested Next Steps (Optional)

- Replace route state navigation with **React Navigation**:
  - Auth stack
  - Role-based tab navigators
- Add backend integration:
  - Auth + roles
  - Reports → tasks → assignments
  - Shelter dog management
  - Brand products + orders
- Add push notifications (FCM)
- Implement real image/document upload flows
