# GTA Commuter Buddy

A web mapping application for the Greater Toronto Area (GTA) that finds budget-constrained, time-efficient routes across toll and non-toll roads.

## Language

**Geo Route**:
A physical or computed driving path between an origin and destination (including candidate paths and the selected **Non-Toll Route**, **Hybrid Route**, or **Toll Route**).
_Avoid_: Route (when ambiguous with an **API Endpoint**)

**Non-Toll Route**:
A **Geo Route** with zero toll cost.
_Avoid_: Alternative Route

**Toll Route**:
A **Geo Route** that uses Highway 407 ETR at the full toll cost for the trip (or a non-best candidate route with tolls).

**Hybrid Route**:
The best **Geo Route** when its toll cost is greater than zero but strictly less than the trip's full toll cost, blending toll and non-toll segments under the **Commute Budget**.
_Avoid_: Recommended (as a route type label)

**API Endpoint**:
A backend HTTP handler path (such as `POST /api/route`) that serves application requests.
_Avoid_: Route, backend route

**Demo Route**:
A preset, permanently cached **Geo Route** (fixed origin, destination, and **Commute Budget**, with departure time set to the upcoming Tuesday at 8:00 AM Toronto time) used to demonstrate the application immediately without cold-start computation.
_Avoid_: Pinned route, default route, seed route

**Demo Mode**:
A toggleable frontend startup state that pre-populates the UI with the **Demo Route** inputs and loads it once the map is ready, leaving all controls interactive afterward.

**Commute Budget**:
The maximum monetary toll amount a user is willing to spend on a trip, expressed in cents on the backend and dollars in the UI.
_Avoid_: Budget (when ambiguous with **Budget-Eligible Route**)

**Budget-Eligible Route**:
A candidate **Geo Route** that intersects the **407 Toll Graph**, allowing toll-vs-time trade-off optimization.
_Avoid_: Toll-eligible route

**Route State**:
The cached routing computation for a given origin, destination, and departure time, holding the **Connected Graph** and computed **Geo Route** results keyed by **Commute Budget**.
_Avoid_: State (when ambiguous with UI state or request state)

**GTA Graph**:
The pre-loaded baseline road network of major Greater Toronto Area intersections.
_Avoid_: Base graph, initial graph

**407 Toll Graph**:
The pre-loaded network of Highway 407 ETR interchanges and toll segments.
_Avoid_: Toll graph

**User Route Graph**:
A per-request road network built by mapping candidate **Geo Route** polylines onto the **GTA Graph** and **407 Toll Graph**.
_Avoid_: Request graph

**Connected Graph**:
A simplified **User Route Graph** in which toll nodes are spaced at least 5 km apart and linked to nearby non-toll nodes via connection points.
_Avoid_: Simplified graph

**Leave Now**:
A departure mode that queries live traffic conditions for immediate travel.
_Avoid_: Live mode

**Depart At**:
A departure mode that queries predictive historical traffic conditions for a user-selected future date and time.
_Avoid_: Scheduled mode
