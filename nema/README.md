# Ne'ma Food Rescue Platform · Clickable Prototype

A browser-only prototype of Ne'ma. It uses plain HTML, CSS and JavaScript with mock data stored in `data.js`; interactive changes are saved in the browser's `localStorage`. There is no server, database, build step or real authentication.

## Open the prototype

Open `index.html` in a modern browser and choose **Customer App** or **Business & Admin Dashboard**. The Customer App is presented in a phone frame on desktop and fills the screen on mobile. The dashboard has a role switcher for Business Manager, Charity Representative, Collector and System Admin.

If your browser restricts local-file storage, use any static-file server, for example `python3 -m http.server` from the project folder, and open `http://localhost:8000`. No install step is needed.

Use **Reset demo** in the dashboard or **Reset demo data** in the customer profile to restore the initial state.

## Three-minute demo walkthrough

1. **Customer App (30 sec):** Open the Customer App, continue through onboarding, then sign in with the demo account. Filter nearby surprise bags, open the bakery bag, reserve it and pay with `4242 4242 4242 4242`. Show the 15-minute lock and six-character pickup code. In My orders, the seeded paid reservation uses `DEMO42`.
2. **Business Manager (45 sec):** Open the dashboard and review the KPI cards and risk chart. In Inventory, toggle **Simulate ERP outage** and sync; see the manual-upload fallback notice, then switch the outage off. In Expiry Alerts, show the 70/71/90/91 boundaries. Select a manual-risk item and run the Safety Gate or create a 50% listing. In Pickup code validation, use order `101` and code `DEMO42`.
3. **Charity Representative (30 sec):** Switch roles. Accept an incoming request to create a Collector task, or reject it to escalate to the next Charity Partner. In In progress, confirm a delivery waiting for charity confirmation.
4. **Collector (35 sec):** Switch roles. Accept the assigned task, inspect it as fit, record pickup weight and GPS (or use the manual coordinate fields), then mark it delivered. To see the composting route, inspect a task as unfit.
5. **System Admin (25 sec):** Switch roles. Verify and close a delivered incident, review the merchant verification table, and open Impact reports.
6. **Reset (5 sec):** Click **Reset demo** to return every role to the starting data.

The payment gateway is simulated: `4242 4242 4242 4242` succeeds and `4000 0000 0000 0002` declines. If a reservation is left open, the 15-minute timer releases its stock and records an expired reservation.

## Screens

### Part A · Customer App

- Splash and three-step onboarding
- Customer login and registration
- Home with stylized surplus map, pins, nearby Surprise bags, category / distance / price filters, discounted prices and quantity-left badges
- Bag details and pickup window
- Reservation, live 15:00 countdown, simulated card payment, decline/retry and expiry
- Payment success and pickup code
- My orders, order details and status chips
- Notifications, animated meal and money-saved impact stats
- Customer profile, sign out and demo reset

### Part B · Business & Admin Dashboard

- Business Manager: KPI overview and chart, inventory and Risk Score bars, ERP sync/outage toggle, CSV/JSON upload, expiry actions, Safety Gate form, listing publisher, pickup-code validation, donation tracker and impact report
- Charity Representative: incoming requests, accept/reject escalation, in-progress donations, delivery confirmation and history
- Collector: assigned tasks, accept/reject/reassign, fit/unfit inspection, weight, GPS/manual location and delivery
- System Admin: platform KPIs, incident verification and closure, merchant verification, impact report and all donations
- Shared: role switcher, notification bell, toast messages, modals, empty states and Reset demo

The Risk Score labels use the reference boundaries exactly: **routine** at 70 or below, **manual** from 71 through 90, and **critical** above 90. The three future-work tables and flows are not part of this prototype.
