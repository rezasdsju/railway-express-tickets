# Railway Express Tickets

A railway ticket booking system for passengers in Bangladesh. Passengers can search train schedules, book tickets, pay through SSLCommerz, and receive booking confirmation. Operators manage train information, while administrators manage users and roles.

## Project status

This repository is at the planning and scaffold stage. The approved requirements and design documents in [`docs/`](./docs/) are the source of truth; a directory or dependency in the repository does not by itself mean that a feature or setup is approved or complete.

There are no supported project-wide install, development, build, or test instructions yet. The backend framework and implementation setup must be decided before API development proceeds. See the [milestones](./docs/planning/MILESTONES.md) for readiness gates.

## Approved direction

- **Web client:** Next.js and TypeScript, with shadcn components and Tailwind CSS.
- **API server:** A separate TypeScript server deployment. The API framework is not selected.
- **Deployments:** Separate Vercel projects for the web client and API server.
- **API surfaces:** Versioned product endpoints under `/api/v1`; Better Auth owns `/api/auth/*`.
- **Data and integrations:** MongoDB Atlas, Better Auth, SSLCommerz hosted checkout, and transactional email.
- **Server structure:** API handler → application service → domain module → repository or adapter. MongoDB access stays in repositories.

The approved architecture and its rationale are documented in [System Architecture](./docs/architecture/SYSTEM_ARCHITECTURE.md) and the [ADR register](./docs/architecture/ADR/README.md).

## Product rules at a glance

- Train search is public; a passenger must sign in to book.
- Availability shown before payment is advisory. Seats are confirmed only after verified payment success and an atomic capacity check.
- Train capacity is fixed at 100 in the MVP. There are no seat holds, seat numbers, or seat classes.
- A passenger can view only their own bookings. Roles and permissions are enforced by the server.
- Automatic refunds, cancellations, refund workflows, and waitlists are outside MVP scope.

See [Business Rules](./docs/domain/BUSINESS_RULES.md) and [Product Discovery](./docs/product/PRODUCT_DISCOVERY.md) for the complete approved behavior and scope.

## Repository map

| Path | Purpose |
|---|---|
| [`web/`](./web/) | Next.js client application |
| [`api/`](./api/) | TypeScript API server application |
| [`docs/requirements/`](./docs/requirements/) | Product requirements, use cases, acceptance criteria, and traceability |
| [`docs/domain/`](./docs/domain/) | Domain model and business rules |
| [`docs/architecture/`](./docs/architecture/) | System architecture and accepted architecture decisions |
| [`docs/api/`](./docs/api/) | API design and OpenAPI specification |
| [`docs/database/`](./docs/database/) | MongoDB design, schemas, indexes, and transaction strategy |
| [`docs/design/`](./docs/design/) | Screen specifications, user flows, and design prompts |
| [`docs/planning/`](./docs/planning/) | Epics, tasks, dependencies, and milestones |

## Documentation guide

- Start with the [SRS](./docs/requirements/SRS.md), [Use Cases](./docs/requirements/USE_CASES.md), and [Acceptance Criteria](./docs/requirements/ACCEPTANCE_CRITERIA.md) for expected behavior.
- Review the [API Design](./docs/api/API_DESIGN.md) and [OpenAPI specification](./docs/api/openapi.yaml) before changing HTTP contracts.
- Review the [Database Design](./docs/database/DATABASE_DESIGN.md) and [Transaction Strategy](./docs/database/TRANSACTION_STRATEGY.md) before changing persistence or booking behavior.
- Check the accepted decisions in the [ADR register](./docs/architecture/ADR/README.md); accepted decisions take precedence over proposals.