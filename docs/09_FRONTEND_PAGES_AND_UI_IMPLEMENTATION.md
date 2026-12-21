# 09 — Frontend Pages and UI Implementation

> **Strict Language Rule:** All frontend source files MUST be written in **JavaScript (`.js` / `.jsx`)** using React 18, Vite, and Tailwind CSS. **TypeScript is strictly prohibited.**

---

## 1. Frontend Directory Structure

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── api/
    │   ├── axiosClient.js
    │   ├── authApi.js
    │   ├── studentApi.js
    │   ├── restaurantApi.js
    │   ├── pickupApi.js
    │   ├── campusAdminApi.js
    │   └── swiggyAdminApi.js
    ├── context/
    │   └── AuthContext.jsx
    ├── components/
    │   ├── Navbar.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── StatusBadge.jsx
    │   ├── LoadingSpinner.jsx
    │   ├── EmptyState.jsx
    │   └── ErrorBanner.jsx
    └── pages/
        ├── LoginPage.jsx
        ├── StudentRegisterPage.jsx
        ├── student/
        │   ├── StudentSlotsPage.jsx
        │   ├── RestaurantMenuPage.jsx
        │   ├── CheckoutPage.jsx
        │   ├── StudentOrdersPage.jsx
        │   └── OrderDetailQrPage.jsx
        ├── restaurant/
        │   ├── RestaurantDashboardPage.jsx
        │   ├── BreakMenuManagePage.jsx
        │   └── SlotPrepSummaryPage.jsx
        ├── pickup/
        │   ├── PickupQueuePage.jsx
        │   └── QrScannerPage.jsx
        ├── campus-admin/
        │   └── CampusAdminDashboardPage.jsx
        └── swiggy-admin/
            ├── SwiggyAdminDashboardPage.jsx
            └── PilotMetricsPage.jsx
```

---

## 2. Role-Wise Pages & UI Specifications

### 2.1 Public / Auth Pages
- **`LoginPage.jsx`:** Email + password form, validation errors, role-based redirect after login.
- **`StudentRegisterPage.jsx`:** Name, email, phone, password, Campus dropdown (`/campuses/public`), and optional Campus Access Code input. Explains verification via email domain or access code.

### 2.2 Student Portal (`ROLE_STUDENT`, Mobile-First)
- **`StudentSlotsPage.jsx`:**
  - Header showing verified Campus name and Date selector (Today / Tomorrow).
  - Window filter tabs (e.g., All, Morning Break, Lunch Break).
  - Grid of `SlotCard` components: Restaurant Name, Pickup Point Name, Window Time, Cutoff Countdown, `X slots left` badge (green/amber/red `Full`).
- **`RestaurantMenuPage.jsx`:**
  - Displays Break Menu items for the chosen restaurant & slot, veg/non-veg indicator, price in ₹, `+ / -` quantity stepper (enforcing `max_items_per_order = 3`).
  - Sticky bottom cart bar showing item count, total ₹, and "Proceed to Checkout".
- **`CheckoutPage.jsx`:**
  - Order summary, Pickup Point & Collection Window confirmation, cancellation cutoff notice.
  - "Reserve & Pay" button -> calls `POST /student/orders` (acquires 5-min hold).
  - Renders **Payment Simulator Modal** (with "Simulate Success" / "Simulate Failure" buttons) or Razorpay Checkout when configured.
- **`StudentOrdersPage.jsx` & `OrderDetailQrPage.jsx`:**
  - Active and past orders list with `StatusBadge.jsx`.
  - `OrderDetailQrPage.jsx`: Polls every 10s while active; renders visual step timeline, large `QRCodeSVG` (`qrcode.react`) when `CONFIRMED`+, `orderRef` label, and "Cancel Order" button (enabled only if `CONFIRMED` and `now < orderCutoffAt`).

### 2.3 Restaurant Dashboard (`ROLE_RESTAURANT_OWNER`, Desktop-First)
- **`RestaurantDashboardPage.jsx`:** Today's `slot_instances` cards showing `confirmedCount / maxCapacity`, cutoff status, and inline capacity editor.
- **`BreakMenuManagePage.jsx`:** Table + "Add Item" modal for creating/editing Break Menu items and toggling `isAvailable`.
- **`SlotPrepSummaryPage.jsx`:**
  - Top panel: **Consolidated Preparation Summary** table (`Meal | Confirmed Qty`) + "Start Preparing All" button.
  - Bottom panel: **Individual Orders Table** (`Order Ref | Student | Items | Status | Action`), with per-order transitions (`PREPARING` -> `READY_FOR_DISPATCH` -> `DISPATCHED` with dispatch reference input).

### 2.4 Pickup Point Staff Portal (`ROLE_PICKUP_STAFF`, Mobile/Tablet-First)
- **`PickupQueuePage.jsx`:** Filter by Window and Restaurant; list of `DISPATCHED` orders with "Mark Arrived / Ready for Collection" button, plus `READY_FOR_COLLECTION` and `COLLECTED` tabs.
- **`QrScannerPage.jsx`:**
  - Live camera scanner (`html5-qrcode`) + manual token fallback input.
  - On scan: calls `POST /pickup/verify-qr`.
  - Displays full-screen **Green Success Card** (Order Ref, Student Name, Items to hand over) or **Red Rejection Banner** ("Already collected at 12:52 PM" / "Wrong pickup point" / "Cancelled").

### 2.5 Campus Admin & Swiggy Admin Portals
- **`CampusAdminDashboardPage.jsx`:** Tabs for Campus Verification Config, Pickup Points CRUD, Collection Windows CRUD, Pickup Staff creation, and today's pickup-point load summary.
- **`SwiggyAdminDashboardPage.jsx`:** Tabs for Campus Onboarding, Restaurant Approval Queue, Restaurant-Campus-PickupPoint Linking, Slot Generation trigger, and Order Service Recovery (post-cutoff refund).
- **`PilotMetricsPage.jsx`:** KPI cards (Total Orders, On-Time Readiness %, Collection Rate %, Cancellation %, Missed %, Median Collection Time) + breakdown table by restaurant and slot.

---

### 3. Standard UI States & 3D PWA Enhancements

Every data-fetching view implements:
1. **Loading State:** Centered `LoadingSpinner.jsx` or skeleton cards.
2. **Empty State:** Contextual `EmptyState.jsx` (e.g., "No open BreakSure slots for today on your campus.").
3. **Error State:** `ErrorBanner.jsx` displaying backend `message` with a "Retry" button.
4. **Installable 3D PWA Shell:** `manifest.webmanifest`, `sw.js`, `icon.svg`, desktop pill nav + mobile bottom tab bar (`Navbar.jsx`), plus Student `DailyMealPlanPage.jsx` and `MonthlyBillPage.jsx`.
5. **4-Level Warm Orange Color Hierarchy & 4-Tier Typography:**
   - Colors: Level 1 Deep (`#9A3412`/`#7C2D12`), Level 2 Primary (`#EA580C`/`#FC8019`), Level 3 Medium (`#FB923C`/Emerald), Level 4 Soft Canvas (`#FFF7ED`/`#FFFBF7`), with zero black surfaces.
   - Fonts: `Plus Jakarta Sans` (`.text-title-1`, `.text-title-2`), `Inter` (`.text-label-3`), `JetBrains Mono` (`.text-code-4`), single-row aligned button groups, and concise labels without paragraph prose or em-dashes.

