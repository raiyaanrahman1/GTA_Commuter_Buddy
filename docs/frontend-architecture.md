# Frontend Architecture
## High Level Overview
Frontend:
- Framework: Next js (TypeScript, TailwindCSS)
- Package Manager: pnpm
- External Libraries:
    - React MapBox (Mapping Interface and Search suggestions)
    - Mantine (UI Library)

## Routes (frontend/app)
### / (Home Page)
Contains an overview of the application for non-technical users.

### /navigator (Map Page)
Contains the main functionality of the application.

### /under-the-hood
Shows a detailed technical flow of the routing engine and engineering features for technical users.

## Map component (frontend/components/Map)
### MapDisplay.tsx
The main component which houses the map instance, routing options card, route polylines with time/cost indicators.

### MapSearchInput.tsx (frontend/components/MapSearchInput.tsx)
A custom search box for origin and destination inputs, including a button to use current location. Uses the Mapbox Search API for suggestions and geocoding. Handles geolocation caching so that the backend does not recieve different coordinates if the user re-selects the "Your Location" option. Uses the browser's `accuracy` property in `navigator.geolocation.getCurrentPosition` to infer if the user is still in the same location, as the exact coordinates can fluctuate due to network and GPS drift.

### RouteLabels.tsx (frontend/components/Map/RouteLabels.tsx)
The time/cost indicators for each route.

### RoutingOptionsCard.tsx (frontend/components/Map/RoutingOptionsCard.tsx)
Houses the trip option inputs like origin, destination, departure time option ("Leave Now" or "Depart At"), departure time, budget, and the route selector list.

### types.ts (frontend/components/Map/types.ts)
Contains type definitions that are used in multiple files within the Map component.

### routingOptions (frontend/components/Map/routingOptions/)
Contains sub-components for each input in the RoutingOptionsCard.

### utils (frontend/components/Map/utils/)
Contains utility functions for the Map component.

### hooks (frontend/components/Map/hooks/)
Contains custom React hooks for the Map component.

`useMapState.ts` manages the overall state and actions of the map component, including route options and search inputs. Do not put state directly in the MapDisplay component unless necessary, even if it's a small piece of state. If introducing a small piece of state that is unrelated to other existing hooks, keep it in `useMapState.ts`. If introducing state that would belong to an existing state grouping, include it in the specific hook for that group of state. If introducing a lot of related state, event handlers, or actions, consider creating a custom hook, and delegate the functionality to it, as is done with `useMapLoading.ts`, `useMapView.ts`, and `useRouteOptionHandlers.ts`. `useMapState` manages the following state and actions:
- Core Map States:
  - Trip Options:
    - origin
    - destination
    - maxTollCost
    - budget
    - depTimeOption
    - departureDttm
  - mapInstance
  - routeData
  - routeMetadata
  - selectedRouteIndex
  - fetchError
- Loading Overlay States (handled by `useMapLoading.ts`):
- Map View States (handled by `useMapView.ts`):
  - Viewport state based on Geolocation (latitude, longitude, zoom level)
  - Input proximity state that determine if search results should prioritize proximity to the Map view center or the origin/destination input when filled in
  - Viewport actions
    - flyToCoords
    - fitMapBounds
- Geo Route Fetching, i.e. backend calls (handled by `useMapRouting.ts`):
- Trip Options handlers (handled by `useRouteOptionHandlers.ts`):
  - handleOriginResult
  - handleDestinationResult
  - handleDepartureChange
  - handleBudgetChange
- departure time auto-refresh timing (handled by `useDepartureRefresh.ts`)
- route polyline drawing animations (handled by `useRouteAnimation.ts`)
- route selection line styling definitions (handled by `useRouteLayerStyles.ts`)
- Map Event Handlers (handled by `useMapEventHandlers.ts`)
  - onMapLoad
  - onMapClick
  
