from flask import Flask, jsonify, render_template, request
import math

from dijkstra.graph import WeightedGraph
from dijkstra.algorithms import dijkstra_heap, dijkstra_linear, reconstruct_path
from dijkstra.samples import SAMPLES, sample_data

app = Flask(__name__)


@app.get("/")
def index():
    return render_template("index.html", sample_names=list(SAMPLES))


@app.get("/api/samples")
def samples():
    return jsonify(list(SAMPLES))


@app.get("/api/sample/<path:name>")
def get_sample(name):
    if name not in SAMPLES:
        return jsonify({"error": "Sample not found"}), 404
    return jsonify(sample_data(name))


@app.post("/api/solve")
def solve():
    data = request.get_json(force=True)
    try:
        graph = WeightedGraph.from_dict(data["graph"])
        source, target = data["source"], data["target"]
        method = data.get("algorithm", "heap")
        algorithm = dijkstra_linear if method == "linear" else dijkstra_heap
        distances, previous = algorithm(graph, source)
        distance = distances.get(target, math.inf)
        path = reconstruct_path(previous, source, target, distance)
        return jsonify({
            "path": path,
            "cost": None if math.isinf(distance) else distance,
            "distances": {k: (None if math.isinf(v) else v) for k, v in distances.items()},
            "algorithm": "Dijkstra · Linear scan" if method == "linear" else "Dijkstra · Binary heap"
        })
    except (KeyError, ValueError, TypeError) as exc:
        return jsonify({"error": str(exc)}), 400


@app.post("/api/validate")
def validate_graph():
    data = request.get_json(force=True)
    try:
        WeightedGraph.from_dict(data["graph"])
        return jsonify({"ok": True})
    except (KeyError, ValueError, TypeError) as exc:
        return jsonify({"error": str(exc)}), 400


if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
