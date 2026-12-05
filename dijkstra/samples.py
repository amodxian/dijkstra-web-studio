SAMPLES = {
    "01 · Basic 5-node": (False, [("A","B",4),("A","C",7),("A","E",2),("B","C",5),("B","D",2),("C","D",1),("D","E",3)]),
    "02 · Classic 6-node": (False, [("A","B",7),("A","C",9),("A","F",14),("B","C",10),("B","D",15),("C","D",11),("C","F",2),("D","E",6),("E","F",9)]),
    "03 · Small triangle": (False, [("A","B",2),("B","C",3),("A","C",8)]),
    "04 · Directed network": (True, [("S","A",4),("S","B",2),("B","A",1),("A","C",3),("B","C",7),("C","T",2),("A","T",10)]),
    "05 · 8-node network": (False, [("A","B",3),("A","C",6),("B","C",2),("B","D",5),("C","D",1),("C","E",4),("D","E",2),("D","F",6),("E","G",3),("F","G",1),("F","H",4),("G","H",2)]),
    "06 · Zero-weight edge": (False, [("A","B",0),("B","C",2),("A","C",5),("C","D",1)]),
    "07 · Disconnected graph": (False, [("A","B",4),("B","C",2),("D","E",3),("E","F",1)]),
    "08 · Directed one-way": (True, [("A","B",5),("A","C",2),("C","B",1),("B","D",4),("C","D",8),("D","E",2),("E","F",3)]),
    "09 · Dense 6-node": (False, [("A","B",4),("A","C",8),("A","D",6),("A","E",10),("B","C",2),("B","D",5),("B","F",12),("C","D",1),("C","E",3),("C","F",9),("D","E",2),("D","F",4),("E","F",3)]),
    "10 · 10-node map": (False, [("A","B",4),("A","C",2),("B","D",5),("C","D",1),("C","E",7),("D","F",3),("E","F",2),("E","G",4),("F","H",6),("G","H",1),("H","I",3),("I","J",2),("G","J",9),("B","E",8)]),
}


def sample_data(name):
    directed, edges = SAMPLES[name]
    nodes = []
    for u, v, _ in edges:
        if u not in nodes: nodes.append(u)
        if v not in nodes: nodes.append(v)
    return {"directed": directed, "nodes": nodes,
            "edges": [{"from": u, "to": v, "weight": w} for u, v, w in edges]}
