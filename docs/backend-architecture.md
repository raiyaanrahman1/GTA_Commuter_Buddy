# Backend Architecture
## High Level Overview
Backend: Python
- Lightweight REST API layer
    - Backend framework: Fast API
    - Rate Limiter: Slow API with Redis Cache
    - Python TTLCache (sliding variant) for caching certain user route state
- Routing Engine:
    - OSMNx (Open Street Maps for underlying graph)
    - HERE API (for real-time routing and traffic data)
Note: Routing Engine source files are linked to API layer via an editable install, see `backend/pyproject.toml`

## Route State Cache
I have added a route state cache so that after a user's route request, the underlying graph is cached for subsequent requests for the same origin, destination, and departure time. This significantly reduces api response times for subsequent requests. Additionally, the route result for the user's selected budget is cached in the case of an identical route request (for example, when the user is using the budget slider, and moves it back to a previous state).

## Rate Limiter
The rate limiter for route requests is conditional depending on the route state cache. On a cache hit, a generous 30/minute limit is applied. On a cache miss, a restrictive 5/minute limit is applied, along with a 1000/month global limit across all users. This currently in place to save on third party api usage limits (particularly for HERE API's routing service). In the future, this can be adjusted for scalability.

## Routing Engine Details
See `docs/routing-engine-technical-flow.md` for details on the routing engine.