# Ne'ma Food Rescue Platform: System Reference

> BIS Graduation Project 2026 · Arab Academy for Science, Technology and Maritime Transport (South Valley Campus)

This file is the single developer reference for everything in **DIAGRAM BOOK.pdf**. It was generated from the same data used to draw the diagrams, so names, thresholds and fields match the book.

**How to read the markers**

- **[BOOK]**: taken directly from a diagram or specification in the book.
- **[DERIVED]**: worked out from the book by reasoning (state transitions, permissions, background jobs). Check before relying on it.
- **[PROPOSED]**: a suggestion to help implementation (API paths, indexes, build order). It is **not** in the diagrams.
- **FUTURE WORK**: outside the MVP (Householders and Hotels & Resorts).

## Contents

1. [Project at a glance](#project-at-a-glance)
2. [Where everything is (folders and book pages)](#where-everything-is)
3. [Naming conventions and glossary](#naming-conventions-and-glossary)
4. [Actors, roles and permissions](#actors-roles-and-permissions)
5. [Business rules and constants](#business-rules-and-constants)
6. [Use cases (UC-01 to UC-22)](#use-cases)
7. [End-to-end flows (Activity, Flowchart, Sequence)](#end-to-end-flows)
8. [Status lifecycles (state machines)](#status-lifecycles)
9. [Data model: ERD and relational schema](#data-model)
10. [SQL DDL (PostgreSQL)](#sql-ddl)
11. [Class model and services](#class-model-and-services)
12. [Data flow diagrams (Context, Level 1, Level 2)](#data-flow-diagrams)
13. [Background jobs and integrations](#background-jobs-and-integrations)
14. [Proposed API](#proposed-api)
15. [Traceability matrix](#traceability-matrix)
16. [Suggested build order](#suggested-build-order)
17. [Known gaps and decisions to make](#known-gaps-and-decisions)

---

## 1. Project at a glance
<a id="project-at-a-glance"></a>

**What Ne'ma does.** It reduces food waste. Businesses (supermarkets, restaurants, bakeries; later hotels and households) upload inventory and expiry dates. The platform scores every item for surplus risk. Items at risk are alerted, then either **donated** to charities (after a safety check), **sold at a discount** as surprise bags, or **composted**. Every outcome updates impact KPIs (meals saved, losses avoided, revenue, recycled weight).

**MVP scope**

- Supermarkets Sector: sync inventory, risk alerts, choose surplus action.
- Restaurants & Bakeries Sector: list surplus, validate pickup codes.
- Customer: browse, reserve and pay for surprise bags, collect with a pickup code.
- Logistics & Waste Management (Collector): pickup, quality inspection, composting.
- Charity Partners (via the NGO System): receive and answer donation requests.
- System Admin: verify deliveries and close incidents.
- Payment Gateway is **simulated** in the prototype.

**FUTURE WORK (not in MVP):** Householders (UC-01, 02, 03) and Hotels & Resorts (UC-06, 07, 15). Their tables are in the schema but marked future.

**Building blocks named in the sequence diagrams [BOOK]**

| Component | Role |
|---|---|
| Mobile App | Customer interface (browse, reserve, pay, show pickup code). |
| Web Dashboard | Business Manager, Charity Representative, Collector and Admin interface. |
| Surplus Engine (Core) | Detection, Safety Gate, pickup assignment, impact closure. |
| Order Service (Core) | Listings search, stock lock, payment, order lifecycle. |
| AI Matching Engine | Ranks charities for a donation (decision support). |
| Notification Service | Push and web notifications. |
| Cloud Database | All persistent data (see section 9). |
| Payment Gateway (Simulated) | External payment provider stand-in. |
| Supermarket ERP System | External source of stock and expiry data. |

---

## 2. Where everything is
<a id="where-everything-is"></a>

Your `System Design` folder maps to the book like this (page numbers are in `DIAGRAM BOOK.pdf`).

| No. | Diagram | Folder | File | Book pages |
|---|---|---|---|---|
| 00 | Context Diagram | `CONTEXT` | `00_Context_Diagram.pdf` | 3-5 |
| 01 | Use Case Diagram | `USE CASE` | `01_Use_Case_Diagram.pdf` | 6-8 |
| 02 | Sequence Diagram: Order & Pickup | `SEQUENCE` | `02_Sequence_Order_and_Pickup.pdf` | 9-11 |
| 03 | Sequence Diagram: Surplus Donation | `SEQUENCE` | `03_Sequence_Surplus_Donation.pdf` | 12-14 |
| 04 | Activity Diagram | `ACTIVITY` | `04_Activity_Diagram.pdf` | 15-17 |
| 05 | Use Case Specifications | `USE CASE SPESFICATION` | `05_Use_Case_Specifications.pdf` | 18-40 |
| 06 | ERD Mapping | `MAPPING` | `06_ERD_Mapping.pdf` | 41-50 |
| 07 | Flowchart | `FLOWCHART` | `07_Flowchart.pdf` | 51-55 |
| 08 | Class Diagram | `CLASS` | `08_Class_Diagram.pdf` | 56-60 |
| 09 | Data Flow Diagram | `DFD` | `09_Data_Flow_Diagram.pdf` | 61-65 |
| 10 | Entity Relationship Diagram | `ERD` | `10_Entity_Relationship_Diagram.pdf` | 66-70 |

**Reading order for a developer [PROPOSED]:** 00 Context → 01 Use Case → 05 Specifications → 04 Activity / 07 Flowchart → 02 and 03 Sequence → 10 ERD → 06 Mapping → 08 Class → 09 DFD. Read **10 (ERD) before 06 (Mapping)**: the mapping converts the ERD to tables.

**Which document answers which question**

| Question | Open |
|---|---|
| Who uses the system and what can they do? | 01 Use Case, 05 Specifications, section 4 and 6 here |
| What exactly happens, step by step? | 05 Specifications, 04 Activity, 07 Flowchart |
| What messages go between components? | 02 and 03 Sequence (section 7 here) |
| What tables and columns do I create? | 06 ERD Mapping, section 9 and 10 here |
| What classes and methods do I write? | 08 Class Diagram, section 11 here |
| Where does data come from and go to? | 00 Context, 09 DFD (section 12 here) |
| What are the thresholds and rules? | Section 5 here |

---

## 3. Naming conventions and glossary
<a id="naming-conventions-and-glossary"></a>

**Names used everywhere in the book [BOOK]**

| Use this | Not this | Meaning |
|---|---|---|
| Business Manager | Supermarket manager, Hotel administrator | The user role of the sector actors (Supermarkets, Restaurants & Bakeries, Hotels). |
| Collector | Courier | Field role of the Logistics & Waste Management Sector. |
| Charity Partners | Food Bank, NGO | Organisations reached through the NGO System. |
| Customer | Buyer | Person who reserves and pays for a surprise bag. |
| Surprise bag |  | A listing of surplus meals or raw ingredients sold at a discount. |
| Safety Gate |  | Automated check of food type, storage and cooling before a donation. |
| Risk Score |  | 0 to 100 surplus-risk score from the AI analytics. |

**Code naming [PROPOSED]**

- Database: `snake_case` columns, plural table names where a word is reserved (`orders`, `users`).
- Classes and attributes: `PascalCase` classes and `camelCase` attributes, as in the Class Diagram.
- Enumerations: lowercase snake_case values, exactly as listed in section 9.3.
- Table to class: `ORDERS` is class `Order`, `USERS` is class `User`, `INVENTORY_ITEM` is `InventoryItem`.

---

## 4. Actors, roles and permissions
<a id="actors-roles-and-permissions"></a>

### 4.1 Actors [BOOK]

| Actor | Type | Role value | Notes |
|---|---|---|---|
| Supermarkets Sector (Business Manager) | Primary | business_manager | Belongs to a BUSINESS (`users.business_id`). |
| Restaurants & Bakeries Sector (Business Manager) | Primary | business_manager | Same role, different business sector. |
| Customer | Primary | customer | MVP (assumed from the Order & Pickup sequence). |
| Logistics & Waste Management Sector (Collector) | Primary | collector | Field work: pickup, inspection. |
| System Admin | Primary | system_admin | Verifies deliveries, closes incidents, sees impact reports. |
| Charity Representative | Via NGO System | charity_rep | Belongs to a CHARITY (`users.charity_id`). |
| Householders | Primary, FUTURE WORK | householder | UC-01, 02, 03. |
| Hotels & Resorts Sector | Primary, FUTURE WORK | business_manager (sector = hotel) | UC-06, 07, 15. |
| Supermarket ERP System | External system | - | Stock and expiry source. |
| NGO System | External system | - | Charity side: requests in, accept or reject out. |
| Payment Gateway | External system (simulated) | - | Payment request and result. |
| Composting & Recycling Plant | External system | - | Receives non-edible waste. |

### 4.2 Permission matrix [DERIVED]

Derived from which actor is primary on each use case. `X` = may perform, `-` = may not. Enforce this in your authorisation layer.

| Capability | business_manager | customer | collector | charity_rep | system_admin |
|---|---|---|---|---|---|
| Upload / sync inventory (UC-04) | X | - | - | - | - |
| View alerts, choose surplus action (UC-14, UC-05) | X | - | - | - | - |
| Request donation, Safety Gate (UC-18) | X | - | - | - | - |
| List surplus for sale (UC-08, 09) | X | - | - | - | - |
| Validate pickup code (UC-22) | X | - | - | - | - |
| Browse, reserve, pay (UC-20, 21) | - | X | - | - | - |
| Accept or reject donation (UC-19) | - | - | - | X | - |
| Accept task, pick up, inspect, deliver (UC-10, 11) | - | - | X | - | - |
| Verify and close incident, impact reports (UC-16) | - | - | - | - | X |

A Business Manager may only act on rows that belong to **their own** business. A Charity Representative only on matches addressed to their own charity. A Collector only on tasks assigned to them. [DERIVED]

---

## 5. Business rules and constants
<a id="business-rules-and-constants"></a>

### 5.1 Constants [BOOK]

| Constant | Value | Source |
|---|---|---|
| SURPLUS_THRESHOLD | Risk Score **above 70** | Activity, UC-17, UC-14 |
| CRITICAL_THRESHOLD | Risk Score **above 90** | Activity, UC-05 alternative flow |
| MANUAL_RANGE | 71 to 90 (manager chooses) | Activity step 4 |
| STOCK_LOCK_TTL | 15 minutes (auto-expiry for abandoned payment) | Order & Pickup sequence, UC-21 |
| DISCOUNT | 50% discount path | UC-05, UC-08 |
| PICKUP_CODE | unique code per order (6 chars assumed, `CHAR(6)`) | UC-21 [PROPOSED length] |
| COMMISSION | percentage per business (`business.commission_rate`) | UC-13 |

Boundaries: a score of exactly 70 is **not** surplus (routine). A score of exactly 90 is **not** critical (manual path).

### 5.2 Rules [BOOK unless marked]

| ID | Rule |
|---|---|
| BR-01 | Every synced item gets a Risk Score (UC-17). Scores are stored on the inventory item. |
| BR-02 | Score 70 or below: log routine data and keep monitoring. No alert. |
| BR-03 | Score above 70: create a SurplusItem, show an expiry alert on web and mobile, suggest a response (Sell / Donate / Compost), and notify the Business Manager (UC-14). These four actions are independent and can run in parallel. |
| BR-04 | Score 71 to 90: the Business Manager chooses Donate, 50% discount or Composting (UC-05). |
| BR-05 | Score above 90 (critical): no manager choice is needed. Run the Safety Gate. If it passes, alert Charity Partners and the nearest Collector automatically. If it fails, route to waste. The manager is still notified. |
| BR-06 | Every donation passes the **Safety Gate** first (type, storage, cooling). Failed: route to waste records (composting) and tell the manager the reason. |
| BR-07 | After a passed gate, the AI Matching Engine returns a ranked charity list. The request goes to the top charity. A rejection escalates to the next one. |
| BR-08 | A Collector can reject a pickup task; the system re-assigns it to the next nearest Collector (UC-10). |
| BR-09 | At pickup the Collector inspects food quality (UC-11). Unfit food goes to composting; fit food is delivered. |
| BR-10 | Pickup records store time, weight and GPS. Delivery is confirmed by the Charity Representative. |
| BR-11 | The System Admin verifies and closes the incident; KPIs (meals saved, losses avoided) are final then. |
| BR-12 | Stock is locked **atomically** at reservation, before payment. |
| BR-13 | Payment declined: release the lock **immediately**, show an error and a retry prompt. |
| BR-14 | No payment result or abandoned: the lock expires automatically after 15 minutes and the customer is notified. |
| BR-15 | Payment success: create the order with status `reserved`, send confirmation with a pickup code (push). |
| BR-16 | Pickup: the Business Manager validates the code. Valid: close the order, update KPIs (bags sold, revenue), send thank-you and impact stats. Invalid: reject, the order stays `reserved`. |
| BR-17 | Commission: the platform deducts its percentage and the merchant receives the net amount (UC-13). Stored per order as `commission_amount` and `merchant_net`. |
| BR-18 | Non-edible waste goes to the Composting & Recycling Plant; the recycled weight is recorded in impact reports (UC-12). |
| BR-19 | ERP sync failure: log the error and retry at the next scheduled interval. Manual upload (POS export) is the fallback and is scored the same way (UC-04). |
| BR-20 | A donation has at most one accepted charity at a time. [DERIVED] |
| BR-21 | An ImpactRecord belongs to exactly one source: an order, a pickup task or a waste record. [BOOK, ERD Mapping] |

---

## 6. Use cases
<a id="use-cases"></a>

Full specifications from the *Use Case Specifications* (book pages 18 to 40), with the extra use cases UC-14 to UC-22 added so every diagram step is covered.

### 6.1 Index

| ID | Name | Primary actor | Secondary actor | Scope |
|---|---|---|---|---|
| UC-01 | Subscribe to Household Plan | Householders | Payment Gateway | FUTURE WORK |
| UC-02 | Request Container Delivery | Householders | — | FUTURE WORK |
| UC-03 | Send Surplus Food Notification | Householders | — | FUTURE WORK |
| UC-04 | Sync Inventory & Expiry Dates | Supermarkets Sector (Business Manager) | Supermarket ERP System | MVP |
| UC-05 | Select Surplus Action | Supermarkets Sector (Business Manager) | — | MVP |
| UC-06 | Input Attendance & Guest Data | Hotels & Resorts Sector | — | FUTURE WORK |
| UC-07 | Schedule Daily Surplus Pickup | Hotels & Resorts Sector | — | FUTURE WORK |
| UC-08 & 09 | List Surplus Products / Raw Ingredients for Sale | Restaurants & Bakeries Sector (also Supermarkets Sector when invoked from UC-05) | — | MVP |
| UC-10 | Assign Pickup Task | Logistics & Waste Management Sector (Collector) | NGO System | MVP |
| UC-11 | Inspect Food Quality | Logistics & Waste Management Sector (Collector) | — | MVP |
| UC-12 | Route Non-Edible Waste to Composting | Logistics & Waste Management Sector (Collector) | Composting & Recycling Plant | MVP |
| UC-13 | Process Order & Commission | Customer (buyer) | Payment Gateway | MVP |
| UC-14 | Receive Expiry Alert | Supermarkets Sector (Business Manager) | — | MVP |
| UC-15 | Generate Production Forecasting | Hotels & Resorts Sector | — | FUTURE WORK |
| UC-16 | Track Rescued Food & Impact | Logistics & Waste Management Sector (Collector) | System Admin | MVP |
| UC-17 | Calculate Surplus Risk Score | Supermarkets Sector (system-triggered) | — | MVP |
| UC-18 | Run Safety Gate Check | Supermarkets Sector (Business Manager) | — | MVP |
| UC-19 | Match Surplus with Charity | Supermarkets Sector (Business Manager) | NGO System (Charity Representative) | MVP |
| UC-20 | Browse Surplus Bags | Customer | — | MVP |
| UC-21 | Reserve & Pay for Bag | Customer | Payment Gateway (simulated in the prototype) | MVP |
| UC-22 | Confirm Pickup & Handover | Restaurants & Bakeries Sector (Business Manager) | Customer | MVP |

### 6.2 Relationships [BOOK]

| Type | From | To | Meaning |
|---|---|---|---|
| include | UC-04 Sync Inventory | UC-17 Calculate Surplus Risk Score | Every synced item is scored. |
| include | UC-04 Sync Inventory | UC-14 Receive Expiry Alert | Alerts for items above 70. |
| include | UC-03 Send Surplus Food Notification | UC-10 Assign Pickup Task | FUTURE WORK. |
| include | UC-19 Match Surplus with Charity | UC-10 Assign Pickup Task | After a charity accepts. |
| include | UC-06 Input Attendance & Guest Data | UC-15 Generate Production Forecasting | FUTURE WORK. |
| include | UC-08 / UC-09 List Surplus | UC-13 Process Order & Commission | On every order. |
| include | UC-21 Reserve & Pay for Bag | UC-13 Process Order & Commission | Payment and commission. |
| include | UC-10 Assign Pickup Task | UC-16 Track Rescued Food & Impact |  |
| include | UC-12 Route Non-Edible Waste | UC-16 Track Rescued Food & Impact |  |
| extend | UC-08 List Surplus Products | UC-05 Select Surplus Action | When the manager picks 50% discount. |
| extend | UC-18 Run Safety Gate Check | UC-05 Select Surplus Action | When the manager picks Donate. |
| extend | UC-19 Match Surplus with Charity | UC-18 Run Safety Gate Check | When the gate passes. |
| extend | UC-12 Route Non-Edible Waste | UC-11 Inspect Food Quality | When the food is unfit. |

### 6.3 Specifications

#### UC-01 Subscribe to Household Plan (FUTURE WORK)

- **Primary actor:** Householders
- **Secondary actor:** Payment Gateway
- **Includes:** -
- **Extends / extended by:** -
- **Preconditions:** The user is logged into the application.

**Basic flow**

1. The user selects the monthly household subscription plan.
2. The system displays the plan details and the required amount.
3. The user enters payment details and confirms the order.
4. The system connects to the Payment Gateway to process the subscription fee.
5. The Payment Gateway confirms the successful transaction.
6. The system activates the subscription and sends a confirmation message to the user.

**Alternative flow**

- If the transaction fails, the system prompts the user to review their payment details or try again later. No subscription is activated and no charge is recorded.

**Postconditions:** The household subscription plan becomes active in the user's account.

#### UC-02 Request Container Delivery (FUTURE WORK)

- **Primary actor:** Householders
- **Secondary actor:** —
- **Includes:** -
- **Extends / extended by:** -
- **Preconditions:** The user has an active household subscription plan.

**Basic flow**

1. The user requests food storage containers.
2. The user specifies the delivery address and the number of containers needed.
3. The system records the request and notifies the logistics team to prepare the container dispatch.

**Postconditions:** The container delivery request is successfully scheduled.

#### UC-03 Send Surplus Food Notification (FUTURE WORK)

- **Primary actor:** Householders
- **Secondary actor:** —
- **Includes:** Assign Pickup Task (UC-10)
- **Extends / extended by:** -
- **Preconditions:** The user has edible surplus food available.

**Basic flow**

1. The user enters surplus food details (type, quantity, expiry condition) and requests a pickup.
2. The system automatically and mandatorily triggers the Assign Pickup Task use case for the Collector and the NGO System.

**Postconditions:** The surplus notification is sent and field collection planning is initiated.

#### UC-04 Sync Inventory & Expiry Dates

- **Primary actor:** Supermarkets Sector (Business Manager)
- **Secondary actor:** Supermarket ERP System
- **Includes:** Calculate Surplus Risk Score (UC-17), Receive Expiry Alert (UC-14)
- **Extends / extended by:** -
- **Preconditions:** Integration between the Supermarket ERP and the platform is configured, or the Business Manager has a POS / inventory export to upload.

**Basic flow**

1. The application connects with the external Supermarket ERP System to sync products.
2. The system reads inventory quantities and expiration dates.
3. For every item, the system triggers Calculate Surplus Risk Score.
4. The system triggers Receive Expiry Alert, which notifies the Business Manager of every item whose Risk Score is above 70.

**Alternative flow**

- If the ERP connection fails, the system logs the error and retries at the next scheduled interval.
- While the ERP is unavailable, the Business Manager can upload sales and inventory records (stock, expiry dates, POS) manually; the same scoring and alert rules apply.

**Postconditions:** Inventory items and expiration dates are continuously updated within the application.

#### UC-05 Select Surplus Action

- **Primary actor:** Supermarkets Sector (Business Manager)
- **Secondary actor:** —
- **Includes:** -
- **Extends / extended by:** Extended by: List Surplus Products for Sale (UC-08) [50% discount]; Run Safety Gate Check (UC-18) [Donate]
- **Preconditions:** Near-expiry products are flagged in the system with a Risk Score above 70.

**Basic flow**

1. The Business Manager views the list of near-expiry products with their Risk Scores.
2. For Risk Scores from 71 to 90, the manager selects an action path: Donate, 50% discount, or Composting.
3. If the manager selects 50% discount, the system extends to List Surplus Products for Sale.
4. If the manager selects Donate, the system extends to Run Safety Gate Check.
5. If the manager selects Composting, the item is recorded in the Waste DB and the Composting Plant is notified.

**Alternative flow**

- Risk Score above 90 (critical): the system does not wait for the manager. It runs the Safety Gate Check and, if passed, alerts Charity Partners and the nearest Collector automatically; the manager is still notified.

**Postconditions:** The disposition path for the surplus items is determined.

#### UC-06 Input Attendance & Guest Data (FUTURE WORK)

- **Primary actor:** Hotels & Resorts Sector
- **Secondary actor:** —
- **Includes:** Generate Production Forecasting (UC-15)
- **Extends / extended by:** -
- **Preconditions:** Hotel admin is logged into the management portal.

**Basic flow**

1. The hotel administrator enters daily guest occupancy data and expected meal counts.
2. Smart production forecasting is automatically executed (Generate Production Forecasting) to calculate required ingredients and prevent kitchen waste.

**Postconditions:** Precise daily cooking quantity reports are generated.

#### UC-07 Schedule Daily Surplus Pickup (FUTURE WORK)

- **Primary actor:** Hotels & Resorts Sector
- **Secondary actor:** —
- **Includes:** -
- **Extends / extended by:** -
- **Preconditions:** Hotel profile is active.

**Basic flow**

1. The hotel administrator schedules the fixed daily pickup time for surplus meals after events.
2. The system logs the scheduled time and automatically plans the Collector's route.

**Postconditions:** The daily collection schedule for the hotel is established.

#### UC-08 & 09 List Surplus Products / Raw Ingredients for Sale

- **Primary actor:** Restaurants & Bakeries Sector (also Supermarkets Sector when invoked from UC-05)
- **Secondary actor:** —
- **Includes:** Process Order & Commission (UC-13)
- **Extends / extended by:** UC-08 extends Select Surplus Action (UC-05). UC-09: -
- **Preconditions:** Merchant account is verified.

**Basic flow**

1. The restaurant or bakery lists surplus meals (UC-08) or raw ingredients (UC-09) at a discounted price. Listings appear to customers as surprise bags in Browse Surplus Bags (UC-20).
2. When a customer places an order, the system automatically enforces order payment processing and platform commission deduction (Process Order & Commission).

**Postconditions:** Sales are processed and remaining proceeds are transferred to the merchant.

#### UC-10 Assign Pickup Task

- **Primary actor:** Logistics & Waste Management Sector (Collector)
- **Secondary actor:** NGO System
- **Includes:** Track Rescued Food & Impact (UC-16)
- **Extends / extended by:** -
- **Preconditions:** A surplus food notification or request is submitted, or a Charity Partner has accepted a donation (UC-19).

**Basic flow**

1. The Collector and the NGO System receive the field surplus collection task (address, item).
2. At pickup, the Collector performs Inspect Food Quality (UC-11).
3. Upon confirmation and delivery, environmental impact metrics and rescued food statistics are automatically updated (Track Rescued Food & Impact).

**Alternative flow**

- If the Collector rejects the task, the system re-assigns it to the next nearest Collector.

**Postconditions:** Surplus food transfer is completed and weighed.

#### UC-11 Inspect Food Quality

- **Primary actor:** Logistics & Waste Management Sector (Collector)
- **Secondary actor:** —
- **Includes:** -
- **Extends / extended by:** Extended by: Route Non-Edible Waste to Composting (UC-12)
- **Preconditions:** The food item is picked up by the Collector. It has already passed the automated Safety Gate Check (UC-18).

**Basic flow**

1. The Collector physically inspects the quality and condition of the collected food on site.
2. If the food is deemed unfit for human consumption, the system conditionally extends to route the shipment to the composting and recycling plant (Route Non-Edible Waste to Composting).

**Postconditions:** Food safety for distribution is verified or spoiled items are diverted to recycling.

> Two-stage safety: the Safety Gate (UC-18) is an automated rule check on food type, storage and cooling before a donation is offered. Inspect Food Quality is the physical check at pickup.

#### UC-12 Route Non-Edible Waste to Composting

- **Primary actor:** Logistics & Waste Management Sector (Collector)
- **Secondary actor:** Composting & Recycling Plant
- **Includes:** Track Rescued Food & Impact (UC-16)
- **Extends / extended by:** Extends: Inspect Food Quality (UC-11)
- **Preconditions:** Food inspection flags the item as non-edible, or the Safety Gate Check failed.

**Basic flow**

1. Spoiled surplus food is routed to the external Composting & Recycling Plant.
2. The recycled weight is automatically recorded under environmental impact reports (Track Rescued Food & Impact).

**Postconditions:** Organic waste is successfully transferred and recycling metrics are updated.

#### UC-13 Process Order & Commission

- **Primary actor:** Customer (buyer)
- **Secondary actor:** Payment Gateway
- **Includes:** -
- **Extends / extended by:** -
- **Preconditions:** A purchase order is submitted by the customer. Included by UC-08, UC-09 and UC-21.

**Basic flow**

1. The system processes funds transferred from purchase transactions via the Payment Gateway.
2. The system automatically deducts the platform's commission percentage and transfers net earnings to the merchant / restaurant.

**Alternative flow**

- If the Payment Gateway declines the payment, no order is created, the stock lock is released immediately, no commission is recorded, and the customer receives an error and a retry prompt.

**Postconditions:** Sales settlement, commission deduction, and order confirmation are finalized.

#### UC-14 Receive Expiry Alert

- **Primary actor:** Supermarkets Sector (Business Manager)
- **Secondary actor:** —
- **Includes:** -
- **Extends / extended by:** -
- **Preconditions:** An item has a Risk Score above 70 (triggered by UC-04).

**Basic flow**

1. The system logs the surplus item (type, quantity, location).
2. The system displays an expiry alert on the web dashboard and mobile app.
3. The system provides a suggested response (Sell / Donate / Compost).
4. The system sends a notification to the Business Manager.

**Postconditions:** The manager is aware of the at-risk item and can proceed to Select Surplus Action (UC-05).

#### UC-15 Generate Production Forecasting (FUTURE WORK)

- **Primary actor:** Hotels & Resorts Sector
- **Secondary actor:** —
- **Includes:** -
- **Extends / extended by:** -
- **Preconditions:** Daily guest occupancy and expected meal counts are entered (UC-06).

**Basic flow**

1. The system compares expected meal counts with ingredient stock.
2. The system calculates the quantities to cook and the ingredients to order.
3. The system generates the daily cooking quantity report.

**Postconditions:** The forecast report is available to the hotel administrator.

#### UC-16 Track Rescued Food & Impact

- **Primary actor:** Logistics & Waste Management Sector (Collector)
- **Secondary actor:** System Admin
- **Includes:** -
- **Extends / extended by:** -
- **Preconditions:** A pickup is confirmed (UC-10) or waste is routed to composting (UC-12). Included by both.

**Basic flow**

1. The system stores the pickup record (time, weight, GPS).
2. On delivery confirmation, the system updates KPIs: meals saved and losses avoided (and recycled weight for composting).
3. The System Admin verifies and closes the incident.
4. The system finalizes the impact report.

**Postconditions:** Impact metrics are updated and the record is closed.

#### UC-17 Calculate Surplus Risk Score

- **Primary actor:** Supermarkets Sector (system-triggered)
- **Secondary actor:** —
- **Includes:** -
- **Extends / extended by:** -
- **Preconditions:** Inventory and expiry data has been received (UC-04).

**Basic flow**

1. The AI analytics engine calculates a real-time Risk Score for each item from stock, expiry dates and sales data.
2. The system stores the record in the database.
3. If the score is above 70, the system triggers Receive Expiry Alert (UC-14). If it is above 90, the critical path in UC-05 applies.

**Alternative flow**

- If the score is 70 or below, the system logs routine data and continues monitoring.

**Postconditions:** Every item has a stored Risk Score.

#### UC-18 Run Safety Gate Check

- **Primary actor:** Supermarkets Sector (Business Manager)
- **Secondary actor:** —
- **Includes:** -
- **Extends / extended by:** Extends: Select Surplus Action (UC-05) [Donate]. Extended by: Match Surplus with Charity (UC-19) [passed]
- **Preconditions:** A donation is requested for a surplus item, or the Risk Score is above 90.

**Basic flow**

1. The system checks food type, storage conditions and cooling requirements.
2. If the check passes, the system extends to Match Surplus with Charity.

**Alternative flow**

- If the check fails, the item is routed to Waste Records (composting) and the Business Manager is notified with the rejection reason.

**Postconditions:** The item is either cleared for donation or routed to waste.

> This is the automated pre-pickup check. The Collector's physical check at pickup is UC-11.

#### UC-19 Match Surplus with Charity

- **Primary actor:** Supermarkets Sector (Business Manager)
- **Secondary actor:** NGO System (Charity Representative)
- **Includes:** Assign Pickup Task (UC-10)
- **Extends / extended by:** Extends: Run Safety Gate Check (UC-18) [passed]
- **Preconditions:** The item passed the Safety Gate Check.

**Basic flow**

1. The AI Matching Engine returns a ranked charity list (location, capacity, pickup window) as decision support.
2. The system sends a donation request to the top-ranked Charity Partner.
3. The Charity Representative accepts or rejects.
4. On acceptance, the system triggers Assign Pickup Task.

**Alternative flow**

- If the charity rejects, the system escalates to the next charity on the list.

**Postconditions:** A Charity Partner is committed to receive the donation.

#### UC-20 Browse Surplus Bags

- **Primary actor:** Customer
- **Secondary actor:** —
- **Includes:** -
- **Extends / extended by:** -
- **Preconditions:** The customer is logged into the mobile app.

**Basic flow**

1. The customer opens the surplus map.
2. The app queries active listings nearby from the cloud database.
3. The app displays the available surprise bags.

**Alternative flow**

- If there are no active listings nearby, the app shows an empty state.

**Postconditions:** The customer sees the available bags.

#### UC-21 Reserve & Pay for Bag

- **Primary actor:** Customer
- **Secondary actor:** Payment Gateway (simulated in the prototype)
- **Includes:** Process Order & Commission (UC-13)
- **Extends / extended by:** -
- **Preconditions:** The customer has selected an available bag (UC-20).

**Basic flow**

1. The customer reserves the bag; the app sends a reservation request with the listing ID.
2. The Order Service locks the stock atomically.
3. The system processes payment through the Payment Gateway.
4. On success, the order is created with status Reserved and a confirmation with a pickup code is pushed to the customer.

**Alternative flow**

- Payment declined: the stock lock is released immediately; the customer receives an error and a retry prompt.
- No response or payment abandoned: the stock lock expires automatically after 15 minutes and the customer is notified.

**Postconditions:** The bag is reserved and paid, and the customer holds a pickup code.

#### UC-22 Confirm Pickup & Handover

- **Primary actor:** Restaurants & Bakeries Sector (Business Manager)
- **Secondary actor:** Customer
- **Includes:** -
- **Extends / extended by:** -
- **Preconditions:** An order exists with status Reserved.

**Basic flow**

1. The customer shows the pickup code at the store.
2. The Business Manager validates the code and confirms the handover.
3. The system closes the order and updates KPIs (bags sold, revenue).
4. The system sends the customer a thank-you message with impact stats.

**Alternative flow**

- If the code is invalid, it is rejected and the order stays Reserved.

**Postconditions:** The order is closed and sales KPIs are updated.

---

## 7. End-to-end flows
<a id="end-to-end-flows"></a>

### 7.1 Activity diagram in words [BOOK, book pages 15 to 17]

1. Start. Collect sales and inventory data (stock, expiry dates, POS) by ERP sync or POS upload.
2. Upload records to the database. Send data to the server via API.
3. Calculate the real-time surplus Risk Score. Store the records.
4. Decision: Risk Score > 70? **No**: log routine data, continue monitoring, end.
5. **Yes**: in parallel (fork): log surplus item (type, qty, location); display expiry alert on web / mobile; provide suggested response (Sell / Donate / Compost); send notification to the Business Manager. Join.
6. Decision: Risk Score > 90?
7. **Yes (critical)**: Safety Gate Check. Failed: route to waste / compost, end. Passed: in parallel, auto-alert Charity Partners and alert the nearest Collector with pickup data. Join. Admin confirms delivered and safe. Close record and generate impact reports. End.
8. **No (71 to 90)**: the manager reviews the alert and chooses an action.
9. **Donate**: Safety Gate Check. Failed: route to waste / compost, end. Passed: AI match with charity, assign pickup task, Collector picks up, **Collector inspects food quality** (unfit: route to waste / compost, end), confirm delivery, update KPIs: meals saved, end.
10. **Sell at discount**: list on platform, customer reserves and pays, confirm pickup, update KPIs: revenue, end.
11. **Record disposal**: record in the Waste DB, notify the composting plant, end.

### 7.2 Flowchart summary [BOOK, book pages 51 to 55]

Three flowcharts joined by off-page connectors: **P** = pickup, **W** = waste / compost, **S** = sale.

| Flowchart | Starts at | Ends at | Connectors |
|---|---|---|---|
| 1 Surplus Decision | Start: receive inventory and expiry data | Hand-off to P, W or S | Out: P (pickup), W (waste), S (sale) |
| 2 Pickup & Closure | Entry P (pickup) and entry W (waste) | End: impact report finalised, or waste recorded | In: P, W |
| 3 Customer Order | Start: customer opens surplus map; entry S publishes listings | End: order closed, thank-you sent | In: S |

### 7.3 Sequence 02: Order & Pickup Flow [BOOK]

**Participants:** Customer, Mobile App, Order Service (Core), Cloud Database, Payment Gateway (Simulated), Business Manager, Notification Service


**1 · Browse**

1. Customer -> Mobile App: Open surplus map
2. Mobile App -> Cloud Database: Query active listings (nearby)
3. Cloud Database --> Mobile App: Listings list
4. Mobile App --> Customer: Display surprise bags

**2 · Reserve & Pay**

5. Customer -> Mobile App: Reserve bag
6. Mobile App -> Order Service (Core): Reservation request (listing ID)
7. Order Service (Core) -> Cloud Database: Lock stock (atomic)
8. Cloud Database --> Order Service (Core): Locked
9. Order Service (Core) -> Payment Gateway (Simulated): Process payment
   - *alt* [Payment SUCCESS]
10. Payment Gateway (Simulated) --> Order Service (Core): Confirmed
11. Order Service (Core) -> Cloud Database: Create order (status = Reserved)
12. Order Service (Core) -> Notification Service: Confirmation + pickup code
13. Notification Service --> Customer: Push notification
   - *else* [Payment DECLINED]
14. Payment Gateway (Simulated) --> Order Service (Core): Declined
15. Order Service (Core) -> Cloud Database: Release stock lock (immediately)
16. Order Service (Core) --> Mobile App: Error message
17. Mobile App --> Customer: Retry prompt
   - *else* [No response / abandoned for 15 min]
18. Order Service (Core) -> Cloud Database: Release stock lock (auto-expiry, 15 min)
19. Order Service (Core) -> Notification Service: Reservation expired
20. Notification Service --> Customer: Notification
   - *end alt*

**3 · Pickup**

21. Customer -> Business Manager: Show pickup code at store
22. Business Manager -> Order Service (Core): Validate code & confirm handover
   - *alt* [Code VALID]
23. Order Service (Core) -> Cloud Database: Close order + Update KPIs (bags sold, revenue)
24. Order Service (Core) -> Notification Service: Thank-you + impact stats
25. Notification Service --> Customer: Notification
   - *else* [Code INVALID]
26. Order Service (Core) --> Business Manager: Reject code (order stays Reserved)
   - *end alt*

`->` request, `-->` response or notification.

### 7.4 Sequence 03: Surplus Donation Flow [BOOK]

**Participants:** Business Manager, Web Dashboard, Surplus Engine (Core), Cloud Database, AI Matching Engine, Notification Service, Charity Representative, Collector, System Admin


**1 · Surplus Detection**

1. Surplus Engine (Core) -> Cloud Database: Query inventory & expiry data
2. Cloud Database --> Surplus Engine (Core): Surplus item (Risk Score > 70)
3. Surplus Engine (Core) -> Notification Service: Send surplus alert
4. Notification Service --> Business Manager: Push notification

**2 · Donation Initiation**

5. Business Manager -> Web Dashboard: Select "Donate"
6. Web Dashboard -> Surplus Engine (Core): Donation request (item ID)
7. Surplus Engine (Core) (self): Safety Gate Check (type, storage, cooling)
   - *alt* [Safety Gate FAILED]
8. Surplus Engine (Core) -> Cloud Database: Route to Waste Records (composting)
9. Surplus Engine (Core) -> Notification Service: Notify rejection reason
10. Notification Service --> Business Manager: Notification
   - *else* [Safety Gate PASSED]
11. Surplus Engine (Core) -> AI Matching Engine: Request charity shortlist (location, capacity, pickup window)
12. AI Matching Engine --> Surplus Engine (Core): Ranked charity list
   - *end alt*

**3 · Charity Matching**

13. Surplus Engine (Core) -> Notification Service: Send donation request
14. Notification Service --> Charity Representative: Push notification
15. Charity Representative -> Web Dashboard: Accept / Reject
16. Web Dashboard -> Surplus Engine (Core): Decision
   - *alt* [REJECTED]
17. Surplus Engine (Core) -> Notification Service: Escalate to next charity
18. Notification Service --> Charity Representative: New request
19. Charity Representative -> Web Dashboard: Accept
20. Web Dashboard -> Surplus Engine (Core): Acceptance
   - *end alt*

**4 · Pickup & Delivery**

21. Surplus Engine (Core) -> Collector: Assign pickup task (address, item)
22. Collector (self): Inspect food quality (on site)
   - *alt* [Food UNFIT]
23. Collector -> Web Dashboard: Report unfit item
24. Web Dashboard -> Surplus Engine (Core): Status update
25. Surplus Engine (Core) -> Cloud Database: Route to Waste Records (composting)
   - *else* [Food FIT]
26. Collector -> Web Dashboard: Update status = "Picked Up"
27. Web Dashboard -> Surplus Engine (Core): Status update
28. Surplus Engine (Core) -> Cloud Database: Store pickup record (time, weight, GPS)
29. Surplus Engine (Core) -> Notification Service: Delivery alert
30. Notification Service --> Charity Representative: Notification
31. Charity Representative -> Web Dashboard: Confirm delivery
32. Web Dashboard -> Surplus Engine (Core): Delivery confirmation
   - *end alt*

**5 · Closure**

33. Surplus Engine (Core) -> Cloud Database: Close record + Update KPIs (meals saved, losses avoided)
34. Surplus Engine (Core) -> Notification Service: Impact summary
35. Notification Service --> Business Manager: Notification
36. System Admin -> Web Dashboard: Verify & close incident
37. Web Dashboard -> Cloud Database: Finalize impact report

`->` request, `-->` response or notification.

---

## 8. Status lifecycles
<a id="status-lifecycles"></a>

Allowed values come from the Class Diagram enumerations [BOOK]. The **transitions** are [DERIVED] from the flows; use them as a starting point for validation.

### 8.1 Surplus item

```mermaid
stateDiagram-v2
  [*] --> detected: risk score > 70
  detected --> action_selected: manager chooses (71-90) or system (>90)
  action_selected --> listed: discount
  action_selected --> donated: donate
  action_selected --> composted: compost
  donated --> composted: gate failed or food unfit
  listed --> closed: sold or window ended
  donated --> closed: delivery verified
  composted --> closed: recycled weight recorded
  closed --> [*]
```

### 8.2 Order

```mermaid
stateDiagram-v2
  [*] --> reserved: payment success
  reserved --> completed: pickup code valid
  reserved --> cancelled: cancelled
  reserved --> expired: not collected in window
  completed --> [*]
```

Note: a **declined** or **abandoned** payment never creates an order in the sequence diagram. See gap G-01 in section 17.

### 8.3 Donation

```mermaid
stateDiagram-v2
  [*] --> safety_check
  safety_check --> rejected: gate failed
  safety_check --> matching: gate passed
  matching --> accepted: a charity accepts
  accepted --> picked_up: collector picked up (fit)
  accepted --> rejected: unfit on inspection
  picked_up --> delivered: charity confirms
  delivered --> closed: admin verifies
  rejected --> [*]
  closed --> [*]
```

### 8.4 Other enumerations

| Enumeration | Values | Used by |
|---|---|---|
| ListingStatus | active, sold_out, expired, cancelled | LISTING.status |
| PaymentStatus | success, declined, abandoned | PAYMENT.status |
| MatchStatus | pending, accepted, rejected | CHARITY_MATCH.status (escalation moves to the next rank when `rejected`) |
| TaskStatus | assigned, picked_up, delivered, rejected, unfit | PICKUP_TASK.status (`rejected` triggers re-assignment, `unfit` triggers waste routing) |
| QualityResult | fit, unfit | PICKUP_TASK.quality_result |
| WasteReason | safety_failed, unfit_on_pickup, manager_choice | WASTE_RECORD.reason |

---

## 9. Data model
<a id="data-model"></a>

The conceptual model is the **ERD** (book pages 66 to 70). The **ERD Mapping** (pages 41 to 50) turns it into 18 tables (15 MVP + 3 FUTURE WORK).

### 9.1 Entities and relationships (ERD) [BOOK]

| Entity A (one) | Relationship | Entity B (many) | A : B | B needs an A? |
|---|---|---|---|---|
| BUSINESS | works for | BUSINESS_MANAGER | 1 : N | Yes |
| CHARITY | represents | CHARITY_REP | 1 : N | Yes |
| BUSINESS | stocks | INVENTORY_ITEM | 1 : N | Yes |
| INVENTORY_ITEM | becomes | SURPLUS_ITEM | 1 : N | Yes |
| BUSINESS_MANAGER | decides | SURPLUS_ITEM | 1 : N | No |
| SURPLUS_ITEM | is listed as | LISTING | 1 : 1 | Yes |
| LISTING | is ordered through | ORDER | 1 : N | Yes |
| CUSTOMER | places | ORDER | 1 : N | Yes |
| BUSINESS_MANAGER | hands over | ORDER | 1 : N | No |
| ORDER | is paid by | PAYMENT | 1 : N | Yes |
| SURPLUS_ITEM | is donated as | DONATION | 1 : 1 | Yes |
| BUSINESS_MANAGER | requests | DONATION | 1 : N | Yes |
| SYSTEM_ADMIN | verifies | DONATION | 1 : N | No |
| DONATION | is offered in | CHARITY_MATCH | 1 : N | Yes |
| CHARITY | is offered to | CHARITY_MATCH | 1 : N | Yes |
| CHARITY_REP | responds to | CHARITY_MATCH | 1 : N | No |
| DONATION | is collected by | PICKUP_TASK | 1 : 1 | Yes |
| COLLECTOR | performs | PICKUP_TASK | 1 : N | Yes |
| SURPLUS_ITEM | ends as | WASTE_RECORD | 1 : N | Yes |
| COMPOSTING_PLANT | is received by | WASTE_RECORD | 1 : N | No |
| PICKUP_TASK | is reported from | WASTE_RECORD | 1 : N | No |
| USER | receives | NOTIFICATION | 1 : N | Yes |
| BUSINESS | accumulates | IMPACT_RECORD | 1 : N | Yes |
| ORDER | measures a sale | IMPACT_RECORD | 1 : 1 | No |
| PICKUP_TASK | measures a delivery | IMPACT_RECORD | 1 : 1 | No |
| WASTE_RECORD | measures composting | IMPACT_RECORD | 1 : 1 | No |
| SYSTEM_ADMIN | verifies | IMPACT_RECORD | 1 : N | No |
| HOUSEHOLDER | subscribes | SUBSCRIPTION | 1 : N | Yes |
| SUBSCRIPTION | requests | CONTAINER_REQUEST | 1 : N | Yes |
| BUSINESS | forecasts for | PRODUCTION_FORECAST | 1 : N | Yes |
| DONATION | is offered to (via CHARITY_MATCH) | CHARITY | M : N | No |

`USER` is specialised (disjoint, total) into CUSTOMER, BUSINESS_MANAGER, COLLECTOR, CHARITY_REP, SYSTEM_ADMIN and HOUSEHOLDER. All are stored in one table with a `role` column.

### 9.2 Tables [BOOK]

Legend: **PK** primary key, **FK** foreign key, **UQ** unique, **NN** not null. Types are database-neutral; section 10 has PostgreSQL types.

#### `USERS`

Supports: All UCs

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `user_id` | INT | PK, NN | auto-increment |
| `full_name` | VARCHAR(100) | NN |  |
| `email` | VARCHAR(150) | UQ, NN | login |
| `phone` | VARCHAR(20) |  |  |
| `password_hash` | VARCHAR(255) | NN |  |
| `role` | ENUM | NN | customer, business_manager, collector, charity_rep, system_admin, householder (future) |
| `business_id` | INT | FK → BUSINESS | set for business_manager |
| `charity_id` | INT | FK → CHARITY | set for charity_rep |
| `created_at` | TIMESTAMP | NN |  |

> Single table for every person-actor; role is the discriminator.

#### `BUSINESS`

Supports: UC-04, 08, 09, 22

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `business_id` | INT | PK, NN |  |
| `name` | VARCHAR(150) | NN |  |
| `sector` | ENUM | NN | supermarket, restaurant, bakery, hotel |
| `address` | VARCHAR(255) |  |  |
| `latitude` | DECIMAL(9,6) |  | split from composite location |
| `longitude` | DECIMAL(9,6) |  | split from composite location |
| `erp_connected` | BOOLEAN | NN | default false |
| `commission_rate` | DECIMAL(5,2) | NN | platform commission % |
| `verified` | BOOLEAN | NN | merchant account verified |
| `created_at` | TIMESTAMP | NN |  |

#### `CHARITY`

Supports: UC-19

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `charity_id` | INT | PK, NN |  |
| `name` | VARCHAR(150) | NN |  |
| `address` | VARCHAR(255) |  |  |
| `latitude` | DECIMAL(9,6) |  |  |
| `longitude` | DECIMAL(9,6) |  |  |
| `daily_capacity_kg` | DECIMAL(8,2) |  | used by AI matching |
| `accepts_chilled` | BOOLEAN |  | cooling capability |
| `active` | BOOLEAN | NN |  |

#### `COMPOSTING_PLANT`

Supports: UC-12

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `plant_id` | INT | PK, NN |  |
| `name` | VARCHAR(150) | NN |  |
| `address` | VARCHAR(255) |  |  |
| `phone` | VARCHAR(20) |  |  |

#### `INVENTORY_ITEM`

Supports: UC-04, 17

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `item_id` | INT | PK, NN |  |
| `business_id` | INT | FK → BUSINESS, NN |  |
| `name` | VARCHAR(150) | NN |  |
| `food_type` | VARCHAR(50) | NN | input to Safety Gate |
| `storage_type` | ENUM | NN | ambient, chilled, frozen |
| `quantity` | DECIMAL(10,2) | NN |  |
| `unit` | VARCHAR(10) |  |  |
| `unit_price` | DECIMAL(10,2) |  |  |
| `expiry_date` | DATE | NN |  |
| `risk_score` | TINYINT |  | latest score, 0 to 100 |
| `scored_at` | TIMESTAMP |  |  |
| `source` | ENUM | NN | erp, pos_upload |
| `synced_at` | TIMESTAMP |  |  |

#### `SURPLUS_ITEM`

Supports: UC-05, 14, 17

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `surplus_id` | INT | PK, NN |  |
| `item_id` | INT | FK → INVENTORY_ITEM, NN |  |
| `risk_score` | TINYINT | NN | score at detection (above 70) |
| `quantity` | DECIMAL(10,2) | NN |  |
| `location` | VARCHAR(255) |  |  |
| `action` | ENUM |  | donate, discount, compost |
| `status` | ENUM | NN | detected, action_selected, listed, donated, composted, closed |
| `decided_by` | INT | FK → USERS | NULL = automatic critical path (above 90) |
| `detected_at` | TIMESTAMP | NN |  |
| `decided_at` | TIMESTAMP |  |  |

#### `LISTING`

Supports: UC-08, 09, 20

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `listing_id` | INT | PK, NN |  |
| `surplus_id` | INT | FK → SURPLUS_ITEM, UQ, NN | 1:1 with the surplus item |
| `title` | VARCHAR(150) | NN |  |
| `kind` | ENUM | NN | surprise_bag, raw_ingredients |
| `original_price` | DECIMAL(10,2) |  |  |
| `discounted_price` | DECIMAL(10,2) | NN |  |
| `quantity_available` | INT | NN | decremented by the atomic stock lock |
| `pickup_start` | TIMESTAMP |  |  |
| `pickup_end` | TIMESTAMP |  |  |
| `status` | ENUM | NN | active, sold_out, expired, cancelled |

#### `ORDERS`

Supports: UC-13, 21, 22

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `order_id` | INT | PK, NN |  |
| `listing_id` | INT | FK → LISTING, NN |  |
| `customer_id` | INT | FK → USERS, NN | role = customer |
| `quantity` | INT | NN |  |
| `total_amount` | DECIMAL(10,2) | NN |  |
| `commission_amount` | DECIMAL(10,2) | NN | derived, stored for settlement |
| `merchant_net` | DECIMAL(10,2) | NN | derived, stored for settlement |
| `status` | ENUM | NN | reserved, completed, cancelled, expired |
| `pickup_code` | CHAR(6) | UQ, NN |  |
| `lock_expires_at` | TIMESTAMP |  | 15 minutes after reservation |
| `handed_over_by` | INT | FK → USERS | business_manager who validated the code |
| `created_at` | TIMESTAMP | NN |  |
| `completed_at` | TIMESTAMP |  |  |

> Named ORDERS because ORDER is a reserved word.

#### `PAYMENT`

Supports: UC-13, 21

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `payment_id` | INT | PK, NN |  |
| `order_id` | INT | FK → ORDERS, NN | 1:N allows retries |
| `amount` | DECIMAL(10,2) | NN |  |
| `status` | ENUM | NN | success, declined, abandoned |
| `gateway_ref` | VARCHAR(100) |  | simulated gateway in the prototype |
| `processed_at` | TIMESTAMP |  |  |

#### `DONATION`

Supports: UC-05, 18

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `donation_id` | INT | PK, NN |  |
| `surplus_id` | INT | FK → SURPLUS_ITEM, UQ, NN | 1:1 with the surplus item |
| `requested_by` | INT | FK → USERS, NN | business_manager, or system on critical path |
| `safety_result` | ENUM |  | passed, failed |
| `safety_storage_ok` | BOOLEAN |  | Safety Gate: storage |
| `safety_cooling_ok` | BOOLEAN |  | Safety Gate: cooling |
| `safety_reason` | VARCHAR(255) |  | rejection reason |
| `status` | ENUM | NN | safety_check, rejected, matching, accepted, picked_up, delivered, closed |
| `verified_by` | INT | FK → USERS | system_admin who closed the incident |
| `created_at` | TIMESTAMP | NN |  |
| `closed_at` | TIMESTAMP |  |  |

#### `CHARITY_MATCH`

Supports: UC-19

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `match_id` | INT | PK, NN |  |
| `donation_id` | INT | FK → DONATION, NN | UNIQUE (donation_id, charity_id) |
| `charity_id` | INT | FK → CHARITY, NN |  |
| `rank_position` | INT | NN | AI ranking, 1 = best |
| `status` | ENUM | NN | pending, accepted, rejected |
| `responded_by` | INT | FK → USERS | charity_rep |
| `requested_at` | TIMESTAMP | NN |  |
| `responded_at` | TIMESTAMP |  |  |

> Junction table for the M:N relationship DONATION to CHARITY.

#### `PICKUP_TASK`

Supports: UC-10, 11

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `task_id` | INT | PK, NN |  |
| `donation_id` | INT | FK → DONATION, UQ, NN | 1:1 with the donation |
| `collector_id` | INT | FK → USERS, NN | role = collector |
| `pickup_address` | VARCHAR(255) | NN |  |
| `status` | ENUM | NN | assigned, picked_up, delivered, rejected, unfit |
| `quality_result` | ENUM |  | fit, unfit (UC-11) |
| `quality_notes` | VARCHAR(255) |  |  |
| `weight_kg` | DECIMAL(8,2) |  |  |
| `gps_lat` | DECIMAL(9,6) |  | split from composite GPS |
| `gps_lng` | DECIMAL(9,6) |  | split from composite GPS |
| `assigned_at` | TIMESTAMP | NN |  |
| `picked_up_at` | TIMESTAMP |  |  |
| `delivered_at` | TIMESTAMP |  |  |

#### `WASTE_RECORD`

Supports: UC-05, 12

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `waste_id` | INT | PK, NN |  |
| `surplus_id` | INT | FK → SURPLUS_ITEM, NN |  |
| `plant_id` | INT | FK → COMPOSTING_PLANT | NULL until the plant is notified |
| `pickup_task_id` | INT | FK → PICKUP_TASK | set when unfit at pickup |
| `reason` | ENUM | NN | safety_failed, unfit_on_pickup, manager_choice |
| `weight_kg` | DECIMAL(8,2) |  |  |
| `recorded_at` | TIMESTAMP | NN |  |

#### `NOTIFICATION`

Supports: UC-14, 19, 21, 22

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `notification_id` | INT | PK, NN |  |
| `user_id` | INT | FK → USERS, NN | recipient |
| `type` | VARCHAR(40) | NN | expiry_alert, donation_request, order_confirmation, ... |
| `title` | VARCHAR(150) |  |  |
| `body` | VARCHAR(500) |  |  |
| `channel` | ENUM | NN | push, web |
| `related_type` | VARCHAR(30) |  | polymorphic reference, no FK |
| `related_id` | INT |  | polymorphic reference, no FK |
| `sent_at` | TIMESTAMP | NN |  |
| `read_at` | TIMESTAMP |  |  |

#### `IMPACT_RECORD`

Supports: UC-16, 22

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `impact_id` | INT | PK, NN |  |
| `business_id` | INT | FK → BUSINESS, NN |  |
| `order_id` | INT | FK → ORDERS, UQ | exactly one source (see CHECK) |
| `pickup_task_id` | INT | FK → PICKUP_TASK, UQ | exactly one source (see CHECK) |
| `waste_id` | INT | FK → WASTE_RECORD, UQ | exactly one source (see CHECK) |
| `meals_saved` | INT |  |  |
| `losses_avoided` | DECIMAL(12,2) |  |  |
| `recycled_weight_kg` | DECIMAL(8,2) |  |  |
| `bags_sold` | INT |  |  |
| `revenue` | DECIMAL(12,2) |  |  |
| `verified_by` | INT | FK → USERS | system_admin |
| `recorded_at` | TIMESTAMP | NN |  |
| `closed_at` | TIMESTAMP |  |  |

> CHECK: exactly one of order_id, pickup_task_id, waste_id is not NULL.

#### `SUBSCRIPTION` (FUTURE WORK)

Supports: UC-01

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `subscription_id` | INT | PK, NN |  |
| `user_id` | INT | FK → USERS, NN | role = householder |
| `plan` | VARCHAR(50) | NN | monthly household plan |
| `amount` | DECIMAL(10,2) | NN |  |
| `status` | ENUM | NN | active, cancelled, expired |
| `gateway_ref` | VARCHAR(100) |  |  |
| `start_date` | DATE |  |  |
| `end_date` | DATE |  |  |

#### `CONTAINER_REQUEST` (FUTURE WORK)

Supports: UC-02

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `request_id` | INT | PK, NN |  |
| `subscription_id` | INT | FK → SUBSCRIPTION, NN | requires an active plan |
| `delivery_address` | VARCHAR(255) | NN |  |
| `container_count` | INT | NN |  |
| `status` | ENUM | NN | requested, scheduled, delivered |
| `requested_at` | TIMESTAMP | NN |  |

#### `PRODUCTION_FORECAST` (FUTURE WORK)

Supports: UC-06, 15

| Column | Type | Keys / constraints | Notes |
|---|---|---|---|
| `forecast_id` | INT | PK, NN |  |
| `business_id` | INT | FK → BUSINESS, NN | sector = hotel |
| `forecast_date` | DATE | NN |  |
| `guest_count` | INT |  |  |
| `expected_meals` | INT |  |  |
| `recommended_quantity` | DECIMAL(10,2) |  |  |
| `created_at` | TIMESTAMP | NN |  |

### 9.3 Enumerations [BOOK]

| Enumeration (DB type) | Values | Used by |
|---|---|---|
| user_role | customer, business_manager, collector, charity_rep, system_admin, householder | USERS.role |
| business_sector | supermarket, restaurant, bakery, hotel | BUSINESS.sector |
| storage_type | ambient, chilled, frozen | INVENTORY_ITEM.storage_type |
| inventory_source | erp, pos_upload | INVENTORY_ITEM.source |
| surplus_action | donate, discount, compost | SURPLUS_ITEM.action |
| surplus_status | detected, action_selected, listed, donated, composted, closed | SURPLUS_ITEM.status |
| listing_kind | surprise_bag, raw_ingredients | LISTING.kind |
| listing_status | active, sold_out, expired, cancelled | LISTING.status |
| order_status | reserved, completed, cancelled, expired | ORDERS.status |
| payment_status | success, declined, abandoned | PAYMENT.status |
| safety_result | passed, failed | DONATION.safety_result |
| donation_status | safety_check, rejected, matching, accepted, picked_up, delivered, closed | DONATION.status |
| match_status | pending, accepted, rejected | CHARITY_MATCH.status |
| task_status | assigned, picked_up, delivered, rejected, unfit | PICKUP_TASK.status |
| quality_result | fit, unfit | PICKUP_TASK.quality_result |
| waste_reason | safety_failed, unfit_on_pickup, manager_choice | WASTE_RECORD.reason |
| notification_channel | push, web | NOTIFICATION.channel |
| subscription_status | active, cancelled, expired | SUBSCRIPTION.status |
| container_status | requested, scheduled, delivered | CONTAINER_REQUEST.status |

### 9.4 Foreign keys [BOOK]

| Foreign key | References | Cardinality | Child side | Verb |
|---|---|---|---|---|
| `USERS.business_id` | `BUSINESS` | 1:N | optional | works for |
| `USERS.charity_id` | `CHARITY` | 1:N | optional | represents |
| `INVENTORY_ITEM.business_id` | `BUSINESS` | 1:N | required | stocks |
| `SURPLUS_ITEM.item_id` | `INVENTORY_ITEM` | 1:N | required | becomes |
| `SURPLUS_ITEM.decided_by` | `USERS` | 1:N | optional | decides |
| `LISTING.surplus_id` | `SURPLUS_ITEM` | 1:1 | required | is listed as |
| `ORDERS.listing_id` | `LISTING` | 1:N | required | is ordered through |
| `ORDERS.customer_id` | `USERS` | 1:N | required | places |
| `ORDERS.handed_over_by` | `USERS` | 1:N | optional | hands over |
| `PAYMENT.order_id` | `ORDERS` | 1:N | required | is paid by |
| `DONATION.surplus_id` | `SURPLUS_ITEM` | 1:1 | required | is donated as |
| `DONATION.requested_by` | `USERS` | 1:N | required | requests |
| `DONATION.verified_by` | `USERS` | 1:N | optional | verifies |
| `CHARITY_MATCH.donation_id` | `DONATION` | 1:N | required | is offered in |
| `CHARITY_MATCH.charity_id` | `CHARITY` | 1:N | required | is offered to |
| `CHARITY_MATCH.responded_by` | `USERS` | 1:N | optional | responds to |
| `PICKUP_TASK.donation_id` | `DONATION` | 1:1 | required | is collected by |
| `PICKUP_TASK.collector_id` | `USERS` | 1:N | required | performs |
| `WASTE_RECORD.surplus_id` | `SURPLUS_ITEM` | 1:N | required | ends as |
| `WASTE_RECORD.plant_id` | `COMPOSTING_PLANT` | 1:N | optional | is received by |
| `WASTE_RECORD.pickup_task_id` | `PICKUP_TASK` | 1:N | optional | is reported from |
| `NOTIFICATION.user_id` | `USERS` | 1:N | required | receives |
| `IMPACT_RECORD.business_id` | `BUSINESS` | 1:N | required | accumulates |
| `IMPACT_RECORD.order_id` | `ORDERS` | 1:1 | optional | measures a sale |
| `IMPACT_RECORD.pickup_task_id` | `PICKUP_TASK` | 1:1 | optional | measures a delivery |
| `IMPACT_RECORD.waste_id` | `WASTE_RECORD` | 1:1 | optional | measures composting |
| `IMPACT_RECORD.verified_by` | `USERS` | 1:N | optional | verifies |
| `SUBSCRIPTION.user_id` | `USERS` | 1:N | required | subscribes |
| `CONTAINER_REQUEST.subscription_id` | `SUBSCRIPTION` | 1:N | required | requests |
| `PRODUCTION_FORECAST.business_id` | `BUSINESS` | 1:N | required | forecasts for |

Total: 30 foreign keys, plus the M:N between DONATION and CHARITY realised by `CHARITY_MATCH`.

### 9.5 Special mappings

- **Role in one table [BOOK]:** all people are rows of `USERS`. `business_id` is set for Business Managers, `charity_id` for Charity Representatives.
- **Junction table [BOOK]:** `CHARITY_MATCH` holds the rank, status and times of each offer. The accepted charity is the match with `status = 'accepted'`; there is no `charity_id` on `DONATION`.
- **Exclusive arc [BOOK]:** `IMPACT_RECORD` has exactly one of `order_id`, `pickup_task_id`, `waste_id` (enforced by a CHECK).
- **Polymorphic reference [BOOK]:** `NOTIFICATION.related_type` + `related_id` have no foreign key because the target table varies.
- **Composite attributes [BOOK]:** location and GPS are split into latitude and longitude columns.
- **Stored derived values [BOOK]:** `ORDERS.commission_amount` and `merchant_net` are stored so settlement figures never change later.
- **Optional participation [BOOK]:** `SURPLUS_ITEM.decided_by` is NULL when the system acted alone (critical path above 90).

---

## 10. SQL DDL
<a id="sql-ddl"></a>

PostgreSQL script generated from the tables above. **[PROPOSED]** parts: `TIMESTAMPTZ` instead of `TIMESTAMP` (users and businesses may be in different time zones), the CHECK constraints, and the indexes. Run in the order shown.

```sql
-- Ne'ma Food Rescue: PostgreSQL schema
-- Generated from the ERD Mapping (book pages 41-50)

CREATE TYPE user_role AS ENUM ('customer', 'business_manager', 'collector', 'charity_rep', 'system_admin', 'householder');
CREATE TYPE business_sector AS ENUM ('supermarket', 'restaurant', 'bakery', 'hotel');
CREATE TYPE storage_type AS ENUM ('ambient', 'chilled', 'frozen');
CREATE TYPE inventory_source AS ENUM ('erp', 'pos_upload');
CREATE TYPE surplus_action AS ENUM ('donate', 'discount', 'compost');
CREATE TYPE surplus_status AS ENUM ('detected', 'action_selected', 'listed', 'donated', 'composted', 'closed');
CREATE TYPE listing_kind AS ENUM ('surprise_bag', 'raw_ingredients');
CREATE TYPE listing_status AS ENUM ('active', 'sold_out', 'expired', 'cancelled');
CREATE TYPE order_status AS ENUM ('reserved', 'completed', 'cancelled', 'expired');
CREATE TYPE payment_status AS ENUM ('success', 'declined', 'abandoned');
CREATE TYPE safety_result AS ENUM ('passed', 'failed');
CREATE TYPE donation_status AS ENUM ('safety_check', 'rejected', 'matching', 'accepted', 'picked_up', 'delivered', 'closed');
CREATE TYPE match_status AS ENUM ('pending', 'accepted', 'rejected');
CREATE TYPE task_status AS ENUM ('assigned', 'picked_up', 'delivered', 'rejected', 'unfit');
CREATE TYPE quality_result AS ENUM ('fit', 'unfit');
CREATE TYPE waste_reason AS ENUM ('safety_failed', 'unfit_on_pickup', 'manager_choice');
CREATE TYPE notification_channel AS ENUM ('push', 'web');
CREATE TYPE subscription_status AS ENUM ('active', 'cancelled', 'expired');
CREATE TYPE container_status AS ENUM ('requested', 'scheduled', 'delivered');

CREATE TABLE business (
  business_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  sector business_sector NOT NULL,  -- supermarket, restaurant, bakery, hotel
  address VARCHAR(255),
  latitude DECIMAL(9,6),  -- split from composite location
  longitude DECIMAL(9,6),  -- split from composite location
  erp_connected BOOLEAN NOT NULL DEFAULT FALSE,  -- default false
  commission_rate DECIMAL(5,2) NOT NULL,  -- platform commission %
  verified BOOLEAN NOT NULL,  -- merchant account verified
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE charity (
  charity_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  address VARCHAR(255),
  latitude DECIMAL(9,6),
  longitude DECIMAL(9,6),
  daily_capacity_kg DECIMAL(8,2),  -- used by AI matching
  accepts_chilled BOOLEAN,  -- cooling capability
  active BOOLEAN NOT NULL
);

CREATE TABLE composting_plant (
  plant_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  address VARCHAR(255),
  phone VARCHAR(20)
);

CREATE TABLE users (
  user_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,  -- auto-increment
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,  -- login
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role user_role NOT NULL,  -- customer, business_manager, collector, charity_rep, system_admin, householder (future)
  business_id INT REFERENCES business(business_id),  -- set for business_manager
  charity_id INT REFERENCES charity(charity_id),  -- set for charity_rep
  created_at TIMESTAMPTZ NOT NULL,
  CONSTRAINT chk_user_org CHECK ((role <> 'business_manager' OR business_id IS NOT NULL) AND (role <> 'charity_rep' OR charity_id IS NOT NULL))
);

CREATE TABLE inventory_item (
  item_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  business_id INT NOT NULL REFERENCES business(business_id),
  name VARCHAR(150) NOT NULL,
  food_type VARCHAR(50) NOT NULL,  -- input to Safety Gate
  storage_type storage_type NOT NULL,  -- ambient, chilled, frozen
  quantity DECIMAL(10,2) NOT NULL,
  unit VARCHAR(10),
  unit_price DECIMAL(10,2),
  expiry_date DATE NOT NULL,
  risk_score SMALLINT,  -- latest score, 0 to 100
  scored_at TIMESTAMPTZ,
  source inventory_source NOT NULL,  -- erp, pos_upload
  synced_at TIMESTAMPTZ,
  CONSTRAINT chk_item_score CHECK (risk_score IS NULL OR risk_score BETWEEN 0 AND 100),
  CONSTRAINT chk_item_qty CHECK (quantity >= 0)
);

CREATE TABLE surplus_item (
  surplus_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  item_id INT NOT NULL REFERENCES inventory_item(item_id),
  risk_score SMALLINT NOT NULL,  -- score at detection (above 70)
  quantity DECIMAL(10,2) NOT NULL,
  location VARCHAR(255),
  action surplus_action,  -- donate, discount, compost
  status surplus_status NOT NULL,  -- detected, action_selected, listed, donated, composted, closed
  decided_by INT REFERENCES users(user_id),  -- NULL = automatic critical path (above 90)
  detected_at TIMESTAMPTZ NOT NULL,
  decided_at TIMESTAMPTZ,
  CONSTRAINT chk_surplus_score CHECK (risk_score > 70 AND risk_score <= 100)
);

CREATE TABLE listing (
  listing_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  surplus_id INT NOT NULL UNIQUE REFERENCES surplus_item(surplus_id),  -- 1:1 with the surplus item
  title VARCHAR(150) NOT NULL,
  kind listing_kind NOT NULL,  -- surprise_bag, raw_ingredients
  original_price DECIMAL(10,2),
  discounted_price DECIMAL(10,2) NOT NULL,
  quantity_available INT NOT NULL,  -- decremented by the atomic stock lock
  pickup_start TIMESTAMPTZ,
  pickup_end TIMESTAMPTZ,
  status listing_status NOT NULL,  -- active, sold_out, expired, cancelled
  CONSTRAINT chk_listing_qty CHECK (quantity_available >= 0)
);

CREATE TABLE orders (
  order_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  listing_id INT NOT NULL REFERENCES listing(listing_id),
  customer_id INT NOT NULL REFERENCES users(user_id),  -- role = customer
  quantity INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  commission_amount DECIMAL(10,2) NOT NULL,  -- derived, stored for settlement
  merchant_net DECIMAL(10,2) NOT NULL,  -- derived, stored for settlement
  status order_status NOT NULL,  -- reserved, completed, cancelled, expired
  pickup_code CHAR(6) NOT NULL UNIQUE,
  lock_expires_at TIMESTAMPTZ,  -- 15 minutes after reservation
  handed_over_by INT REFERENCES users(user_id),  -- business_manager who validated the code
  created_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  CONSTRAINT chk_order_qty CHECK (quantity > 0)
);

CREATE TABLE payment (
  payment_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(order_id),  -- 1:N allows retries
  amount DECIMAL(10,2) NOT NULL,
  status payment_status NOT NULL,  -- success, declined, abandoned
  gateway_ref VARCHAR(100),  -- simulated gateway in the prototype
  processed_at TIMESTAMPTZ
);

CREATE TABLE donation (
  donation_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  surplus_id INT NOT NULL UNIQUE REFERENCES surplus_item(surplus_id),  -- 1:1 with the surplus item
  requested_by INT NOT NULL REFERENCES users(user_id),  -- business_manager, or system on critical path
  safety_result safety_result,  -- passed, failed
  safety_storage_ok BOOLEAN,  -- Safety Gate: storage
  safety_cooling_ok BOOLEAN,  -- Safety Gate: cooling
  safety_reason VARCHAR(255),  -- rejection reason
  status donation_status NOT NULL,  -- safety_check, rejected, matching, accepted, picked_up, delivered, closed
  verified_by INT REFERENCES users(user_id),  -- system_admin who closed the incident
  created_at TIMESTAMPTZ NOT NULL,
  closed_at TIMESTAMPTZ
);

CREATE TABLE charity_match (
  match_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  donation_id INT NOT NULL REFERENCES donation(donation_id),  -- UNIQUE (donation_id, charity_id)
  charity_id INT NOT NULL REFERENCES charity(charity_id),
  rank_position INT NOT NULL,  -- AI ranking, 1 = best
  status match_status NOT NULL,  -- pending, accepted, rejected
  responded_by INT REFERENCES users(user_id),  -- charity_rep
  requested_at TIMESTAMPTZ NOT NULL,
  responded_at TIMESTAMPTZ,
  CONSTRAINT uq_match_pair UNIQUE (donation_id, charity_id)
);

CREATE TABLE pickup_task (
  task_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  donation_id INT NOT NULL UNIQUE REFERENCES donation(donation_id),  -- 1:1 with the donation
  collector_id INT NOT NULL REFERENCES users(user_id),  -- role = collector
  pickup_address VARCHAR(255) NOT NULL,
  status task_status NOT NULL,  -- assigned, picked_up, delivered, rejected, unfit
  quality_result quality_result,  -- fit, unfit (UC-11)
  quality_notes VARCHAR(255),
  weight_kg DECIMAL(8,2),
  gps_lat DECIMAL(9,6),  -- split from composite GPS
  gps_lng DECIMAL(9,6),  -- split from composite GPS
  assigned_at TIMESTAMPTZ NOT NULL,
  picked_up_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ
);

CREATE TABLE waste_record (
  waste_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  surplus_id INT NOT NULL REFERENCES surplus_item(surplus_id),
  plant_id INT REFERENCES composting_plant(plant_id),  -- NULL until the plant is notified
  pickup_task_id INT REFERENCES pickup_task(task_id),  -- set when unfit at pickup
  reason waste_reason NOT NULL,  -- safety_failed, unfit_on_pickup, manager_choice
  weight_kg DECIMAL(8,2),
  recorded_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE notification (
  notification_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(user_id),  -- recipient
  type VARCHAR(40) NOT NULL,  -- expiry_alert, donation_request, order_confirmation, ...
  title VARCHAR(150),
  body VARCHAR(500),
  channel notification_channel NOT NULL,  -- push, web
  related_type VARCHAR(30),  -- polymorphic reference, no FK
  related_id INT,  -- polymorphic reference, no FK
  sent_at TIMESTAMPTZ NOT NULL,
  read_at TIMESTAMPTZ
);

CREATE TABLE impact_record (
  impact_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  business_id INT NOT NULL REFERENCES business(business_id),
  order_id INT UNIQUE REFERENCES orders(order_id),  -- exactly one source (see CHECK)
  pickup_task_id INT UNIQUE REFERENCES pickup_task(task_id),  -- exactly one source (see CHECK)
  waste_id INT UNIQUE REFERENCES waste_record(waste_id),  -- exactly one source (see CHECK)
  meals_saved INT,
  losses_avoided DECIMAL(12,2),
  recycled_weight_kg DECIMAL(8,2),
  bags_sold INT,
  revenue DECIMAL(12,2),
  verified_by INT REFERENCES users(user_id),  -- system_admin
  recorded_at TIMESTAMPTZ NOT NULL,
  closed_at TIMESTAMPTZ,
  CONSTRAINT chk_impact_one_source CHECK ((order_id IS NOT NULL)::int + (pickup_task_id IS NOT NULL)::int + (waste_id IS NOT NULL)::int = 1)
);

CREATE TABLE subscription (  -- FUTURE WORK
  subscription_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(user_id),  -- role = householder
  plan VARCHAR(50) NOT NULL,  -- monthly household plan
  amount DECIMAL(10,2) NOT NULL,
  status subscription_status NOT NULL,  -- active, cancelled, expired
  gateway_ref VARCHAR(100),
  start_date DATE,
  end_date DATE
);

CREATE TABLE container_request (  -- FUTURE WORK
  request_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subscription_id INT NOT NULL REFERENCES subscription(subscription_id),  -- requires an active plan
  delivery_address VARCHAR(255) NOT NULL,
  container_count INT NOT NULL,
  status container_status NOT NULL,  -- requested, scheduled, delivered
  requested_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE production_forecast (  -- FUTURE WORK
  forecast_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  business_id INT NOT NULL REFERENCES business(business_id),  -- sector = hotel
  forecast_date DATE NOT NULL,
  guest_count INT,
  expected_meals INT,
  recommended_quantity DECIMAL(10,2),
  created_at TIMESTAMPTZ NOT NULL
);

-- [PROPOSED] indexes
CREATE INDEX idx_item_business_expiry ON inventory_item (business_id, expiry_date);
CREATE INDEX idx_item_risk ON inventory_item (risk_score);
CREATE INDEX idx_surplus_status ON surplus_item (status);
CREATE INDEX idx_listing_active ON listing (status) WHERE status = 'active';
CREATE INDEX idx_order_customer ON orders (customer_id);
CREATE INDEX idx_order_lock ON orders (lock_expires_at) WHERE status = 'reserved';
CREATE INDEX idx_task_collector ON pickup_task (collector_id, status);
CREATE INDEX idx_notification_user ON notification (user_id, read_at);
-- at most one accepted charity per donation (BR-20)
CREATE UNIQUE INDEX uq_match_accepted ON charity_match (donation_id) WHERE status = 'accepted';
```

Known mismatch to resolve before running: see gap **G-01** (payment before order) and **G-14** (collector location).

---

## 11. Class model and services
<a id="class-model-and-services"></a>

From the Class Diagram (book pages 56 to 60). `-` private, `+` public.

### 11.1 User hierarchy [BOOK]

**`User` (abstract)**

Attributes: `userId: int`, `fullName: String`, `email: String`, `phone: String`, `passwordHash: String`, `role: Role`, `createdAt: DateTime`

Operations: `login(): Session`, `logout(): void`

| Subclass | Extra attributes | Operations | Association |
|---|---|---|---|
| `Customer` | (none) | `browseBags()`, `reserveBag()`, `payOrder()`, `showPickupCode()` | places `Order` |
| `BusinessManager` | `business: Business` | `uploadInventory()`, `selectSurplusAction()`, `validatePickupCode()` | works for `Business` |
| `Collector` | `currentLocation: GeoPoint` | `acceptTask()`, `inspectFood()`, `confirmPickup()` | performs `PickupTask` |
| `CharityRepresentative` | `charity: Charity` | `acceptDonation()`, `rejectDonation()`, `confirmDelivery()` | represents `Charity` |
| `SystemAdmin` | (none) | `verifyAndClose()`, `viewImpactReports()` | verifies `ImpactRecord` |
| `Householder` (FUTURE WORK) | `subscription: Subscription` | `subscribe()`, `requestContainers()`, `notifySurplus()` | subscribes `Subscription` |

### 11.2 Domain classes [BOOK]

#### `Order`

Attributes: `orderId: int`, `quantity: int`, `totalAmount: Decimal`, `commissionAmount: Decimal`, `merchantNet: Decimal`, `status: OrderStatus`, `pickupCode: String`, `lockExpiresAt: DateTime`

Operations: `isLockExpired(): boolean`, `close(): void`


#### `Listing`

Attributes: `listingId: int`, `title: String`, `kind: ListingKind`, `discountedPrice: Decimal`, `quantityAvailable: int`, `status: ListingStatus`

Operations: `isAvailable(): boolean`, `reserve(qty): boolean`


#### `SurplusItem`

Attributes: `surplusId: int`, `riskScore: int`, `quantity: Decimal`, `action: SurplusAction`, `status: SurplusStatus`, `decidedBy: BusinessManager`, `detectedAt: DateTime`

Operations: `selectAction(a): void`


#### `InventoryItem`

Attributes: `itemId: int`, `name: String`, `foodType: String`, `storageType: StorageType`, `quantity: Decimal`, `expiryDate: Date`, `riskScore: int`, `source: ERP | POS`

Operations: `isNearExpiry(): boolean`


#### `Business`

Attributes: `businessId: int`, `name: String`, `sector: Sector`, `address: String`, `location: GeoPoint`, `commissionRate: Decimal`, `verified: boolean`

Operations: `syncInventory(): void`


#### `Payment`

Attributes: `paymentId: int`, `amount: Decimal`, `status: PaymentStatus`, `gatewayRef: String`


#### `Donation`

Attributes: `donationId: int`, `safetyResult: boolean`, `safetyReason: String`, `status: DonationStatus`, `requestedBy: BusinessManager`, `verifiedBy: SystemAdmin`

Operations: `passSafetyGate(): boolean`


#### `CharityMatch`

Attributes: `rankPosition: int`, `status: MatchStatus`, `respondedAt: DateTime`

Operations: `accept(): void`, `reject(): void`


#### `Charity`

Attributes: `charityId: int`, `name: String`, `location: GeoPoint`, `dailyCapacityKg: Decimal`, `acceptsChilled: boolean`, `active: boolean`


#### `ImpactRecord`

Attributes: `impactId: int`, `business: Business`, `mealsSaved: int`, `lossesAvoided: Decimal`, `recycledWeightKg: Decimal`, `bagsSold: int`, `revenue: Decimal`, `verifiedBy: SystemAdmin`


#### `PickupTask`

Attributes: `taskId: int`, `pickupAddress: String`, `status: TaskStatus`, `qualityResult: QualityResult`, `weightKg: Decimal`, `gps: GeoPoint`, `deliveredAt: DateTime`

Operations: `markPickedUp(): void`, `markDelivered(): void`


#### `WasteRecord`

Attributes: `wasteId: int`, `reason: WasteReason`, `weightKg: Decimal`, `recordedAt: DateTime`


#### `CompostingPlant`

Attributes: `plantId: int`, `name: String`, `address: String`


#### `Notification`

Attributes: `type: String`, `channel: Channel`, `relatedType: String`, `relatedId: int`, `sentAt: DateTime`, `readAt: DateTime`


#### `ProductionForecast` (FUTURE WORK)

Attributes: `forecastDate: Date`, `guestCount: int`, `expectedMeals: int`, `recommendedQty: Decimal`


#### `Subscription` (FUTURE WORK)

Attributes: `plan: String`, `amount: Decimal`, `status: String`, `startDate: Date`, `endDate: Date`


#### `ContainerRequest` (FUTURE WORK)

Attributes: `deliveryAddress: String`, `containerCount: int`, `status: String`


### 11.3 Class relationships [BOOK]

| From | Multiplicity | To | Kind | Verb |
|---|---|---|---|---|
| Customer | 1 : 0..* | Order | association | places |
| Business | 1 : 1..* | BusinessManager | association | works for |
| Business | 1 : 0..* | ProductionForecast | association (future) | forecasts for |
| Business | 1 : 0..* | InventoryItem | composition | stocks |
| InventoryItem | 1 : 0..* | SurplusItem | association | becomes |
| SurplusItem | 1 : 0..1 | Listing | association | is listed as |
| Listing | 1 : 0..* | Order | association | is ordered via |
| Order | 1 : 0..* | Payment | composition | is paid by |
| SurplusItem | 1 : 0..1 | Donation | association | is donated as |
| Donation | 1 : 0..* | CharityMatch | association | is offered in |
| Charity | 1 : 0..* | CharityMatch | association | is offered to |
| Charity | 1 : 1..* | CharityRepresentative | association | represents |
| Donation | 1 : 0..1 | PickupTask | association | is collected by |
| Collector | 1 : 0..* | PickupTask | association | performs |
| PickupTask | 0..1 : 0..1 | WasteRecord | association | unfit pickup |
| WasteRecord | 0..* : 0..1 | CompostingPlant | association | is received by |
| SurplusItem | 1 : 0..* | WasteRecord | association | ends as |
| ImpactRecord | 0..1 : 0..1 | Order / PickupTask / WasteRecord | association, exactly one source | measures |
| User | 1 : 0..* | Notification | association | receives |
| Householder | 1 : 0..* | Subscription | association (future) | subscribes |
| Subscription | 1 : 0..* | ContainerRequest | composition (future) | requests |

### 11.4 Services and interfaces [BOOK]

These are the Core components of the sequence diagrams. Return types use the notation of the Class Diagram.

#### `SurplusEngine` «service»

```
syncInventory(business): List<InventoryItem>
calculateRiskScore(item): int
detectSurplus(): List<SurplusItem>
runSafetyGate(donation): boolean
autoAlertCritical(surplus): void
routeToWaste(surplus, reason): WasteRecord
assignPickup(donation): PickupTask
recordImpact(source): ImpactRecord
closeIncident(donation, admin): void
```

#### `AIMatchingEngine` «service»

```
rankCharities(donation): List<CharityMatch>
escalate(donation): CharityMatch
```

#### `NotificationService` «service»

```
send(user, type, message): void
notifyExpiryAlert(manager, surplus): void
notifyDonationRequest(match): void
notifyOrderConfirmation(order): void
```

#### `OrderService` «service»

```
searchListings(location): List<Listing>
reserve(customer, listing, qty): Order
lockStock(listing, qty): boolean
processPayment(order): Payment
releaseLock(order): void
expireReservations(): void
validatePickupCode(order, code): boolean
closeOrder(order): ImpactRecord
```

#### `ERPConnector` «interface»

```
fetchInventory(business): List<InventoryItem>
```

#### `PaymentGateway` «interface»

```
charge(order, amount): PaymentResult
```

#### `SimulatedPaymentGateway` (implements `PaymentGateway`)

Notes: simulated in the prototype

```
charge(order, amount): PaymentResult
```

Dependencies [BOOK]: SurplusEngine uses InventoryItem, SurplusItem, Donation, PickupTask, WasteRecord, ImpactRecord, ERPConnector, AIMatchingEngine and NotificationService. OrderService uses Listing, Order, Payment, PaymentGateway and NotificationService. AIMatchingEngine uses CharityMatch and Charity. NotificationService uses Notification.

### 11.5 Enumerations in the class diagram [BOOK]

| Enumeration | Values |
|---|---|
| Role | customer, business_manager, collector, charity_rep, system_admin, householder |
| Sector | supermarket, restaurant, bakery, hotel |
| StorageType | ambient, chilled, frozen |
| SurplusAction | donate, discount, compost |
| SurplusStatus | detected, action_selected, listed, donated, composted, closed |
| ListingKind | surprise_bag, raw_ingredients |
| ListingStatus | active, sold_out, expired, cancelled |
| OrderStatus | reserved, completed, cancelled, expired |
| PaymentStatus | success, declined, abandoned |
| DonationStatus | safety_check, rejected, matching, accepted, picked_up, delivered, closed |
| MatchStatus | pending, accepted, rejected |
| TaskStatus | assigned, picked_up, delivered, rejected, unfit |
| QualityResult | fit, unfit |
| WasteReason | safety_failed, unfit_on_pickup, manager_choice |
| Channel | push, web |

---

## 12. Data flow diagrams
<a id="data-flow-diagrams"></a>

### 12.1 Context (Level 0) [BOOK, book pages 3 to 5]

Ne'ma is one process. Each external entity has one flow in and one flow out.

| External entity | Sends to Ne'ma | Receives from Ne'ma |
|---|---|---|
| Supermarkets Sector (Business Manager) | Inventory, expiry & POS data; surplus action | Expiry alerts, risk scores, impact reports |
| Supermarket ERP System | Stock & expiry dates | Sync requests |
| Restaurants & Bakeries Sector (Business Manager) | Surplus listings; pickup code check | Orders, payouts, sales KPIs |
| Customer | Reservation & payment; pickup code | Surprise bags, order confirmation, alerts |
| Payment Gateway (simulated) | Payment result | Payment request, commission settlement |
| NGO System (Charity Partners) | Accept / reject; delivery confirmation | Donation requests, charity shortlist |
| Collector (Logistics & Waste Mgmt) | Pickup status, quality check, time / weight / GPS | Pickup tasks (address, item) |
| Composting & Recycling Plant | Receipt of non-edible waste | Waste routing notice |
| System Admin | Verify & close incident | Impact reports |
| Hotels & Resorts Sector (FUTURE WORK) | Guest data, meal counts, pickup schedule | Production forecast, collection schedule |
| Householders (FUTURE WORK) | Subscription, surplus notice, container request | Confirmations, pickup updates |

### 12.2 Level 1 processes and data stores [BOOK]

| Process | Name | Use cases |
|---|---|---|
| 1 | Sync & Score Inventory | UC-04, UC-17 |
| 2 | Detect Surplus & Select Action | UC-05, UC-14 |
| 3 | Manage Donations | UC-10, 11, 18, 19 |
| 4 | Manage Listings & Orders | UC-08, 09, 13, 20, 21, 22 |
| 5 | Process Waste & Composting | UC-12 |
| 6 | Track Impact & Reports | UC-16 |
| 7 | Household & Hotel Services (future) | UC-01, 02, 03, 06, 07, 15 |

| Store | Name | Tables |
|---|---|---|
| D1 | Inventory Items | INVENTORY_ITEM |
| D2 | Surplus Items | SURPLUS_ITEM |
| D3 | Donations & Pickups | DONATION, CHARITY_MATCH, PICKUP_TASK |
| D4 | Listings, Orders & Payments | LISTING, ORDERS, PAYMENT |
| D5 | Waste Records | WASTE_RECORD |
| D6 | Impact Records | IMPACT_RECORD |
| D7 | Users & Organisations | USERS, BUSINESS, CHARITY, COMPOSTING_PLANT, NOTIFICATION |
| D8 | Subscriptions, Requests & Forecasts (future) | SUBSCRIPTION, CONTAINER_REQUEST, PRODUCTION_FORECAST |

### 12.3 Level 1 data flows [BOOK, book page 62]

| From |  | To | Data |
|---|---|---|---|
| Supermarket ERP System | → | 1 Sync & Score Inventory | Stock & expiry dates |
| 1 Sync & Score Inventory | → | Supermarket ERP System | Sync request |
| Supermarkets Sector (Business Manager) | → | 1 Sync & Score Inventory | Inventory & POS upload |
| 2 Detect Surplus & Select Action | → | Supermarkets Sector (Business Manager) | Alerts, risk scores, rejection reasons |
| Supermarkets Sector (Business Manager) | → | 2 Detect Surplus & Select Action | Surplus action choice |
| 3 Manage Donations | → | NGO System (Charity Partners) | Donation requests |
| NGO System (Charity Partners) | → | 3 Manage Donations | Accept / reject; delivery confirmation |
| 3 Manage Donations | → | Collector | Pickup tasks |
| Collector | → | 3 Manage Donations | Pickup status, quality, GPS |
| Restaurants & Bakeries Sector | → | 4 Manage Listings & Orders | Listings; code check |
| 4 Manage Listings & Orders | → | Restaurants & Bakeries Sector | Orders, payouts, KPIs |
| Customer | → | 4 Manage Listings & Orders | Reservation, payment, pickup code |
| 4 Manage Listings & Orders | → | Customer | Bags, confirmation, pickup code |
| 4 Manage Listings & Orders | → | Payment Gateway (simulated) | Payment request |
| Payment Gateway (simulated) | → | 4 Manage Listings & Orders | Payment result |
| 5 Process Waste & Composting | → | Composting & Recycling Plant | Waste notice |
| Composting & Recycling Plant | → | 5 Process Waste & Composting | Receipt |
| System Admin | → | 6 Track Impact & Reports | Verification |
| 6 Track Impact & Reports | → | System Admin | Impact reports |
| Householders | → | 7 Household & Hotel Services | Subscription, requests (future) |
| 7 Household & Hotel Services | → | Householders | Confirmations (future) |
| Hotels & Resorts Sector | → | 7 Household & Hotel Services | Guest data, schedule (future) |
| 7 Household & Hotel Services | → | Hotels & Resorts Sector | Forecast (future) |
| 1 Sync & Score Inventory | → | D1 Inventory Items | Items + scores |
| D1 Inventory Items | → | 2 Detect Surplus & Select Action | Scored items |
| 2 Detect Surplus & Select Action | → | D2 Surplus Items | Surplus items, chosen action |
| D2 Surplus Items | → | 3 Manage Donations | Items to donate |
| D7 Users & Organisations | → | 3 Manage Donations | Charity profiles |
| 3 Manage Donations | ↔ | D3 Donations & Pickups | Donations, matches, tasks |
| 3 Manage Donations | → | D5 Waste Records | Failed / unfit items |
| 4 Manage Listings & Orders | ↔ | D4 Listings, Orders & Payments | Listings, orders, payments |
| D2 Surplus Items | → | 4 Manage Listings & Orders | Discounted items |
| D2 Surplus Items | → | 5 Process Waste & Composting | Compost items |
| 5 Process Waste & Composting | ↔ | D5 Waste Records | Waste records, recycled weight |
| D5 Waste Records | → | 6 Track Impact & Reports | Waste records |
| D3 Donations & Pickups | → | 6 Track Impact & Reports | Delivery records |
| D4 Listings, Orders & Payments | → | 6 Track Impact & Reports | Sales records |
| 6 Track Impact & Reports | → | D6 Impact Records | Impact records |
| 7 Household & Hotel Services | ↔ | D8 Subscriptions, Requests & Forecasts | Subscriptions, forecasts (future) |
| 7 Household & Hotel Services | → | D3 Donations & Pickups | Pickup requests (future) |

### 12.4 Level 2: Process 3 Manage Donations [BOOK, book page 63]

| From |  | To | Data |
|---|---|---|---|
| D2 Surplus Items | → | 3.1 Run Safety Gate | Item to donate |
| 3.1 Run Safety Gate | → | Supermarkets Sector (Business Manager) | Rejection reason |
| 3.1 Run Safety Gate | → | D5 Waste Records | Failed item |
| 3.1 Run Safety Gate | → | 3.2 Match Charity (AI ranking) | Cleared item |
| D7 Users & Organisations | → | 3.2 Match Charity (AI ranking) | Charity profiles, capacity |
| 3.2 Match Charity (AI ranking) | → | D3 Donations & Pickups | Ranked matches |
| 3.2 Match Charity (AI ranking) | → | 3.3 Handle Donation Request | Ranked list |
| 3.3 Handle Donation Request | → | 3.2 Match Charity (AI ranking) | Rejected: escalate |
| 3.3 Handle Donation Request | → | NGO System (Charity Partners) | Donation request |
| NGO System (Charity Partners) | → | 3.3 Handle Donation Request | Accept / reject |
| 3.3 Handle Donation Request | ↔ | D3 Donations & Pickups | Match status |
| 3.3 Handle Donation Request | → | 3.4 Assign Pickup Task | Accepted donation |
| 3.4 Assign Pickup Task | → | Collector | Pickup task |
| 3.4 Assign Pickup Task | → | D3 Donations & Pickups | Task record |
| 3.4 Assign Pickup Task | → | 3.5 Inspect Food & Record Delivery | Assigned task |
| Collector | → | 3.5 Inspect Food & Record Delivery | Pickup status, quality check, GPS |
| 3.5 Inspect Food & Record Delivery | → | D3 Donations & Pickups | Pickup record (time, weight, GPS) |
| 3.5 Inspect Food & Record Delivery | → | D5 Waste Records | Unfit item |
| 3.5 Inspect Food & Record Delivery | → | NGO System (Charity Partners) | Delivery alert |
| NGO System (Charity Partners) | → | 3.5 Inspect Food & Record Delivery | Delivery confirmation |

### 12.5 Level 2: Process 4 Listings & Orders [BOOK, book page 64]

| From |  | To | Data |
|---|---|---|---|
| Restaurants & Bakeries (Business Manager) | → | 4.1 Publish Listing | Surplus listing details |
| D2 Surplus Items | → | 4.1 Publish Listing | Discounted item |
| 4.1 Publish Listing | → | D4 Listings, Orders & Payments | Listing |
| Customer | → | 4.2 Browse Listings | Search (location) |
| 4.2 Browse Listings | → | Customer | Surprise bags |
| D4 Listings, Orders & Payments | → | 4.2 Browse Listings | Active listings |
| Customer | → | 4.3 Reserve & Lock Stock | Reservation request |
| 4.3 Reserve & Lock Stock | ↔ | D4 Listings, Orders & Payments | Stock lock, order (Reserved) |
| 4.3 Reserve & Lock Stock | → | 4.4 Process Payment & Commission | Order to pay |
| 4.4 Process Payment & Commission | → | Payment Gateway (simulated) | Payment request |
| Payment Gateway (simulated) | → | 4.4 Process Payment & Commission | Payment result |
| 4.4 Process Payment & Commission | ↔ | D4 Listings, Orders & Payments | Payment, order status; release lock |
| 4.4 Process Payment & Commission | → | Customer | Confirmation + pickup code / retry prompt |
| Customer | → | 4.5 Validate Pickup & Close Order | Pickup code |
| 4.5 Validate Pickup & Close Order | → | Customer | Thank-you, impact stats |
| Restaurants & Bakeries (Business Manager) | → | 4.5 Validate Pickup & Close Order | Code validation |
| 4.5 Validate Pickup & Close Order | → | Restaurants & Bakeries (Business Manager) | Handover confirmation, payout, sales KPIs |
| D4 Listings, Orders & Payments | → | 4.5 Validate Pickup & Close Order | Order |
| 4.5 Validate Pickup & Close Order | → | D4 Listings, Orders & Payments | Closed order, sales record |

Duplicate boxes in the diagrams (D2, D3, D4, D5, NGO System, Customer, Collector) are the **same** store or entity drawn twice to avoid crossing lines.

---

## 13. Background jobs and integrations
<a id="background-jobs-and-integrations"></a>

### 13.1 Scheduled work [DERIVED]

| Job | Trigger | What it does | From |
|---|---|---|---|
| ERP sync | Scheduled interval; retry on failure | Fetch stock and expiry dates, upsert `inventory_item`, score items. | UC-04, BR-19 |
| Risk scoring | After every sync or upload | Compute `risk_score`; create `surplus_item` when above 70. | UC-17, BR-01 to BR-03 |
| Critical path | On detecting a score above 90 | Run Safety Gate, alert Charity Partners and nearest Collector. | UC-05, BR-05 |
| Reservation expiry | Every minute (suggested) | Find `orders` with `status = reserved`, no successful payment and `lock_expires_at` passed; release stock lock; notify customer. | BR-14 |
| Listing expiry | Every few minutes (suggested) | Set `listing.status = expired` after `pickup_end`. | UC-08, 20 [PROPOSED] |
| Escalation | On charity rejection or timeout | Offer the donation to the next ranked charity. | UC-19, BR-07 |

### 13.2 External integrations

| System | Direction | Interface in the book | Notes |
|---|---|---|---|
| Supermarket ERP | in / out | `ERPConnector.fetchInventory(business)` | Sync request out, stock and expiry in. |
| Payment Gateway | out / in | `PaymentGateway.charge(order, amount)` | Simulated in the prototype (`SimulatedPaymentGateway`). |
| NGO System / Charity Partners | out / in | Donation requests out; accept or reject in | Delivered through the Web Dashboard and notifications. |
| Composting & Recycling Plant | out / in | Waste notice out, receipt in | UC-12. |
| AI analytics | internal | `SurplusEngine.calculateRiskScore`, `AIMatchingEngine.rankCharities` | Algorithms are not specified. See G-03 and G-04. |

---

## 14. Proposed API
<a id="proposed-api"></a>

**[PROPOSED]** REST paths derived from the use cases and sequence diagrams. Nothing here is in the book. Adapt to your framework. All endpoints require authentication; roles refer to section 4.

| Method | Path | Role | Use case | Notes |
|---|---|---|---|---|
| POST | /auth/login | all | User.login() | - |
| POST | /businesses/{id}/inventory/sync | business_manager | UC-04 | Triggers ERP sync (SurplusEngine.syncInventory). |
| POST | /businesses/{id}/inventory/upload | business_manager | UC-04 alt | POS / stock file upload. |
| GET | /businesses/{id}/inventory | business_manager | UC-04 | Items with risk scores. |
| GET | /surplus-items?status=&minRisk= | business_manager | UC-14 | Alert list for the dashboard. |
| GET | /surplus-items/{id} | business_manager | UC-14 | Detail with suggested response. |
| POST | /surplus-items/{id}/action | business_manager | UC-05 | Body: `action` = donate, discount or compost. |
| POST | /surplus-items/{id}/donation | business_manager | UC-18 | Starts the Safety Gate, then matching. Returns the donation. |
| GET | /donations/{id} | business_manager, system_admin | UC-18, 19 | Status, matches, pickup task. |
| GET | /charity/me/matches?status=pending | charity_rep | UC-19 | Incoming donation requests. |
| POST | /matches/{id}/respond | charity_rep | UC-19 | Body: `accept` or `reject` (reject escalates). |
| GET | /collectors/me/tasks | collector | UC-10 | Assigned pickup tasks. |
| POST | /pickup-tasks/{id}/accept | collector | UC-10 | Or `/reject` to trigger re-assignment. |
| POST | /pickup-tasks/{id}/pickup | collector | UC-10 | Records time, weight, GPS. |
| POST | /pickup-tasks/{id}/inspect | collector | UC-11 | Body: `fit` or `unfit` + notes. Unfit creates a waste record (UC-12). |
| POST | /pickup-tasks/{id}/deliver | collector | UC-10 | Then the charity confirms. |
| POST | /donations/{id}/confirm-delivery | charity_rep | UC-10, 19 |  |
| POST | /donations/{id}/close | system_admin | UC-16 | Verify and close the incident. |
| POST | /listings | business_manager | UC-08, 09 | Publish a surprise bag or raw ingredients. |
| GET | /listings?near=lat,lng&radius= | customer | UC-20 | Active listings nearby. |
| POST | /orders | customer | UC-21 | Body: `listingId`, `quantity`, payment details. Locks stock, calls the gateway, creates the order. |
| GET | /orders/{id} | customer, business_manager | UC-21, 22 | Status and pickup code (code only for the customer). |
| POST | /orders/{id}/validate-code | business_manager | UC-22 | Body: `code`. Closes the order on success. |
| GET | /impact?businessId=&from=&to= | business_manager, system_admin | UC-16 | KPIs: meals saved, losses avoided, bags sold, revenue, recycled weight. |
| GET | /me/notifications | all | UC-14, 19, 21, 22 |  |
| POST | /notifications/{id}/read | all | - |  |

FUTURE WORK endpoints (not in the MVP): `POST /subscriptions`, `POST /subscriptions/{id}/container-requests`, `POST /pickup-requests` (UC-03), `POST /businesses/{id}/forecast` (UC-06, 15), `PUT /businesses/{id}/pickup-schedule` (UC-07).

---

## 15. Traceability matrix
<a id="traceability-matrix"></a>

Use case to tables, service operations and diagrams. Service operations are the ones named in the Class Diagram; `none defined` marks a gap.

| UC | Name | Tables | Service operations | Diagrams (book numbers) |
|---|---|---|---|---|
| UC-01 | Subscribe to Household Plan | `SUBSCRIPTION` | none defined (future) | 01, 05 |
| UC-02 | Request Container Delivery | `CONTAINER_REQUEST` | none defined (future) | 01, 05 |
| UC-03 | Send Surplus Food Notification | none (see G-08) | none defined (future) | 01, 05 |
| UC-04 | Sync Inventory & Expiry Dates | `BUSINESS`, `INVENTORY_ITEM` | SurplusEngine.syncInventory, calculateRiskScore | 01, 04, 05, 07, 09 |
| UC-05 | Select Surplus Action | `SURPLUS_ITEM`, `DONATION`, `WASTE_RECORD` | BusinessManager.selectSurplusAction; SurplusEngine.autoAlertCritical | 01, 04, 05, 07 |
| UC-06 | Input Attendance & Guest Data | `PRODUCTION_FORECAST` | none defined (future) | 01, 05 |
| UC-07 | Schedule Daily Surplus Pickup | none (see G-08) | none defined (future) | 01, 05 |
| UC-08 | List Surplus Products | `BUSINESS`, `LISTING` | none defined (see G-06) | 01, 05, 07, 09 |
| UC-09 | List Raw Surplus Ingredients | `BUSINESS`, `LISTING` | none defined (see G-06) | 01, 05, 07, 09 |
| UC-10 | Assign Pickup Task | `PICKUP_TASK` | SurplusEngine.assignPickup; Collector.acceptTask, confirmPickup | 01, 03, 05, 07, 09 |
| UC-11 | Inspect Food Quality | `PICKUP_TASK` | Collector.inspectFood | 01, 03, 04, 05, 07 |
| UC-12 | Route Non-Edible Waste to Composting | `COMPOSTING_PLANT`, `WASTE_RECORD` | SurplusEngine.routeToWaste | 01, 03, 05, 07, 09 |
| UC-13 | Process Order & Commission | `ORDERS`, `PAYMENT` | OrderService.processPayment, closeOrder | 01, 02, 05, 09 |
| UC-14 | Receive Expiry Alert | `SURPLUS_ITEM`, `NOTIFICATION` | NotificationService.notifyExpiryAlert; SurplusEngine.detectSurplus | 04, 05, 07 |
| UC-15 | Generate Production Forecasting | `PRODUCTION_FORECAST` | none defined (future) | 01, 05 |
| UC-16 | Track Rescued Food & Impact | `IMPACT_RECORD` | SurplusEngine.recordImpact, closeIncident; SystemAdmin.verifyAndClose | 03, 05, 09 |
| UC-17 | Calculate Surplus Risk Score | `INVENTORY_ITEM`, `SURPLUS_ITEM` | SurplusEngine.calculateRiskScore, detectSurplus | 04, 05, 07 |
| UC-18 | Run Safety Gate Check | `DONATION` | SurplusEngine.runSafetyGate; Donation.passSafetyGate | 03, 04, 05, 07, 09 |
| UC-19 | Match Surplus with Charity | `CHARITY`, `CHARITY_MATCH`, `NOTIFICATION` | AIMatchingEngine.rankCharities, escalate; NotificationService.notifyDonationRequest; CharityRepresentative.acceptDonation, rejectDonation | 03, 05, 07, 09 |
| UC-20 | Browse Surplus Bags | `LISTING` | OrderService.searchListings | 02, 05, 07, 09 |
| UC-21 | Reserve & Pay for Bag | `ORDERS`, `PAYMENT`, `NOTIFICATION` | OrderService.reserve, lockStock, processPayment, releaseLock, expireReservations | 02, 05, 07, 09 |
| UC-22 | Confirm Pickup & Handover | `BUSINESS`, `ORDERS`, `NOTIFICATION`, `IMPACT_RECORD` | OrderService.validatePickupCode, closeOrder; BusinessManager.validatePickupCode | 02, 05, 07, 09 |

---

## 16. Suggested build order
<a id="suggested-build-order"></a>

**[PROPOSED]** Each step produces something you can demo.

1. **Foundation.** Database from section 10, authentication, `users`, `business`, `charity`, role checks (section 4).
2. **Inventory and scoring.** UC-04 upload and sync, UC-17 risk scoring (start with a simple expiry-based formula, see G-03).
3. **Surplus and alerts.** UC-14 alerts, UC-05 action selection, notifications (push / web).
4. **Discount sales.** UC-08/09 listings, UC-20 browse, UC-21 reserve and pay with the simulated gateway, UC-22 pickup code, UC-13 commission. Resolve G-01 first.
5. **Donations.** UC-18 Safety Gate, UC-19 matching with escalation, UC-10 pickup tasks, UC-11 inspection, UC-12 waste routing.
6. **Impact and admin.** UC-16 impact records, admin verification, dashboards.
7. **Critical path and jobs.** Above-90 automation, reservation expiry job, ERP sync scheduler.
8. **Future work.** Householders (UC-01 to 03) and Hotels (UC-06, 07, 15) using the future tables.

---

## 17. Known gaps and decisions to make
<a id="known-gaps-and-decisions"></a>

These are inconsistencies or missing pieces found while consolidating the book. Decide each one before (or while) coding. Section references point to where it matters.

| ID | Topic | Problem | Suggested decision |
|---|---|---|---|
| G-01 | Payment before order | The sequence locks stock, takes payment, and only then creates the order. But `payment.order_id` is NOT NULL and `payment.status` includes `declined` and `abandoned`, so a failed payment has no order to attach to. | Choose one: (a) create the order first with status `reserved` and attach every payment attempt to it; (b) make `payment.order_id` nullable and store `listing_id` and `customer_id` on the attempt; (c) add an order status such as `pending_payment`. |
| G-02 | Safety Gate rules | The gate checks type, storage and cooling but the pass criteria are not defined. | Define a rule table (food types that can never be donated, required cold chain, maximum hours out of refrigeration). |
| G-03 | Risk Score algorithm | Inputs are stock, expiry dates and sales data; the formula and refresh frequency are not given. | Start with days-to-expiry against average daily sales; keep the function behind `calculateRiskScore` so the AI model can replace it. |
| G-04 | Charity ranking | Inputs are location, capacity and pickup window; weights are not given. | Start with distance and available capacity; keep it behind `rankCharities`. |
| G-05 | All charities reject | Escalation stops when the ranked list is exhausted; no behaviour is defined. | Notify the Business Manager and offer 50% discount or composting. |
| G-06 | Listing publishing | UC-08 and 09 exist, but no service operation creates a listing (only `searchListings`). The 50% rule is stated in UC-05; restaurants set a discounted price freely. | Add `ListingService.publish`; decide whether `discounted_price` is fixed at 50% for the discount path. |
| G-07 | Commission timing and payout | UC-13 settles at payment; the sequence closes the order at pickup. Merchant payout is not modelled because the gateway is simulated. | Decide when `commission_amount` and `merchant_net` are final and whether payouts need their own table. |
| G-08 | UC-03 and UC-07 have no tables | Household surplus pickup (UC-03) and the hotel daily pickup schedule (UC-07) are future work and are not in the schema. | Reuse `donation` and `pickup_task` for UC-03; add a recurring schedule table for UC-07. |
| G-09 | Customer in the MVP | Customer is not future work because the Order & Pickup sequence is an MVP flow, but the original Use Case Specifications did not include it. | Confirm with your supervisor; if not MVP, mark UC-20 to 22 as FUTURE WORK. |
| G-10 | KPI formulas | `meals_saved` and `losses_avoided` have no conversion rule. | Define meals per kg (or per item type) and use `unit_price x quantity` for losses avoided. |
| G-11 | Pickup code | Length and format are not given; `CHAR(6)` is assumed. | Generate server-side, unique, and limit validation attempts. |
| G-12 | Notifications | Templates, languages and which events notify whom are not specified (Arabic and English?). | Create a template per `notification.type` and decide which channel each role uses. |
| G-13 | Accounts | Registration, login, password reset and merchant verification ("Merchant account is verified") are not in any diagram. | Add flows; decide who verifies merchants (likely the System Admin). |
| G-14 | Collector location | The Class Diagram gives `Collector.currentLocation` and UC-05 needs the "nearest Collector", but `users` has no location columns. | Add `last_lat`, `last_lng`, `last_seen_at` to `users` (collector only) or a `collector_profile` table. |
| G-15 | Sessions | `User.login(): Session` exists in the class diagram; no table is defined. | Use stateless tokens, or add a sessions table if you need server-side revocation. |
| G-16 | Duplicated risk score | `inventory_item.risk_score` is the latest score; `surplus_item.risk_score` is the score at detection. Intentional, but easy to confuse. | Document it in code comments; never update the surplus copy. |
| G-17 | Time zones | Expiry dates, pickup windows and the 15-minute lock all depend on time. | Store `TIMESTAMPTZ` in UTC and convert at the edge (the DDL already does). |

---

*End of reference. Generated from the Ne'ma Diagram Book (11 diagrams, 70 pages).*


## Change note (Nov 2026): DFD and Flowchart update
- DFD (book pages 62-65) now uses the team's nine processes, numbered 1-9 (the team's DFD writes them 1.1-1.9): 3 Sync & Score Inventory, 5 Detect Surplus & Select Action, 6 Manage Donations, 7 Manage Listings & Orders, 8 Process Waste & Composting, 9 Track Impact & Reports; 1, 2 and 4 are future work (old process 7 split into households and hotels). Level 2 pages cover process 6 (6.1-6.5) and process 7 (7.1-7.6).
- Old to new numbers: 1->3, 2->5, 3->6, 4->7, 5->8, 6->9, 7->1/2/4.
- In process 7 the order is created after payment succeeds (stock lock first), see G-01. Data stores D1-D8 are unchanged.
- Flowchart page 55 also carries Flowchart 4 (households, future work). Contents page lists four flowcharts.
- Team UC numbering to book IDs: 1->UC-01, 2->UC-02, 3->UC-03, 4->UC-05, 5->UC-04, 6->UC-14, 7->UC-06, 8->UC-15, 9->UC-07, 10->UC-08, 11->UC-09, 12->UC-12, 13->UC-10, 14->UC-11, 15->UC-13, 16->UC-16.
