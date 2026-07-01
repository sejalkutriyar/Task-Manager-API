# Scalability Notes

This project is structured to scale as usage grows:

- **Modular architecture:** Controllers, routes, and models are separated,
  making it easy to add new modules (e.g. notifications, projects) without
  touching existing code.
- **API versioning (`/api/v1`):** Future breaking changes can be released
  as `/api/v2` without disrupting existing clients.
- **Stateless authentication (JWT):** No server-side session storage, so
  the API can be horizontally scaled behind a load balancer with no
  sticky-session requirement.
- **Database indexing:** Primary keys (UUID) and unique constraints (email)
  are indexed by default; additional indexes can be added on `tasks.status`
  and `tasks.user_id` as data grows.
- **Caching (future improvement):** Redis can be introduced to cache
  frequently-read data (e.g. task lists) and reduce database load.
- **Load balancing:** The backend is stateless and containerized (Docker),
  so multiple instances can run behind an Nginx/cloud load balancer.
- **Microservices (future path):** Auth and Task modules are already
  loosely coupled — they could be split into separate services if the
  application grows significantly.
- **Rate limiting:** Already implemented via `express-rate-limit` to
  protect against abuse and reduce unnecessary load.