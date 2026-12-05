import heapq
import math


def _init(graph, source):
    if source not in graph.adj:
        raise ValueError("Unknown source node.")
    distances = {v: math.inf for v in graph.vertices}
    previous = {v: None for v in graph.vertices}
    distances[source] = 0.0
    return distances, previous


def dijkstra_heap(graph, source):
    distances, previous = _init(graph, source)
    queue = [(0.0, 0, source)]
    serial = 1
    while queue:
        current, _, u = heapq.heappop(queue)
        if current > distances[u]:
            continue
        for v, weight in graph.adj[u].items():
            candidate = current + weight
            if candidate < distances[v]:
                distances[v] = candidate
                previous[v] = u
                heapq.heappush(queue, (candidate, serial, v))
                serial += 1
    return distances, previous


def dijkstra_linear(graph, source):
    distances, previous = _init(graph, source)
    visited = set()
    while True:
        u = min((v for v in graph.vertices if v not in visited),
                key=lambda v: distances[v], default=None)
        if u is None or math.isinf(distances[u]):
            break
        visited.add(u)
        for v, weight in graph.adj[u].items():
            if v not in visited and distances[u] + weight < distances[v]:
                distances[v] = distances[u] + weight
                previous[v] = u
    return distances, previous


def reconstruct_path(previous, source, target, distance):
    if math.isinf(distance):
        return None
    path, current = [], target
    while current is not None:
        path.append(current)
        if current == source:
            return list(reversed(path))
        current = previous[current]
    return None
