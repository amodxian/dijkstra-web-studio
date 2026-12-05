import math


class WeightedGraph:
    def __init__(self, directed=False):
        self.directed = bool(directed)
        self.adj = {}

    @property
    def vertices(self):
        return list(self.adj.keys())

    def add_vertex(self, name):
        name = str(name).strip()
        if not name:
            raise ValueError("Node name cannot be empty.")
        if name in self.adj:
            raise ValueError(f"Node '{name}' already exists.")
        self.adj[name] = {}

    def add_edge(self, u, v, weight):
        if u not in self.adj or v not in self.adj:
            raise ValueError("Both endpoint nodes must exist.")
        if u == v:
            raise ValueError("Self-loops are not supported.")
        weight = float(weight)
        if not math.isfinite(weight) or weight < 0:
            raise ValueError("Dijkstra requires finite, non-negative weights.")
        self.adj[u][v] = weight
        if not self.directed:
            self.adj[v][u] = weight

    def remove_vertex(self, name):
        if name not in self.adj:
            return
        del self.adj[name]
        for neighbors in self.adj.values():
            neighbors.pop(name, None)

    def remove_edge(self, u, v):
        self.adj.get(u, {}).pop(v, None)
        if not self.directed:
            self.adj.get(v, {}).pop(u, None)

    def edges(self):
        seen = set()
        for u, neighbors in self.adj.items():
            for v, weight in neighbors.items():
                if self.directed:
                    yield {"from": u, "to": v, "weight": weight}
                else:
                    key = frozenset((u, v))
                    if key not in seen:
                        seen.add(key)
                        yield {"from": u, "to": v, "weight": weight}

    def to_dict(self):
        return {
            "directed": self.directed,
            "nodes": self.vertices,
            "edges": list(self.edges())
        }

    @classmethod
    def from_dict(cls, data):
        graph = cls(data.get("directed", False))
        for node in data.get("nodes", []):
            graph.add_vertex(node)
        for edge in data.get("edges", []):
            graph.add_edge(edge["from"], edge["to"], edge["weight"])
        return graph
