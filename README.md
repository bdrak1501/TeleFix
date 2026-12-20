<div align="center">

<img src="docs/portfolio/banner-en.png" alt="TeleFix — SHOP, TRADE-IN, REPAIR" width="100%">

[**Live storefront**](https://telefixgliwice.pl/) · [**API documentation**](https://telefix.onrender.com/docs) · [**CI results**](https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml) · [API health](https://telefix.onrender.com/health)

**English** · [Polski](README.pl.md)

[![Backend CI](https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml)

<img src="docs/portfolio/technology-stack.png" alt="JavaScript, Node.js, Express.js, MongoDB, Stripe, Resend, Docker and GitHub Actions" width="100%">

</div>

---

<table>
<tr>
<td align="center" width="33%"><h3>72/72</h3><strong>Automated tests</strong><br><a href="https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml">CI result</a></td>
<td align="center" width="33%"><h3>21</h3><strong>Store catalog models</strong><br><a href="catalog-variants.json">Product variants</a></td>
<td align="center" width="33%"><h3>13</h3><strong>Core REST endpoints</strong><br><a href="docs/openapi.json">OpenAPI contract</a></td>
</tr>
</table>

## See the application in action

<table>
<tr>
<td width="33%" align="center"><a href="docs/portfolio/catalog.jpg"><img src="docs/portfolio/catalog.jpg" alt="Actual TeleFix catalog view" width="100%"></a><br><strong>Shop — catalog & availability</strong></td>
<td width="33%" align="center"><a href="docs/portfolio/trade-in.jpg"><img src="docs/portfolio/trade-in.jpg" alt="Actual TeleFix trade-in estimator" width="100%"></a><br><strong>Trade-in — phone estimator</strong></td>
<td width="33%" align="center"><a href="docs/portfolio/repair.jpg"><img src="docs/portfolio/repair.jpg" alt="Actual TeleFix repair estimate result" width="100%"></a><br><strong>Repair — service estimator</strong></td>
</tr>
</table>

The storefront screenshots were captured from the live TeleFix site on 20 December 2026. Phone images are AI-generated illustrations, not photographs of individual stock units. [Image provenance](docs/portfolio/ASSET_SOURCES.md).

_Screenshots from the live public website, captured on 19 December 2026. Select an image to view it at full size. Prices and availability may change._

[Open storefront](https://telefixgliwice.pl/#sklep) · [Open trade-in estimator](https://telefixgliwice.pl/wycen.html) · [Estimate repair cost](https://telefixgliwice.pl/#serwis)

## About the project

TeleFix is a comprehensive full-stack platform built for a real-world smartphone retail and repair business. It automates key business processes, including smartphone sales, device and repair cost estimation, payment processing, order fulfillment and customer communication. The integrated admin panel provides centralized management of the product catalog, pricing and availability, as well as order monitoring and sales performance analysis.

| Customer experience | Administration |
| --- | --- |
| Browse the smartphone catalog, customize product configurations, view dynamically calculated prices and place orders through the shopping cart. | Centrally manage prices and enable or disable the availability of entire products and individual variants. Changes update purchasing availability on product pages without editing their code. |
| Choose how to receive an order: parcel locker delivery, cash-on-delivery courier shipping or in-person collection. For trade-ins, ship the device or arrange collection at the customer's location. | Automatically send delivery or collection preferences and the information required to process orders and trade-in requests to the admin panel. |
| Pay through Stripe Checkout or choose a supported manual payment method. | Manage order fulfillment, monitor status history and verify payments regardless of the selected method — automatically for Stripe and manually for the other methods. |
| Estimate the value of a working or damaged phone and submit a trade-in request. | Analyze orders and sales over 7, 30 and 90 days, visualize data through charts and export data to CSV files. |
| Select a model and repair category, receive an approximate repair cost and contact the service by phone. | Repair enquiries are handled outside the admin panel. |
| Receive branded transactional email notifications. | Distinguish paid online orders, manual transactions and trade-in requests. |

## System architecture

The project separates a static browser client from a stateful backend. OVH hosts the frontend; Render runs the Node.js API. Browser requests use HTTPS and JSON. Database and service credentials remain on the server.

[![TeleFix system architecture — OVH storefront, Render API, MongoDB, Stripe, Resend and CI](docs/portfolio/architecture-en.png)](docs/portfolio/architecture-en.png)

<details>
<summary><strong>Diagram source (Mermaid)</strong></summary>

```mermaid
flowchart LR
    B["Customer / admin<br/>Browser"]
    F["OVH<br/>Static storefront"]
    A["Render<br/>Express REST API"]
    D[("MongoDB Atlas")]
    S["Stripe Checkout"]
    E["Resend Email API"]
    G["GitHub"]
    C["GitHub Actions"]

    F -->|HTML / CSS / JS| B
    B -->|HTTPS / JSON| A
    B -->|Hosted payment| S
    A -->|Create / verify session| S
    S -->|Signed webhook| A
    A -->|Mongoose| D
    A -->|Transactional email| E
    G -->|Push / PR| C
    G -->|Deploy main| A

    classDef client fill:#14283d,stroke:#4a79a7,color:#e6edf3
    classDef api fill:#152b25,stroke:#438d78,color:#e6edf3
    classDef provider fill:#29223a,stroke:#8972b9,color:#e6edf3
    classDef tooling fill:#20262e,stroke:#68788d,color:#e6edf3
    class B,F client
    class A,D api
    class S,E provider
    class G,C tooling
```

</details>

| Layer | Stack |
| --- | --- |
| Frontend | HTML5, CSS3, vanilla JavaScript |
| Backend | Node.js, Express.js, REST API |
| Database | MongoDB Atlas, Mongoose |
| Payments | Stripe Checkout, signed webhooks |
| Notifications | Resend API, configurable SMTP adapter (Nodemailer) |
| Testing & documentation | Node.js test runner, GitHub Actions, OpenAPI, Swagger UI |
| Deployment & operations | Render, OVH, Git/GitHub, Docker for database backup and restore testing |

The repository contains a storefront snapshot under [`telefix-gliwice/`](telefix-gliwice/). The independently deployed OVH version may contain newer frontend changes.

## Key engineering solutions

| Challenge | Implementation |
| --- | --- |
| 1. Payment integrity and idempotency | Stripe payment verification and atomic order creation using a unique identifier. |
| 2. Product pricing and availability | Centralized catalog, product-page availability controls and independent server-side price calculation. |
| 3. Multi-step trade-in and repair estimates | Dynamic forms and indicative price calculators in JavaScript. |
| 4. Order status consistency | Atomic updates, status history and separate manual payment confirmation. |
| 5. Reliable transactional notifications | Transactional email templates, bounded retries and Resend idempotency. |
| 6. Authentication and secrets management | Signed admin tokens, protected endpoints and environment-based configuration. |
| 7. Customer data protection | Encryption of selected customer contact fields using AES-256-GCM. |
| 8. API contract and request protection | REST API with OpenAPI, input validation, request limits and a CORS policy. |
| 9. Sales and order analytics | MongoDB aggregation, separate transaction categories and period-based statistics. |
| 10. Automated testing and continuous integration | Node.js unit and HTTP integration tests executed through GitHub Actions. |
| 11. Database backup and recovery | Manual MongoDB backup and a restore test in an isolated Docker container. |

The application enforces business rules at the API boundary instead of relying on browser-supplied data or external redirects. This helps prevent price tampering, false payment confirmations, purchases of unavailable products and duplicate orders, protecting data integrity and the correctness of business processes.

### 1. Payment integrity and idempotency

**Problem:** An abandoned payment page does not represent a purchase. Stripe may send the same event several times, while the return page may request confirmation concurrently.

**Solution:** The backend stores a separate pending checkout with the server-calculated price. It verifies the webhook signature or retrieves the session directly from Stripe, checking its identity, payment status, amount and currency. An atomic MongoDB upsert (insert only when the record does not exist) creates the order using the pending checkout identifier as a unique key.

[![Stripe payment lifecycle — validation, pending checkout, confirmation and atomic order write](docs/portfolio/payment-en.png)](docs/portfolio/payment-en.png)

<details>
<summary><strong>Sequence source (Mermaid)</strong></summary>

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as TeleFix API
    participant D as MongoDB
    participant S as Stripe
    B->>A: Start checkout
    A->>A: Validate cart and calculate total
    A->>D: Save pending checkout
    A->>S: Create checkout session
    S-->>A: Session ID and URL
    A->>D: Associate Stripe session
    A-->>B: Checkout URL
    B->>S: Complete payment
    alt Signed webhook
        S->>A: Payment event
    else Return page confirmation
        B->>A: Session ID
        A->>S: Retrieve session
        S-->>A: Payment information
    end
    A->>A: Validate session, payment, amount, currency
    A->>D: Atomic upsert using checkout ID
    Note over A,D: Only a verified paid session creates an order
```

</details>

**Outcome:** An online order is created only after verified payment. Repeated and concurrent confirmations cannot create another order — the operation is idempotent. Cash-on-delivery and in-person collection orders follow a separate flow.

**Code and documentation:** [Checkout service](src/services/checkout-payment.js) · [Webhook](src/controllers/webhook.js) · [Return-page confirmation](src/controllers/checkout-confirmation.js) · [Concurrency tests](tests/checkout-payment.test.js)

### 2. Product pricing and availability

**Problem:** Prices or availability stored in the browser may be outdated or changed by the customer. Manually editing each product page whenever the offer changes is time-consuming.

**Solution:** The admin panel allows changes to base prices and variant adjustments, as well as enabling and disabling purchases of entire products on their product pages and individual color, storage, battery and condition variants. The API merges the base catalog with MongoDB overrides. The frontend retrieves the current configuration; the backend independently calculates cart totals and rejects unavailable products, unavailable variants and expected-total discrepancies. If the catalog cannot be loaded, the purchase is not accepted using an unverified price.

**Outcome:** The administrator can manage the offer without editing HTML. Disabling a product prevents purchases rather than removing its product page. Previously recorded orders retain their original prices.

**Code and documentation:** [Catalog service](src/services/catalog.js) · [Catalog endpoints](src/routes/catalog.js) · [Pricing](pricing.js) · [Catalog tests](tests/catalog.test.js) · [Pricing tests](tests/pricing.test.js)

### 3. Multi-step trade-in and repair estimates

**Problem:** The value of a used phone depends on multiple parameters, while the cost of a repair depends on the model and fault. A generic contact form requires these details to be collected manually.

**Solution:** The trade-in estimator guides the customer through selecting a device, its specifications and technical condition, calculates an indicative price, and supports submitting a request with a collection preference. The repair estimator supports seven phone series and seven repair categories, dynamically generates model options and calculates an estimate from a browser-side price list. JavaScript manages the form state and navigation between steps.

**Outcome:** Customers can obtain an initial estimate independently, and trade-in requests reach the admin panel. Both estimates are indicative; repairs require contact with the service and trade-ins require final device inspection.

**Code and documentation:** [Trade-in estimator](https://telefixgliwice.pl/wycen.html) · [Repair estimator](https://telefixgliwice.pl/#serwis) · [Order controller](src/controllers/orders.js)

### 4. Order status consistency

**Problem:** Two concurrent status changes can overwrite each other. Repeating the same request may unnecessarily trigger another customer notification.

**Solution:** The backend updates the status only if its previous value still matches the value that was read (compare-and-set). The same operation records the previous status, new status and timestamp. Selecting the same status again performs no additional update, and manual payment confirmation is stored separately from fulfillment progress.

**Outcome:** The history makes order changes traceable, and concurrent requests cannot silently overwrite newer data. An online payment cannot be manually marked as paid without Stripe confirmation.

**Code and documentation:** [Order status service](src/services/order-status.js) · [Admin controller](src/controllers/admin.js) · [Tests](tests/order-status.test.js)

### 5. Reliable transactional notifications

**Problem:** A network failure or temporary email-provider outage may interrupt delivery. Retrying after a lost response may send the same message twice.

**Solution:** Notifications use branded HTML templates with an embedded logo and a plain-text alternative. Customer data is escaped in HTML. The Resend adapter retries transient failures up to three total attempts, with an eight-second time budget, respected retry delays and the same idempotency key across attempts.

**Outcome:** Transient failures need not result in a lost notification, and retries avoid unnecessary duplicates at Resend. This is not a persistent queue; a longer outage may require intervention.

**Code and documentation:** [Email adapter](src/services/email.js) · [Resend retries](src/services/resend-retry.js) · [Templates](src/templates/emails/) · [Retry tests](tests/resend-retry.test.js)

### 6. Authentication and secrets management

**Problem:** Hiding the admin page does not restrict access to its API. Placing Stripe, Resend or database credentials in frontend code would expose them to customers.

**Solution:** Login is verified by the backend, which issues an HMAC-SHA256-signed Bearer token valid for eight hours. Protected endpoints verify its signature and expiry. Credentials and keys are supplied through environment variables, and required secret configuration is validated at startup.

**Outcome:** Viewing order data and analytics or changing the catalog requires authentication. Sensitive credentials do not need to be stored in browser code or Git.

**Code and documentation:** [Authentication](src/middleware/auth.js) · [Configuration](src/config/env.js) · [Environment example](.env.example)

### 7. Customer data protection

**Problem:** Order records contain customer contact information. Exposure of database contents alone should not automatically disclose all stored contact data in plaintext.

**Solution:** Selected fields — name, email, phone number and address — are encrypted on the server before storage. New records use AES-256-GCM with a random initialization vector and authentication tag. Legacy AES-CTR records remain readable; decryption for order management takes place on the backend.

**Outcome:** This reduces the risk of reading protected fields if the database alone is exposed without the encryption key. Encryption does not replace access control or secret protection.

**Code and documentation:** [Encryption](src/services/encryption.js) · [Order storage](src/controllers/orders.js) · [Admin read flow](src/controllers/admin.js)

### 8. API contract and request protection

**Problem:** The frontend and backend are deployed independently, and a public API may receive invalid, oversized or excessively frequent requests.

**Solution:** OpenAPI documents the REST interface. Express validates input and limits request sizes; dedicated rate limits cover operations such as login and order submission. Middleware applies a CORS origin allowlist, security headers and centralized error handling. CORS controls browser access, but is not a substitute for authorization.

**Outcome:** The contract supports independent component development, and request controls reduce the impact of errors and abuse. Rate limits operate in a single process, not as distributed protection.

**Code and documentation:** [Express application](src/app.js) · [Rate limiting](src/middleware/rate-limit.js) · [CORS and headers](src/middleware/security.js) · [OpenAPI](docs/openapi.json)

### 9. Sales and order analytics

**Problem:** Calculating statistics from a capped order list can omit data. A trade-in request or unpaid purchase should not increase confirmed sales value.

**Solution:** The analytics endpoint uses MongoDB aggregation independently of the order list limit. It separates sales, trade-in requests and confirmed payments, grouping results by calendar day in the Europe/Warsaw time zone for 7-, 30- and 90-day periods. The results power the admin dashboard charts, and the panel also supports CSV export.

**Outcome:** The administrator receives a clear view of sales without treating trade-in estimates as sales revenue. A database failure is reported as an error rather than producing misleading zero-valued statistics.

**Code and documentation:** [Aggregation](src/services/analytics.js) · [Analytics endpoint](src/controllers/admin.js) · [Analytics tests](tests/analytics.test.js)

### 10. Automated testing and continuous integration

**Problem:** Changing prices, payment integration or order logic may unintentionally break behavior that previously worked.

**Solution:** Node.js tests cover business logic and HTTP behavior, including manipulated prices, unpaid sessions, concurrent confirmations, authorization, aggregated analytics and email failures. CI installs dependencies according to the lockfile, checks the code and runs tests. Test adapters isolate the tests from production Stripe, MongoDB and email services.

**Outcome:** Changes can be verified before deployment. The documented CI run completed with 72 of 72 tests passing. Automated tests do not replace full end-to-end testing with actual service providers.

**Code and documentation:** [Tests](tests/) · [CI workflow](.github/workflows/ci.yml) · [CI results](https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml)

### 11. Database backup and recovery

**Problem:** An administrative error or outage may cause data loss. Creating a backup file alone does not demonstrate that the data can be recovered from it.

**Solution:** A MongoDB archive was created using a user with read access to the TeleFix database and mongodump running in Docker. The archive was restored with mongorestore into a separate local container without modifying the production database.

**Outcome:** The trial restored 14 documents across three collections without errors. The procedure can be repeated when needed; scheduled automatic backups are not currently enabled.

**Code and documentation:** [Backup and recovery procedure](README_SECURITY.md)

## Application security

Operational configuration, secret handling and the database recovery procedure are documented in the [security guide](README_SECURITY.md) (Polish). These controls address specific threats but do not constitute an independent security audit.

## Quality and verification

**72 tests passed, 0 failed** on Node.js 22 in the previous verified run (19 December 2026). [Current GitHub Actions results](https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml).

<details>
<summary><strong>Automated test coverage</strong></summary>

| Area | Representative checks |
| --- | --- |
| Pricing & catalog | Modified prices, invalid variants, disabled products, storage failures |
| API & authorization | Login, protected endpoints, CORS, malformed requests, OpenAPI |
| Stripe | Invalid signature, unpaid session, amount/currency mismatch, concurrent confirmation |
| Orders & analytics | Atomic status history, repeated updates, manual confirmation, aggregate statistics |
| Email | HTML escaping, payloads, network errors, retry limits and idempotency |

</details>

CI runs on pull requests targeting `main` and configured push branches. It installs locked dependencies, checks syntax and runs the test suite. Tests use isolated adapters, not live Stripe, MongoDB or email accounts.

<details>
<summary><strong>Frontend performance snapshot</strong></summary>

A mobile Lighthouse lab measurement of the deployed storefront on 19 December 2026:

| Performance | Accessibility | Best Practices | SEO |
| :---: | :---: | :---: | :---: |
| 80 | 95 | 100 | 100 |

LCP: 5.0 s. This is a single manual measurement, not a continuous benchmark or proof of security. Further LCP improvement remains possible.

</details>

## Run locally

**Requirements:** Git, Node.js 22 and npm.

```bash
git clone https://github.com/bdrak1501/TeleFix.git
cd TeleFix
npm ci
npm run check
npm test
npm audit --omit=dev
```

No production credentials are needed to run tests.

To start the REST API, create a local `.env` from [`.env.example`](.env.example) if one does not already exist. Supply a separate development MongoDB database, Stripe test credentials, independent admin/encryption secrets and appropriate frontend origins. Configure email only when testing email delivery.

```bash
node --env-file=.env server.js
```

| Local URL | Purpose |
| --- | --- |
| [localhost:3000/docs](http://localhost:3000/docs) | Swagger API documentation |
| [localhost:3000/health](http://localhost:3000/health) | Process liveness |
| [localhost:3000/catalog](http://localhost:3000/catalog) | Current catalog |

Stripe return URLs currently point to the deployed storefront. Configure isolated staging return URLs and a test webhook before exercising a complete local checkout. Never use live credentials or real customer data for a demo.

## REST API documentation

[![Actual TeleFix Swagger API documentation](docs/portfolio/swagger.jpg)](https://telefix.onrender.com/docs)

_Public OpenAPI/Swagger documentation, captured on 19 December 2026._

The API contract is defined in the [OpenAPI specification](docs/openapi.json). The expandable table below lists endpoints and required access.

<details>
<summary><strong>REST API endpoints</strong></summary>

| Method | Path | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/health` | API process health | Public |
| GET | `/catalog` | Prices and availability | Public |
| POST | `/quote-cart` | Authoritative cart total | Public |
| POST | `/create-checkout-session` | Start online checkout | Public |
| POST | `/confirm-checkout-session` | Verify completed checkout | Public |
| POST | `/create-manual-order` | Cash on delivery / pickup order | Public |
| POST | `/create-skup-order` | Submit a trade-in | Public |
| POST | `/login` | Administrator authentication | Credentials |
| GET | `/orders` | Order list | Bearer token |
| GET | `/admin/analytics` | Aggregate statistics | Bearer token |
| POST | `/admin/catalog` | Change catalog configuration | Bearer token |
| POST | `/status` | Update order status | Bearer token |
| POST | `/webhook` | Stripe payment events | Stripe signature |

The complete [OpenAPI specification](docs/openapi.json) is served at `/openapi.json`. [Swagger UI](https://telefix.onrender.com/docs) is configured as read-only documentation rather than a production request console.

</details>

<details>
<summary><strong>Repository structure</strong></summary>

```text
TeleFix/
├── server.js                # Startup and database connection
├── src/
│   ├── app.js               # Express app factory
│   ├── config/              # Environment validation
│   ├── controllers/         # Request handling
│   ├── routes/              # REST endpoints
│   ├── middleware/          # Auth, rate limits, CORS and errors
│   ├── models/              # MongoDB schemas
│   ├── services/            # Business logic and adapters
│   ├── templates/emails/    # Transactional email layouts
│   └── validators/          # Input validation
├── pricing.js / payment.js  # Pricing and payment logic
├── catalog*.json            # Original models and variants
├── docs/                    # OpenAPI and Swagger UI
├── tests/                   # Unit and HTTP integration tests
├── .github/workflows/       # Continuous integration
└── telefix-gliwice/         # Frontend source snapshot
```

</details>

## Deployment and operational scope

Render deploys the application from the GitHub `main` branch; OVH hosts the separately uploaded storefront. MongoDB stores orders, catalog overrides and pending checkouts.

Current boundaries are intentional and documented: trade-in estimates require manual inspection, and repair estimates run in the browser with phone-based follow-up; stock quantities and reservations are not tracked; shipping labels are not issued through a carrier API. Short email retries are not a persistent outbox, rate limits are process-local, and automatic backup scheduling and external uptime monitoring are not enabled. The health endpoint checks process liveness, not full dependency readiness. Full live-provider end-to-end testing and an independent security audit remain distinct next steps.

---

<div align="center">

**TeleFix · A real smartphone sales, trade-in and repair platform.**

[Visit TeleFix](https://telefixgliwice.pl/) · [Explore the API](https://telefix.onrender.com/docs) · [Polska wersja](README.pl.md)

</div>

