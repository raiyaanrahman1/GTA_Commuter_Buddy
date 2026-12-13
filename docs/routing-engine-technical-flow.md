# Routing Engine Technical Flow
## Before a user route request
1. Get initial GTA graph using OSMNx (Open Street Maps) - `backend/routing_engine/src/build_simplified_gta_graph_network.py`
    - Extract 407 interchanges into a toll graph and label the interchanges based on their reference number (the distance from the first interchange)
    - Find and filter major intersections in GTA graph
    - These graphs are pre-loaded in memory and are ready before each user route request (see `route_graph_builder` object stored in request state defined in `backend/api/main.py`)
  
## On each user route request:
`backend/routing_engine/src/get_user_routes_and_best_path.py` contains the higher-level orchestrator functions to call the functions/methods in each step.

1. Build the User Route Graph - `backend/routing_engine/src/build_user_route_graph.py`:
    - Use HERE API to get polyline route data for 3 potential routes
    - Map the polyline data onto the 407 toll graph. If a toll route is returned and it intersects with the 407 toll graph, the route is a budget-elligible route (we can calculate the best route for a given budget). If no toll route is returned, or it is not budget-elligible, the route data is immediately returned to the user (all subsequent steps are no longer executed).
    - The polyline data for the routes are mapped onto the GTA graph
    - These graphs are stored as the User Route Graph


2. Simplify the User Route Graph:
    - Non-toll nodes are already simplified (to a subset where nodes are at least 5 km apart) in `backend/routing_engine/src/build_user_route_graph.py`. This simplification can be turned on or off with a boolean flag, as they are simplified again later.
    - A simplified subset of the toll nodes is calculated (where nodes are at least 5 km apart) for the connection points in the function `simplify_toll_graph_for_connecting_routes()` within `backend/routing_engine/src/build_user_traffic_routes.py`
    - Then, the non toll routes are further simplified to keep the nodes which are closest to a toll node are kept in the graph and connected to that toll node


3. Get real-time traffic durations between nodes in the graph - `backend/routing_engine/src/build_user_traffic_routes.py`
    - Using the User Route Graph, map nodes into waypoints for HERE API route requests
    - Set the duration between waypoints as edge weights in the graph

4. Calculate toll costs between toll nodes - `get_toll_cost.py`
    - HERE API provides toll costs but I found it to be inacurate, and possibly outdated. The toll rates are taken from the [official 407 website](https://www.407etr.com/en/rate-chart-light). Currently, only light vehicles are supported for the toll calculation (cars, SUVs, and small trucks).

5. Use the Constrained Djiktra's Algorithm to calculate the fastest route under the budget - `backend/routing_engine/src/get_best_paths.py`
