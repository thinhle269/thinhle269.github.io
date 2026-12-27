/* ==========================================================================
   Interactive 3D Engine for Dr. Vinh Thinh Le's Academic Website
   1) Hero 3D Federated Trust & Fog Network (drag-to-orbit + live trust pulses)
   2) Interactive 3D Research & Publications Constellation (42 papers in 3D!)
   3) Hardware-accelerated 3D Perspective Tilt + Specular Glare on Cards
   Zero external dependencies — 60fps Canvas 3D with perspective projection.
   ========================================================================== */

(function () {
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function isDark() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function rot3D(x, y, z, rx, ry) {
    // Rotate around Y then X
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    return { x: x1, y: y2, z: z2 };
  }

  /* ========================================================================
     1. HERO 3D FEDERATED TRUST & FOG COMPUTING NETWORK
     ======================================================================== */
  class HeroNetwork3D {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.mode = "federated"; // federated | fog | lattice
      this.paused = false;
      this.rotX = 0.25;
      this.rotY = 0;
      this.targetVelX = 0;
      this.targetVelY = 0.0032;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.mouseX = 0;
      this.mouseY = 0;
      this.nodes = [];
      this.edges = [];
      this.pulses = [];
      this.raf = null;

      this.resize();
      this.buildTopology(this.mode);
      this.bindEvents();
      this.loop();
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = Math.max(rect.width, 320);
      this.h = Math.max(rect.height, 420);
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      this.canvas.style.width = this.w + "px";
      this.canvas.style.height = this.h + "px";
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    buildTopology(mode) {
      this.mode = mode;
      this.nodes = [];
      this.edges = [];
      this.pulses = [];

      const R = Math.min(this.w, this.h) * 0.42;

      if (mode === "federated") {
        // Central Zero-Trust Aggregator Hub + 2 orbital shells (Fog + Edge/IoT)
        this.nodes.push({ x: 0, y: 0, z: 0, r: 7.5, tier: "hub" });
        const innerCount = 12;
        for (let i = 0; i < innerCount; i++) {
          const phi = Math.acos(1 - (2 * (i + 0.5)) / innerCount);
          const theta = Math.PI * (1 + Math.sqrt(5)) * i;
          const rad = R * 0.52;
          this.nodes.push({
            x: rad * Math.sin(phi) * Math.cos(theta),
            y: rad * Math.cos(phi),
            z: rad * Math.sin(phi) * Math.sin(theta),
            r: 4.5,
            tier: "fog"
          });
        }
        const outerCount = 34;
        for (let i = 0; i < outerCount; i++) {
          const phi = Math.acos(1 - (2 * (i + 0.5)) / outerCount);
          const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 7);
          const rad = R * (0.9 + (i % 3) * 0.08);
          this.nodes.push({
            x: rad * Math.sin(phi) * Math.cos(theta),
            y: rad * Math.cos(phi),
            z: rad * Math.sin(phi) * Math.sin(theta),
            r: 2.8,
            tier: "edge"
          });
        }

        // Hub -> Fog links
        for (let i = 1; i <= innerCount; i++) {
          this.edges.push([0, i, "trust"]);
        }
        // Fog -> nearest Edge links + Fog ring links
        for (let i = 1; i <= innerCount; i++) {
          for (let j = i + 1; j <= innerCount; j++) {
            const d = this.dist(this.nodes[i], this.nodes[j]);
            if (d < R * 0.68) this.edges.push([i, j, "mesh"]);
          }
        }
        for (let e = innerCount + 1; e < this.nodes.length; e++) {
          let best = 1, bestD = Infinity;
          for (let f = 1; f <= innerCount; f++) {
            const d = this.dist(this.nodes[e], this.nodes[f]);
            if (d < bestD) { bestD = d; best = f; }
          }
          this.edges.push([best, e, "edge"]);
        }
      } else if (mode === "fog") {
        // Layered 3D Smart City Fog Torus
        const rings = 10, segs = 6;
        for (let i = 0; i < rings; i++) {
          const u = (i / rings) * Math.PI * 2;
          for (let j = 0; j < segs; j++) {
            const v = (j / segs) * Math.PI * 2;
            const maj = R * 0.72, min = R * 0.28;
            this.nodes.push({
              x: (maj + min * Math.cos(v)) * Math.cos(u),
              y: min * Math.sin(v),
              z: (maj + min * Math.cos(v)) * Math.sin(u),
              r: j % 2 === 0 ? 4.2 : 2.8,
              tier: j === 0 ? "hub" : j % 2 === 0 ? "fog" : "edge"
            });
          }
        }
        for (let i = 0; i < rings; i++) {
          for (let j = 0; j < segs; j++) {
            const a = i * segs + j;
            const b = i * segs + ((j + 1) % segs);
            const c = ((i + 1) % rings) * segs + j;
            this.edges.push([a, b, "mesh"]);
            this.edges.push([a, c, "trust"]);
          }
        }
      } else {
        // 3D Protocol Verification Lattice Cube
        const grid = 3;
        const step = R * 0.56;
        const idxMap = new Map();
        for (let x = -1; x <= 1; x++) {
          for (let y = -1; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {
              const id = this.nodes.length;
              idxMap.set(`${x},${y},${z}`, id);
              const isCenter = x === 0 && y === 0 && z === 0;
              const isFace = Math.abs(x) + Math.abs(y) + Math.abs(z) === 1;
              this.nodes.push({
                x: x * step, y: y * step, z: z * step,
                r: isCenter ? 7 : isFace ? 4.5 : 3.2,
                tier: isCenter ? "hub" : isFace ? "fog" : "edge"
              });
            }
          }
        }
        for (let x = -1; x <= 1; x++) {
          for (let y = -1; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {
              const a = idxMap.get(`${x},${y},${z}`);
              [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(([dx, dy, dz]) => {
                const b = idxMap.get(`${x + dx},${y + dy},${z + dz}`);
                if (b !== undefined) this.edges.push([a, b, a === 13 || b === 13 ? "trust" : "mesh"]);
              });
            }
          }
        }
      }

      // Seed glowing trust pulses traveling along edges
      for (let i = 0; i < Math.min(26, this.edges.length); i++) {
        this.pulses.push({
          edgeIdx: Math.floor(Math.random() * this.edges.length),
          t: Math.random(),
          speed: 0.006 + Math.random() * 0.011,
          dir: Math.random() > 0.5 ? 1 : -1
        });
      }
    }

    dist(a, b) {
      return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    }

    bindEvents() {
      window.addEventListener("resize", () => this.resize());

      const hero = this.canvas.closest(".hero");
      if (!hero) return;

      hero.addEventListener("pointermove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        this.mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        if (this.dragging) {
          const dx = e.clientX - this.lastX;
          const dy = e.clientY - this.lastY;
          this.rotY += dx * 0.007;
          this.rotX += dy * 0.007;
          this.lastX = e.clientX;
          this.lastY = e.clientY;
        }
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.canvas.style.cursor = "grabbing";
      });
      window.addEventListener("pointerup", () => {
        this.dragging = false;
        this.canvas.style.cursor = "grab";
      });
    }

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      const dark = isDark();
      const cx = this.w * 0.66;
      const cy = this.h * 0.5;
      const fov = 720;

      if (!this.paused && !this.dragging && !prefersReducedMotion()) {
        this.rotY += this.targetVelY + this.mouseX * 0.0018;
        this.rotX += (0.22 + this.mouseY * 0.18 - this.rotX) * 0.02;
      }

      const projected = this.nodes.map((n) => {
        const r = rot3D(n.x, n.y, n.z, this.rotX, this.rotY);
        const scale = fov / (fov + r.z + 240);
        return {
          ...n,
          rx: r.x, ry: r.y, rz: r.z,
          px: cx + r.x * scale,
          py: cy + r.y * scale,
          scale
        };
      });

      // Draw edges
      for (const [ai, bi, kind] of this.edges) {
        const a = projected[ai], b = projected[bi];
        const depthAlpha = Math.max(0.05, Math.min(0.45, ((a.scale + b.scale) * 0.5 - 0.45) * 0.72));
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        if (kind === "trust") {
          ctx.strokeStyle = dark
            ? `rgba(45, 212, 191, ${depthAlpha * 1.15})`
            : `rgba(13, 122, 111, ${depthAlpha * 0.95})`;
          ctx.lineWidth = 1.25;
        } else {
          ctx.strokeStyle = dark
            ? `rgba(96, 165, 250, ${depthAlpha * 0.85})`
            : `rgba(27, 86, 152, ${depthAlpha * 0.65})`;
          ctx.lineWidth = 0.85;
        }
        ctx.stroke();
      }

      // Draw animated trust packets along edges
      for (const p of this.pulses) {
        if (!this.paused && !prefersReducedMotion()) {
          p.t += p.speed * p.dir;
          if (p.t > 1 || p.t < 0) {
            p.edgeIdx = Math.floor(Math.random() * this.edges.length);
            p.t = p.dir > 0 ? 0 : 1;
          }
        }
        const edge = this.edges[p.edgeIdx];
        if (!edge) continue;
        const a = projected[edge[0]], b = projected[edge[1]];
        const x = a.px + (b.px - a.px) * p.t;
        const y = a.py + (b.py - a.py) * p.t;
        const sc = a.scale + (b.scale - a.scale) * p.t;

        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.5, 2.7 * sc), 0, Math.PI * 2);
        ctx.fillStyle = dark ? "rgba(45, 212, 191, 0.92)" : "rgba(13, 122, 111, 0.85)";
        ctx.fill();
      }

      // Depth-sort nodes back to front
      const sorted = [...projected].sort((a, b) => b.rz - a.rz);
      for (const n of sorted) {
        const radius = Math.max(1.8, n.r * n.scale);
        const alpha = Math.max(0.22, Math.min(0.95, n.scale * 0.95));

        if (n.tier === "hub" || n.tier === "fog") {
          const glow = ctx.createRadialGradient(n.px, n.py, 0, n.px, n.py, radius * 3.6);
          if (n.tier === "hub") {
            glow.addColorStop(0, dark ? "rgba(45, 212, 191, 0.6)" : "rgba(13, 122, 111, 0.45)");
          } else {
            glow.addColorStop(0, dark ? "rgba(96, 165, 250, 0.45)" : "rgba(27, 86, 152, 0.35)");
          }
          glow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.beginPath();
          ctx.arc(n.px, n.py, radius * 3.6, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.px, n.py, radius, 0, Math.PI * 2);
        if (n.tier === "hub") {
          ctx.fillStyle = dark ? `rgba(45, 212, 191, ${alpha})` : `rgba(13, 122, 111, ${alpha})`;
        } else if (n.tier === "fog") {
          ctx.fillStyle = dark ? `rgba(96, 165, 250, ${alpha})` : `rgba(27, 86, 152, ${alpha})`;
        } else {
          ctx.fillStyle = dark ? `rgba(148, 163, 184, ${alpha * 0.85})` : `rgba(71, 85, 105, ${alpha * 0.65})`;
        }
        ctx.fill();
      }
    }

    loop() {
      this.draw();
      this.raf = requestAnimationFrame(() => this.loop());
    }
  }

  /* ========================================================================
     2. INTERACTIVE 3D RESEARCH & PUBLICATIONS CONSTELLATION (ALL 42 WORKS!)
     ======================================================================== */
  class PublicationGalaxy3D {
    constructor(canvas, tooltipEl) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.tooltip = tooltipEl;
      this.nodes = [];
      this.links = [];
      this.rotX = 0.28;
      this.rotY = 0.4;
      this.zoom = 1.0;
      this.dragging = false;
      this.autoRotate = true;
      this.hovered = null;
      this.filterMode = "all"; // all | main | coauthor
      this.lastX = 0;
      this.lastY = 0;
      this.downX = 0;
      this.downY = 0;

      this.clusters = [
        { key: "trust", label: "Trust & Federated Learning", x: -130, y: -55, z: 75, color: "#0d7a6f", darkColor: "#2dd4bf" },
        { key: "security", label: "Cybersecurity & Verification", x: 135, y: -65, z: -55, color: "#1b5698", darkColor: "#60a5fa" },
        { key: "iot", label: "Smart City IoT & Fog", x: -85, y: 95, z: -90, color: "#b45309", darkColor: "#fbbf24" },
        { key: "ai", label: "Lightweight AI & Vision", x: 115, y: 85, z: 95, color: "#7c3aed", darkColor: "#c084fc" }
      ];

      this.resize();
      this.bindEvents();
      this.loop();
    }

    classifyPub(pub) {
      const text = `${pub.title} ${(pub.tags || []).join(" ")} ${pub.venue}`.toLowerCase();
      if (text.includes("image") || text.includes("cnn") || text.includes("mobilenet") || text.includes("pose") || text.includes("tick-shape") || text.includes("perceptron") || text.includes("gait") || text.includes("power system")) {
        return "ai";
      }
      if (text.includes("evacuation") || text.includes("traffic") || text.includes("dtos") || text.includes("tevac") || text.includes("shortest path") || text.includes("middleware") || text.includes("wi-fi") || text.includes("energy")) {
        return "iot";
      }
      if (text.includes("protocol") || text.includes("scyther") || text.includes("tamarin") || text.includes("attestation") || text.includes("ddos") || text.includes("insider") || text.includes("jailbreak") || text.includes("alert-triage") || text.includes("mfa")) {
        return "security";
      }
      return "trust";
    }

    setPublications(pubs) {
      this.nodes = [];
      this.links = [];
      const clusterMap = Object.fromEntries(this.clusters.map((c) => [c.key, c]));

      // Add 4 cluster anchor hubs
      this.clusters.forEach((c) => {
        this.nodes.push({
          isHub: true,
          cluster: c.key,
          label: c.label,
          x: c.x, y: c.y, z: c.z,
          r: 10,
          color: c.color,
          darkColor: c.darkColor
        });
      });

      // Place each publication in 3D orbit around its cluster hub
      const perCluster = {};
      pubs.forEach((pub) => {
        const key = this.classifyPub(pub);
        perCluster[key] = (perCluster[key] || 0) + 1;
        const idx = perCluster[key];
        const hub = clusterMap[key];

        // Golden-angle spherical distribution around cluster center
        const phi = Math.acos(1 - (2 * ((idx % 14) + 0.5)) / 14);
        const theta = idx * 2.399963 + (pub.year - 2011) * 0.45;
        const orbit = 58 + (idx % 4) * 20;

        const nodeIdx = this.nodes.length;
        const citBoost = Math.min(8, Math.sqrt(pub.citations || 0) * 0.7);
        this.nodes.push({
          isHub: false,
          pub,
          cluster: key,
          x: hub.x + orbit * Math.sin(phi) * Math.cos(theta),
          y: hub.y + orbit * Math.cos(phi),
          z: hub.z + orbit * Math.sin(phi) * Math.sin(theta),
          r: (pub.isMainAuthor ? 5.6 : 4.2) + citBoost,
          color: pub.isMainAuthor ? "#0d7a6f" : hub.color,
          darkColor: pub.isMainAuthor ? "#2dd4bf" : hub.darkColor
        });

        const hubIdx = this.clusters.findIndex((c) => c.key === key);
        this.links.push([hubIdx, nodeIdx]);
      });

      // Connect cluster hubs in a tetrahedron backbone
      for (let i = 0; i < 4; i++) {
        for (let j = i + 1; j < 4; j++) {
          this.links.push([i, j, true]);
        }
      }
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = Math.max(rect.width, 300);
      this.h = Math.max(rect.height, 360);
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      this.canvas.style.width = this.w + "px";
      this.canvas.style.height = this.h + "px";
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    bindEvents() {
      window.addEventListener("resize", () => this.resize());

      this.canvas.addEventListener("pointerdown", (e) => {
        this.dragging = true;
        this.lastX = this.downX = e.clientX;
        this.lastY = this.downY = e.clientY;
        this.canvas.style.cursor = "grabbing";
      });

      window.addEventListener("pointermove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        if (this.dragging) {
          this.rotY += (e.clientX - this.lastX) * 0.008;
          this.rotX += (e.clientY - this.lastY) * 0.008;
          this.rotX = Math.max(-1.35, Math.min(1.35, this.rotX));
          this.lastX = e.clientX;
          this.lastY = e.clientY;
          return;
        }

        if (mx < 0 || my < 0 || mx > this.w || my > this.h) {
          this.hovered = null;
          this.hideTooltip();
          return;
        }

        // Hit-test front-most visible node
        let hit = null;
        let bestDist = 18;
        for (const n of this.projected || []) {
          if (n.dimmed) continue;
          const d = Math.hypot(mx - n.px, my - n.py);
          if (d < Math.max(10, n.radius + 5) && d < bestDist) {
            bestDist = d;
            hit = n;
          }
        }
        this.hovered = hit;
        this.canvas.style.cursor = hit ? "pointer" : "grab";
        if (hit && !hit.isHub) {
          this.showTooltip(hit, mx, my);
        } else {
          this.hideTooltip();
        }
      });

      window.addEventListener("pointerup", (e) => {
        if (!this.dragging) return;
        const moved = Math.hypot(e.clientX - this.downX, e.clientY - this.downY);
        this.dragging = false;
        this.canvas.style.cursor = this.hovered ? "pointer" : "grab";
        if (moved < 6 && this.hovered && !this.hovered.isHub) {
          this.focusPublication(this.hovered.pub);
        }
      });

      this.canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.zoom = Math.max(0.65, Math.min(1.65, this.zoom - e.deltaY * 0.0008));
      }, { passive: false });
    }

    focusPublication(pub) {
      const card = document.querySelector(`.pub-card[data-id="${pub.id}"]`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.add("pub-highlight-pulse");
        setTimeout(() => card.classList.remove("pub-highlight-pulse"), 2200);
      } else if (pub.url) {
        window.open(pub.url, "_blank", "noopener");
      }
    }

    showTooltip(node, mx, my) {
      const p = node.pub;
      const role = p.isMainAuthor ? "★ Main Author" : "Co-author";
      this.tooltip.innerHTML = `
        <div class="g3d-tt-meta">
          <span class="${p.isMainAuthor ? "g3d-tt-main" : "g3d-tt-co"}">${role}</span>
          <span>${p.year}</span>
          ${p.citations ? `<span>${p.citations} cited</span>` : ""}
        </div>
        <div class="g3d-tt-title">${p.title}</div>
        <div class="g3d-tt-venue">${p.venue}</div>
        <div class="g3d-tt-hint">Click node to jump to paper ↓</div>
      `;
      this.tooltip.classList.add("visible");
      const left = Math.min(this.w - 300, Math.max(12, mx + 16));
      const top = Math.min(this.h - 140, Math.max(12, my - 20));
      this.tooltip.style.transform = `translate(${left}px, ${top}px)`;
    }

    hideTooltip() {
      this.tooltip.classList.remove("visible");
    }

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      const dark = isDark();
      const cx = this.w * 0.5;
      const cy = this.h * 0.5;
      const fov = 560 * this.zoom;

      if (this.autoRotate && !this.dragging && !this.hovered && !prefersReducedMotion()) {
        this.rotY += 0.0036;
      }

      const projected = this.nodes.map((n, idx) => {
        const r = rot3D(n.x, n.y, n.z, this.rotX, this.rotY);
        const scale = fov / (fov + r.z + 320);
        let dimmed = false;
        if (!n.isHub) {
          if (this.filterMode === "main" && !n.pub.isMainAuthor) dimmed = true;
          if (this.filterMode === "coauthor" && n.pub.isMainAuthor) dimmed = true;
        }
        return {
          ...n,
          idx,
          rx: r.x, ry: r.y, rz: r.z,
          px: cx + r.x * scale,
          py: cy + r.y * scale,
          scale,
          radius: Math.max(2.5, n.r * scale),
          dimmed
        };
      });
      this.projected = projected;

      // Subtle 3D orbital rings
      ctx.save();
      ctx.strokeStyle = dark ? "rgba(148, 163, 184, 0.08)" : "rgba(15, 41, 66, 0.06)";
      ctx.lineWidth = 1;
      [130, 210].forEach((ringR) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, ringR * this.zoom, ringR * 0.38 * this.zoom, 0.12, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();

      // Draw links
      for (const [ai, bi, isBackbone] of this.links) {
        const a = projected[ai], b = projected[bi];
        if (!a || !b) continue;
        const alpha = (a.dimmed || b.dimmed) ? 0.04 : (isBackbone ? 0.22 : 0.28);
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.strokeStyle = dark
          ? `rgba(148, 163, 184, ${alpha})`
          : `rgba(27, 86, 152, ${alpha})`;
        ctx.lineWidth = isBackbone ? 1.2 : 0.8;
        ctx.stroke();
      }

      // Draw nodes back-to-front
      const sorted = [...projected].sort((a, b) => b.rz - a.rz);
      for (const n of sorted) {
        const isHov = this.hovered && this.hovered.idx === n.idx;
        const col = dark ? n.darkColor : n.color;
        const alpha = n.dimmed ? 0.14 : Math.max(0.35, Math.min(1, n.scale * 1.1));

        if (n.isHub || isHov || (!n.dimmed && n.pub && n.pub.isMainAuthor)) {
          const glowR = n.radius * (isHov ? 4.2 : n.isHub ? 3.2 : 2.3);
          const g = ctx.createRadialGradient(n.px, n.py, 0, n.px, n.py, glowR);
          g.addColorStop(0, col + (isHov ? "88" : "44"));
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.beginPath();
          ctx.arc(n.px, n.py, glowR, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(n.px, n.py, isHov ? n.radius * 1.35 : n.radius, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();

        if (!n.isHub && n.pub.isMainAuthor && !n.dimmed) {
          ctx.strokeStyle = dark ? "#ffffff" : "#ffffff";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

        // Hub label
        if (n.isHub) {
          ctx.font = `600 ${Math.max(10, Math.round(12 * n.scale))}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = "center";
          ctx.fillStyle = dark ? "#f1f5f9" : "#0f2942";
          ctx.fillText(n.label, n.px, n.py - n.radius - 8);
        }
        ctx.restore();
      }
    }

    loop() {
      this.draw();
      requestAnimationFrame(() => this.loop());
    }
  }

  /* ========================================================================
     3. 3D PERSPECTIVE TILT & DYNAMIC SPECULAR SHEEN ON CARDS
     ======================================================================== */
  function attach3DTilt(selector, maxTilt = 7) {
    if (prefersReducedMotion()) return;
    document.querySelectorAll(selector).forEach((el) => {
      if (el.dataset.tiltBound) return;
      el.dataset.tiltBound = "1";
      el.classList.add("tilt-3d");

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * maxTilt * 2;
        const ry = (px - 0.5) * maxTilt * 2;
        el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`;
        el.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
      });

      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ========================================================================
     BOOTSTRAP HOOKS (called by app.js after data loads)
     ======================================================================== */
  window.Academic3D = {
    heroNet: null,
    galaxy: null,

    init(publications) {
      const heroCanvas = document.getElementById("hero-3d-canvas");
      if (heroCanvas && !this.heroNet) {
        this.heroNet = new HeroNetwork3D(heroCanvas);

        document.querySelectorAll("[data-topo]").forEach((btn) => {
          btn.addEventListener("click", () => {
            document.querySelectorAll("[data-topo]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            this.heroNet.buildTopology(btn.getAttribute("data-topo"));
          });
        });

        const pauseBtn = document.getElementById("hero-3d-pause");
        if (pauseBtn) {
          pauseBtn.addEventListener("click", () => {
            this.heroNet.paused = !this.heroNet.paused;
            pauseBtn.textContent = this.heroNet.paused ? "▶" : "❚❚";
          });
        }
      }

      const galaxyCanvas = document.getElementById("galaxy-3d-canvas");
      const tooltipEl = document.getElementById("galaxy-3d-tooltip");
      if (galaxyCanvas && tooltipEl) {
        if (!this.galaxy) {
          this.galaxy = new PublicationGalaxy3D(galaxyCanvas, tooltipEl);

          document.querySelectorAll("[data-g3d-filter]").forEach((btn) => {
            btn.addEventListener("click", () => {
              document.querySelectorAll("[data-g3d-filter]").forEach((b) => b.classList.remove("active"));
              btn.classList.add("active");
              this.galaxy.filterMode = btn.getAttribute("data-g3d-filter");
            });
          });

          const zIn = document.getElementById("g3d-zoom-in");
          const zOut = document.getElementById("g3d-zoom-out");
          const zReset = document.getElementById("g3d-reset");
          if (zIn) zIn.addEventListener("click", () => { this.galaxy.zoom = Math.min(1.65, this.galaxy.zoom + 0.16); });
          if (zOut) zOut.addEventListener("click", () => { this.galaxy.zoom = Math.max(0.65, this.galaxy.zoom - 0.16); });
          if (zReset) zReset.addEventListener("click", () => {
            this.galaxy.rotX = 0.28; this.galaxy.rotY = 0.4; this.galaxy.zoom = 1.0;
          });
        }
        this.galaxy.setPublications(publications || []);
      }

      this.refreshTilts();
    },

    refreshTilts() {
      attach3DTilt(".hero-card", 6);
      attach3DTilt(".interest-card", 7);
      attach3DTilt(".book-3d-stage", 12);
    }
  };
})();
