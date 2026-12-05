(() => {
  const $ = (id) => document.getElementById(id);
  const canvas = $("graphCanvas");
  const ctx = canvas.getContext("2d");
  const state = {
    graph: { directed: false, nodes: [], edges: [] },
    positions: {},
    tool: "select",
    source: "",
    target: "",
    path: [],
    result: null,
    dragNode: null,
    dragOffset: { x: 0, y: 0 },
    edgeStart: null,
    pointer: null,
    movingNode: false,
    pendingNodePoint: null,
    pendingEdge: null
  };

  const helpText = {
    select: "Click a node to inspect it. Drag nodes to reposition them.",
    "add-node": "Click an empty location to create a new vertex.",
    "add-edge": "Drag from a source node to a target node; enter its weight.",
    "delete-node": "Click a node to delete it and all connected edges.",
    "delete-edge": "Click close to an edge to delete it."
  };

  function toast(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove("show"), 2300);
  }

  function nodeAt(x, y) {
    const nodes = Object.entries(state.positions).reverse();
    for (const [name, p] of nodes) {
      if (Math.hypot(x - p.x, y - p.y) < 22) return name;
    }
    return null;
  }

  function edgeAt(x, y) {
    let best = null, bestD = 12;
    for (const e of state.graph.edges) {
      const a = state.positions[e.from], b = state.positions[e.to];
      if (!a || !b) continue;
      const dx = b.x-a.x, dy = b.y-a.y;
      const len2 = dx*dx+dy*dy || 1;
      const t = Math.max(0, Math.min(1, ((x-a.x)*dx+(y-a.y)*dy)/len2));
      const d = Math.hypot(x-(a.x+t*dx), y-(a.y+t*dy));
      if (d < bestD) { bestD = d; best = e; }
    }
    return best;
  }

  function canvasPoint(event) {
    const r = canvas.getBoundingClientRect();
    return { x: event.clientX-r.left, y: event.clientY-r.top };
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width*dpr));
    canvas.height = Math.max(1, Math.round(rect.height*dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function layoutMissingNodes() {
    const names = state.graph.nodes;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    names.forEach((name, i) => {
      if (!state.positions[name]) {
        const angle = -Math.PI/2 + 2*Math.PI*i/Math.max(1,names.length);
        state.positions[name] = { x: w/2 + Math.min(250,w*.34)*Math.cos(angle),
                                  y: h/2 + Math.min(155,h*.34)*Math.sin(angle) };
      }
    });
    Object.keys(state.positions).forEach(n => {
      if (!names.includes(n)) delete state.positions[n];
    });
  }

  function drawArrow(a,b,color) {
    const angle = Math.atan2(b.y-a.y,b.x-a.x);
    const x = b.x-23*Math.cos(angle), y = b.y-23*Math.sin(angle);
    ctx.beginPath(); ctx.moveTo(x,y);
    ctx.lineTo(x-9*Math.cos(angle-.45),y-9*Math.sin(angle-.45));
    ctx.lineTo(x-9*Math.cos(angle+.45),y-9*Math.sin(angle+.45));
    ctx.closePath(); ctx.fillStyle=color; ctx.fill();
  }

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = "#fbfcff"; ctx.fillRect(0,0,w,h);
    // Subtle dotted canvas grid.
    ctx.fillStyle = "#e9edf5";
    for(let x=18;x<w;x+=24) for(let y=18;y<h;y+=24) {
      ctx.beginPath(); ctx.arc(x,y,0.8,0,Math.PI*2); ctx.fill();
    }
    layoutMissingNodes();

    state.graph.edges.forEach(e => {
      const a=state.positions[e.from], b=state.positions[e.to];
      if(!a||!b) return;
      const selected = state.path.slice(1).some((n,i)=>state.path[i]===e.from&&n===e.to) ||
        (!state.graph.directed && state.path.slice(1).some((n,i)=>state.path[i]===e.to&&n===e.from));
      const color=selected?"#16a477":"#aeb9ca";
      ctx.strokeStyle=color; ctx.lineWidth=selected?4:2;
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
      if(state.graph.directed) drawArrow(a,b,color);
      const mx=(a.x+b.x)/2, my=(a.y+b.y)/2;
      ctx.fillStyle="#ffffff"; ctx.strokeStyle="#e2e8f0"; ctx.lineWidth=1;
      ctx.beginPath(); ctx.roundRect(mx-16,my-11,32,22,7); ctx.fill(); ctx.stroke();
      ctx.fillStyle="#52617a"; ctx.font="600 10px 'DM Sans', sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(Number(e.weight).toString(),mx,my);
    });

    if(state.edgeStart && state.pointer) {
      const a=state.positions[state.edgeStart];
      if(a) { ctx.strokeStyle="#e5a23b"; ctx.lineWidth=2; ctx.setLineDash([5,4]);
        ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(state.pointer.x,state.pointer.y); ctx.stroke(); ctx.setLineDash([]); }
    }

    state.graph.nodes.forEach(name => {
      const p=state.positions[name]; if(!p) return;
      const isPath=state.path.includes(name);
      const isEndpoint=state.result && (name===state.source||name===state.target);
      ctx.shadowColor="rgba(42,61,100,.13)"; ctx.shadowBlur=10; ctx.shadowOffsetY=3;
      ctx.beginPath(); ctx.arc(p.x,p.y,20,0,Math.PI*2);
      ctx.fillStyle=isEndpoint?"#159b70":(isPath?"#e6f7f0":"#ffffff"); ctx.fill();
      ctx.shadowColor="transparent"; ctx.shadowBlur=0; ctx.shadowOffsetY=0;
      ctx.lineWidth=2; ctx.strokeStyle=isEndpoint?"#159b70":(isPath?"#9bdcc3":"#6f88e5"); ctx.stroke();
      ctx.fillStyle=isEndpoint?"#ffffff":(isPath?"#167b5d":"#4d67c8");
      ctx.font="700 11px 'DM Sans', sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillText(name,p.x,p.y);
    });

    $("emptyHint").classList.toggle("hidden",state.graph.nodes.length>0);
    $("graphCounts").textContent=`${state.graph.nodes.length} vertices · ${state.graph.edges.length} edges`;
  }

  function clearResults() {
    state.path=[]; state.result=null;
    $("pathDisplay").className="path-display empty-result";
    $("pathDisplay").textContent="Run Dijkstra to see the route.";
    $("costDisplay").textContent="—";
    $("distanceBody").innerHTML='<tr><td colspan="2" class="table-empty">No results yet</td></tr>';
    draw();
  }

  function updateMenus() {
    const names=state.graph.nodes;
    for(const id of ["sourceSelect","targetSelect"]) {
      const select=$(id), old=select.value;
      select.innerHTML="";
      names.forEach(n=>{const o=document.createElement("option");o.value=n;o.textContent=n;select.appendChild(o);});
      if(names.includes(old)) select.value=old;
    }
    if(!names.includes(state.source)) state.source=names[0]||"";
    if(!names.includes(state.target)) state.target=names[names.length-1]||"";
    $("sourceSelect").value=state.source;
    $("targetSelect").value=state.target;
    renderMatrix();
  }

  function renderMatrix() {
    const box=$("matrixContainer"), nodes=state.graph.nodes;
    if(!nodes.length){box.innerHTML='<div class="matrix-empty">Load or create a graph to display its weighted matrix.</div>';return;}
    const table=document.createElement("table"); table.className="matrix-table";
    const head=document.createElement("tr");
    const blank=document.createElement("th"); blank.textContent="From \\ To"; head.appendChild(blank);
    nodes.forEach(n=>{const th=document.createElement("th");th.textContent=n;head.appendChild(th);});
    const thead=document.createElement("thead");thead.appendChild(head);table.appendChild(thead);
    const tbody=document.createElement("tbody");
    nodes.forEach(u=>{
      const tr=document.createElement("tr");const th=document.createElement("th");th.textContent=u;tr.appendChild(th);
      nodes.forEach(v=>{
        const td=document.createElement("td");
        if(u===v){td.textContent="0";td.className="diagonal";}
        else {const e=state.graph.edges.find(e=>e.from===u&&e.to===v) ||
            (!state.graph.directed?state.graph.edges.find(e=>e.from===v&&e.to===u):null);
          if(e){td.textContent=Number(e.weight).toString();td.className="connected";}
          else {td.textContent="∞";td.className="infinity";}
        }
        tr.appendChild(td);
      });tbody.appendChild(tr);
    });
    table.appendChild(tbody);box.replaceChildren(table);
  }

  function refreshGraph() {
    updateMenus(); clearResults(); renderMatrix(); draw();
  }

  function setTool(tool) {
    state.tool=tool;
    document.querySelectorAll(".tool-btn").forEach(b=>b.classList.toggle("active",b.dataset.tool===tool));
    $("toolHelp").textContent=helpText[tool];
    $("canvasStatus").textContent=helpText[tool];
    canvas.style.cursor=tool==="select"?"grab":(tool==="add-edge"?"crosshair":"copy");
  }

  function addNodeAt(point) {
    const proposed=`${String.fromCharCode(65 + state.graph.nodes.length % 26)}${state.graph.nodes.length>=26?Math.floor(state.graph.nodes.length/26):""}`;
    $("nodeNameInput").value=state.graph.nodes.includes(proposed)?"":proposed;
    $("nodeDialog").showModal();
    $("nodeNameInput").focus();
    state.pendingNodePoint=point;
  }

  $("nodeForm").addEventListener("submit", e=>{
    if(e.submitter && e.submitter.id==="confirmNodeBtn") {
      e.preventDefault();
      const name=$("nodeNameInput").value.trim();
      if(!name){toast("Enter a node name.");return;}
      if(state.graph.nodes.includes(name)){toast("That node already exists.");return;}
      state.graph.nodes.push(name);
      state.positions[name]=state.pendingNodePoint;
      $("nodeDialog").close();
      refreshGraph(); toast(`Node ${name} added.`);
    }
  });

  function addEdgeDialog(u,v) {
    state.pendingEdge={from:u,to:v};
    $("edgePrompt").textContent=`Set the weight for ${u} ${state.graph.directed?"→":"—"} ${v}.`;
    $("edgeWeightInput").value="1";
    $("edgeDialog").showModal();
    $("edgeWeightInput").focus();
  }

  $("edgeForm").addEventListener("submit",e=>{
    if(e.submitter && e.submitter.id==="confirmEdgeBtn") {
      e.preventDefault();
      const weight=Number($("edgeWeightInput").value);
      if(!Number.isFinite(weight)||weight<0){toast("Enter a finite, non-negative weight.");return;}
      const {from,to}=state.pendingEdge;
      const old=state.graph.edges.find(x=>x.from===from&&x.to===to);
      if(old) old.weight=weight;
      else state.graph.edges.push({from,to,weight});
      if(!state.graph.directed) {
        const reverse=state.graph.edges.find(x=>x.from===to&&x.to===from);
        if(reverse) state.graph.edges=state.graph.edges.filter(x=>x!==reverse);
      }
      $("edgeDialog").close(); refreshGraph(); toast(`Edge ${from} to ${to} saved.`);
    }
  });

  canvas.addEventListener("pointerdown",e=>{
    const p=canvasPoint(e), node=nodeAt(p.x,p.y);
    if(state.tool==="add-node") { if(!node)addNodeAt(p); return; }
    if(state.tool==="add-edge") {
      if(node){state.edgeStart=node;state.pointer=p;canvas.setPointerCapture(e.pointerId);draw();}
      return;
    }
    if(state.tool==="delete-node") {
      if(node && confirm(`Delete node ${node} and all connected edges?`)) {
        state.graph.nodes=state.graph.nodes.filter(n=>n!==node);
        state.graph.edges=state.graph.edges.filter(edge=>edge.from!==node&&edge.to!==node);
        delete state.positions[node]; refreshGraph(); toast(`Node ${node} deleted.`);
      } return;
    }
    if(state.tool==="delete-edge") {
      const edge=edgeAt(p.x,p.y);
      if(edge && confirm(`Delete edge ${edge.from} ${state.graph.directed?"→":"—"} ${edge.to}?`)) {
        state.graph.edges=state.graph.edges.filter(x=>x!==edge); refreshGraph(); toast("Edge deleted.");
      } return;
    }
    if(node) {
      state.dragNode=node;
      state.dragOffset={x:p.x-state.positions[node].x,y:p.y-state.positions[node].y};
      state.movingNode=false; canvas.setPointerCapture(e.pointerId);
      $("canvasStatus").textContent=`Selected vertex: ${node}`;
    }
  });

  canvas.addEventListener("pointermove",e=>{
    const p=canvasPoint(e); state.pointer=p;
    if(state.tool==="add-edge"&&state.edgeStart){draw();return;}
    if(state.dragNode) {
      state.positions[state.dragNode]={x:p.x-state.dragOffset.x,y:p.y-state.dragOffset.y};
      state.movingNode=true;draw();
    }
  });

  canvas.addEventListener("pointerup",e=>{
    const p=canvasPoint(e);
    if(state.tool==="add-edge"&&state.edgeStart) {
      const source=state.edgeStart,target=nodeAt(p.x,p.y);
      state.edgeStart=null;state.pointer=null;draw();
      if(target&&target!==source)addEdgeDialog(source,target);
      else toast("Release on a different node to create an edge.");
      return;
    }
    if(state.dragNode){state.dragNode=null;draw();}
  });

  async function loadSample(name) {
    try {
      const response=await fetch(`/api/sample/${encodeURIComponent(name)}`);
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Could not load sample.");
      state.graph=data;state.positions={};state.source="";state.target="";
      $("directedToggle").checked=data.directed;
      clearResults();updateMenus();draw();
      $("canvasStatus").textContent=`Loaded ${name}`;
      toast(`${name} loaded.`);
    } catch(err){toast(err.message);}
  }

  async function solve() {
    state.source=$("sourceSelect").value;state.target=$("targetSelect").value;
    if(!state.source||!state.target){toast("Add vertices and choose source and target.");return;}
    try {
      const response=await fetch("/api/solve",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({graph:state.graph,source:state.source,target:state.target,algorithm:$("algorithmSelect").value})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Algorithm failed.");
      state.result=data;state.path=data.path||[];
      const pathBox=$("pathDisplay");pathBox.innerHTML="";
      if(!data.path){pathBox.className="path-display empty-result";pathBox.textContent=`No route exists from ${state.source} to ${state.target}.`;$("costDisplay").textContent="Unreachable";}
      else {
        pathBox.className="path-display";
        data.path.forEach((n,i)=>{
          if(i){const arrow=document.createElement("span");arrow.className="path-arrow";arrow.textContent="→";pathBox.appendChild(arrow);}
          const chip=document.createElement("span");chip.className="path-node";chip.textContent=n;pathBox.appendChild(chip);
        });
        $("costDisplay").textContent=Number(data.cost).toString();
      }
      const tbody=$("distanceBody");tbody.innerHTML="";
      Object.entries(data.distances).forEach(([node,distance])=>{
        const tr=document.createElement("tr");
        const a=document.createElement("td");a.textContent=node;
        const b=document.createElement("td");b.textContent=distance===null?"∞":Number(distance).toString();
        tr.append(a,b);tbody.appendChild(tr);
      });
      $("canvasStatus").textContent=`${data.algorithm} completed`;
      draw();toast("Shortest-path calculation complete.");
    } catch(err){toast(err.message);}
  }

  $("loadSampleBtn").addEventListener("click",()=>loadSample($("sampleSelect").value));
  $("sampleSelect").addEventListener("change",()=>loadSample($("sampleSelect").value));
  $("solveBtn").addEventListener("click",solve);
  $("clearBtn").addEventListener("click",()=>{
    if(!confirm("Clear all nodes and edges?"))return;
    state.graph={directed:$("directedToggle").checked,nodes:[],edges:[]};
    state.positions={};state.source="";state.target="";refreshGraph();toast("Graph cleared.");
  });
  $("directedToggle").addEventListener("change",()=>{
    if(state.graph.edges.length && !confirm("Changing graph direction resets the current graph. Continue?")) {
      $("directedToggle").checked=state.graph.directed;return;
    }
    state.graph={directed:$("directedToggle").checked,nodes:[],edges:[]};
    state.positions={};refreshGraph();toast("New graph mode ready.");
  });
  document.querySelectorAll(".tool-btn").forEach(btn=>btn.addEventListener("click",()=>setTool(btn.dataset.tool)));
  $("sourceSelect").addEventListener("change",e=>state.source=e.target.value);
  $("targetSelect").addEventListener("change",e=>state.target=e.target.value);

  async function init() {
    const response=await fetch("/api/samples");
    const names=await response.json();
    $("sampleSelect").innerHTML=names.map(n=>`<option value="${n.replaceAll('"',"&quot;")}">${n}</option>`).join("");
    await loadSample(names[0]);
    resizeCanvas();
  }
  window.addEventListener("resize",resizeCanvas);
  setTool("select");
  init();
})();
