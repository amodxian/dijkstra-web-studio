<<<<<<< HEAD
# Dijkstra Web Studio

A light-themed browser interface for learning and experimenting with Dijkstra's shortest-path algorithm. Python provides the graph and algorithm API; HTML, CSS and JavaScript provide the interactive web UI.

This project is illustration of Dijkstra's Algorithm for Educational Purpose .

Project is developed by AI Tools.

Date : 2026 Dec 5 

Prepared By : Amod Ulak

## Features

- Bright, clean interface with a white canvas and soft neutral background.
- 10 built-in sample graphs.
- Add nodes by selecting **Add node** and clicking the canvas.
- Add weighted edges by dragging from one node to another.
- Delete nodes by selecting **Delete node** and clicking a node.
- Delete edges by selecting **Delete edge** and clicking near an edge.
- Select source and target vertices.
- Compare Dijkstra's binary-heap and linear-scan implementations.
- Show shortest path, total cost, all source distances, and weighted adjacency matrix.
- Directed and undirected graphs.
- Negative and non-finite weights are rejected.

## Requirements

- Python 3.9+
- Flask

## Install and run

```bash
python -m pip install -r requirements.txt
python app.py
```

Then open the local address printed in the terminal (normally `http://127.0.0.1:5000`).

## Mouse controls

1. Choose a canvas tool from the toolbar.
2. **Select**: click a node to inspect it.
3. **Add node**: click empty canvas space and enter a node label.
4. **Add edge**: drag from a source node to a target node; enter its weight.
5. **Delete node**: click a node. Its incident edges are also removed.
6. **Delete edge**: click close to an edge.

## Algorithms

- Binary heap: `O((V + E) log V)` typical bound using an adjacency list and lazy heap updates.
- Linear scan: `O(V² + E)` using an adjacency list.

Dijkstra requires non-negative edge weights. The application enforces this condition.

## Project structure

```text
dijkstra_web_studio/
├── app.py
├── requirements.txt
├── README.md
├── dijkstra/
│   ├── __init__.py
│   ├── graph.py
│   ├── algorithms.py
│   └── samples.py
├── templates/
│   └── index.html
└── static/
    ├── styles.css
    └── app.js
```
=======
# dijkstra-web-studio
Interactive Dijkstra shortest path visualization using Python and Web technologies
>>>>>>> 9c30cb765341b587d8003909686583042c3cf3b0
