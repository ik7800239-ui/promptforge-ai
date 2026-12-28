/**
 * app.js — PromptForge AI Logic
 * 1. Trending AI Prompt Vault (Search + Category + Copy + Send to Builder)
 * 2. Interactive Prompt Architect + Animated 0%->100% Scorer
 * 3. Daily Free AI Video Generator Stack Checklist (persisted in localStorage)
 * 4. Python & Workflow Automation Snippets
 */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const el = $("toast-bar");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add("hidden"), 3200);
  }

  function setProgress(pct, title, sub, stage = 1) {
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    if (title) $("loader-title").textContent = title;
    if (sub) $("loader-sub").textContent = sub;
    $("loader-pct").textContent = `${p}%`;
    $("loader-bar").style.width = `${p}%`;
    const ring = $("loader-ring-prog");
    if (ring) ring.style.strokeDashoffset = String(377 - (377 * p) / 100);
    ["st-0", "st-1", "st-2"].forEach((id, idx) => $(id)?.classList.toggle("on", idx <= stage));
  }
  function showLoader(title, sub, pct = 0, stage = 0) {
    setProgress(pct, title, sub, stage);
    $("loader-overlay").classList.remove("hidden");
    $("btn-loader-cancel").onclick = () => { hideLoader(); toast("Cancelled."); };
  }
  function hideLoader() { $("loader-overlay").classList.add("hidden"); }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const t = btn.dataset.tab;
      document.querySelectorAll(".studio-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `panel-${t}`));
    };
  });

  // ── 1. Curated Prompt Vault ─────────────────────────────────────────────────
  const PROMPTS = [
    {
      cat: "image", badge: "Gemini / Nano Banana", title: "3D Figurine Collectible Box Edit",
      text: "Create a 1/7 scale commercialized figurine of the subject in the photo on a circular transparent acrylic base, placed beside a glossy collector packaging box with vibrant anime character artwork on a sunlit creator desk. Preserve exact facial likeness, crisp paint gradients, DSLR 50mm f/1.8 shallow depth of field.",
      subject: "1/7 collectible figurine beside collector box", style: "Photorealistic 35mm Cinema", extra: "Acrylic base, RGB monitor rim glow, studio macro sharp focus"
    },
    {
      cat: "image", badge: "Ghibli Anime Art", title: "Studio Ghibli Golden Hour Street",
      text: "Hand-painted Studio Ghibli watercolor illustration preserving exact character identity: warm afternoon sunbeams filtering over nostalgic wooden shops, fluttering cloth banners, soft clouds reflected in rain puddles, lush cel-shaded foliage, cozy slice-of-life film still.",
      subject: "Cozy nostalgic street corner at golden hour", style: "Hand-drawn Studio Ghibli anime watercolor, soft sunbeams", extra: "Gentle breeze particles, clean ink outlines, warm pastel highlights"
    },
    {
      cat: "video", badge: "Kling / PixVerse / Veo", title: "FPV Cyber Drone Neon Chase (5s Motion)",
      text: "Continuous high-speed FPV drone tracking shot diving through towering cyan-and-magenta neon glass skyscrapers in wet night rain, gliding smoothly past hovering street signs with volumetric lens flare, 60fps fluid motion blur, zero camera flicker.",
      subject: "FPV neon cityscape flight through monsoon glass canyons", style: "Unreal Engine 5 photorealistic volumetric fog, 35mm f/1.8", extra: "Continuous single-take FPV dive, crisp reflections, natural physics"
    },
    {
      cat: "video", badge: "AI Product Commercial", title: "Orbiting 3D Luxury Tech Reveal",
      text: "Slow 180-degree orbital studio camera move around a sleek matte-black obsidian gadget floating above dark reflective marble, liquid gold light sweeps tracing brushed titanium edges, crisp specular highlights, dark commercial minimalism.",
      subject: "Floating brushed-titanium gadget commercial reveal", style: "Photorealistic 35mm Cinema", extra: "Slow smooth 180-degree gimbal arc, caustic light rim"
    },
    {
      cat: "coding", badge: "Claude / DeepSeek Dev", title: "Zero-Bloat Full-Stack PR Architect",
      text: "Act as a principal systems engineer. Inspect existing project helpers first before writing new code. Design an isolated, modular solution with zero duplicated logic, strict input validation, clear error boundaries, and deterministic verification tests. Output exact diffs only.",
      subject: "Production-hardened modular feature implementation", style: "Clean modular production code with unit tests & edge checks", extra: "Zero external bloat, strict timeout & error handling, unit tests included"
    },
    {
      cat: "research", badge: "Perplexity / Gemini SEO", title: "High-Intent Technical SEO Topic Synthesizer",
      text: "Analyze current 2026 organic search gaps for free browser developer utilities. Group opportunities into transactional vs informational intent, provide structured JSON-LD FAQ candidates, long-tail schema titles under 60 chars, and zero-fluff user value hooks.",
      subject: "2026 developer & utility search intent breakdown", style: "Structured citation-backed executive briefing table", extra: "Actionable meta titles <60 chars, structured Schema.org FAQ ideas"
    }
  ];

  function renderVault() {
    const q = $("pf-search").value.toLowerCase().trim();
    const c = $("pf-cat").value;
    const grid = $("pf-grid");
    grid.innerHTML = "";
    const filtered = PROMPTS.filter((p) => (c === "all" || p.cat === c) && (!q || (p.title + p.badge + p.text).toLowerCase().includes(q)));
    if (!filtered.length) {
      grid.innerHTML = `<p class="muted">No matching prompts — try another keyword!</p>`;
      return;
    }
    filtered.forEach((p, idx) => {
      const card = document.createElement("div");
      card.className = "p-card";
      card.innerHTML = `
        <span class="p-badge">${p.badge}</span>
        <strong>${p.title}</strong>
        <pre class="p-pre">${p.text}</pre>
        <div class="row">
          <button class="btn sm accent" type="button" data-copy="${idx}" data-ad-action="1">Copy Prompt</button>
          <button class="btn sm glass" type="button" data-load="${idx}">Customize</button>
        </div>
      `;
      card.querySelector("[data-copy]").onclick = () => {
        navigator.clipboard?.writeText(p.text);
        toast(`Copied "${p.title}"!`);
      };
      card.querySelector("[data-load]").onclick = () => {
        $("ab-subject").value = p.subject;
        $("ab-extra").value = p.extra;
        compilePromptInstant();
        document.querySelector('[data-tab="builder"]').click();
        toast("Loaded into Prompt Architect!");
      };
      grid.appendChild(card);
    });
  }
  $("pf-search").oninput = renderVault;
  $("pf-cat").onchange = renderVault;

  // ── 2. Interactive Prompt Architect ─────────────────────────────────────────
  function compilePromptInstant() {
    const model = $("ab-model").value;
    const style = $("ab-style").value;
    const subj = $("ab-subject").value.trim() || "Futuristic glass laboratory";
    const extra = $("ab-extra").value.trim() || "Soft rim light";
    const neg = $("ab-neg").value.trim() || "no blur, no watermarks";

    const compiled = `[Engine Target: ${model}]\nSubject: ${subj}\nVisual / Architectural Direction: ${style}\nPrecision Directives: ${extra}\nExclude / Negative Constraints: ${neg}`;
    $("ab-out").value = compiled;

    const words = compiled.split(/\s+/).length;
    const score = Math.min(99, 62 + (subj.length > 15 ? 10 : 4) + (extra.length > 15 ? 12 : 5) + (neg.length > 8 ? 10 : 4) + (words > 25 ? 5 : 0));
    $("ab-score").textContent = `Quality Score: ${score} / 100 · ~${Math.round(words * 1.35)} tokens`;
    return compiled;
  }

  $("btn-ab-compile").onclick = () => {
    showLoader("Compiling Prompt Blueprint", "Analyzing subject density & style constraints...", 15, 0);
    setTimeout(() => setProgress(58, "Injecting Style Matrix", "Balancing camera motion & negative weights...", 1), 160);
    setTimeout(() => {
      compilePromptInstant();
      setProgress(100, "Blueprint Ready", "High-precision prompt compiled!", 2);
      hideLoader();
      toast("Prompt compiled & scored!");
    }, 340);
  };
  ["ab-model", "ab-style", "ab-subject", "ab-extra", "ab-neg"].forEach((id) => $(id).oninput = compilePromptInstant);
  $("btn-ab-copy").onclick = () => { navigator.clipboard?.writeText($("ab-out").value); toast("Compiled prompt copied!"); };
  $("btn-ab-json").onclick = () => {
    const payload = {
      model: $("ab-model").value,
      style: $("ab-style").value,
      subject: $("ab-subject").value,
      directives: $("ab-extra").value,
      negative: $("ab-neg").value,
      prompt: compilePromptInstant()
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    a.download = "promptforge-blueprint.json";
    a.click();
    toast("Downloaded promptforge-blueprint.json!");
  };

  // ── 3. Free Daily AI Video Stack Tracker ────────────────────────────────────
  const VIDEO_STACK = [
    { id: "bing", name: "Bing Video Creator (Sora Engine)", quota: "~10 fast runs + unlimited slow", tips: "Great for 9:16 Reels/Shorts loops; stack descriptive camera verbs." },
    { id: "pixverse", name: "PixVerse Free Daily Credits", quota: "~3–5 clips/day refresh", tips: "Supports image-to-video + crisp anime/3D presets + smooth lip-sync." },
    { id: "kling", name: "Kling AI Daily Login Credits", quota: "Daily login bonus (~2–4 clips)", tips: "Best realistic human physics, food pours, and wet road lighting." },
    { id: "wan", name: "HuggingFace Open Spaces (Wan2.1 / LTX)", quota: "Zero account / GPU queue", tips: "Completely open-source weights via Gradio Spaces when queues are clear." },
    { id: "luma", name: "Dream Machine / Halo Free Starter", quota: "Monthly free starter batch", tips: "Clean keyframe start->end transitions for hero website loops." }
  ];
  const savedChecks = JSON.parse(localStorage.getItem("pf_vid_checks") || "{}");

  function renderVideoStack() {
    const g = $("vid-stack-grid");
    g.innerHTML = "";
    VIDEO_STACK.forEach((v) => {
      const done = Boolean(savedChecks[v.id]);
      const card = document.createElement("div");
      card.className = "p-card";
      card.innerHTML = `
        <span class="p-badge">${v.quota}</span>
        <strong>${v.name}</strong>
        <p class="muted" style="margin:0;">${v.tips}</p>
        <label style="font-size:12.5px;margin-top:6px;display:flex;gap:8px;align-items:center;cursor:pointer;">
          <input type="checkbox" ${done ? "checked" : ""} data-vid="${v.id}" /> Daily Credits Used Today
        </label>
      `;
      card.querySelector("input").onchange = (e) => {
        savedChecks[v.id] = e.target.checked;
        localStorage.setItem("pf_vid_checks", JSON.stringify(savedChecks));
        toast(e.target.checked ? `Marked ${v.name} done today` : `Reset ${v.name}`);
      };
      g.appendChild(card);
    });
  }

  // ── 4. Python & Workflow Snippets ───────────────────────────────────────────
  const CODE_SNIPPETS = [
    {
      title: "Gemini / OpenAI JSON Extraction Call (Python)",
      file: "gemini_json_worker.py",
      code: `import os, json, urllib.request\n\nAPI_KEY = os.environ["GEMINI_API_KEY"]\nURL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={API_KEY}"\npayload = {"contents": [{"parts": [{"text": "Return clean JSON with 3 SEO tags for watermarks."}]}],\n           "generationConfig": {"responseMimeType": "application/json"}}\nreq = urllib.request.Request(URL, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})\nprint(urllib.request.urlopen(req, timeout=20).read().decode())`
    },
    {
      title: "FFmpeg 60fps WebM Loop Compression (Hero Bg)",
      file: "compress_loop.sh",
      code: `ffmpeg -i input.mp4 -an -c:v libvpx-vp9 -crf 30 -b:v 0 -vf "scale=1280:-2,fps=30" hero-loop.webm`
    },
    {
      title: "Async Batch Sitemap URL Checker (Python)",
      file: "check_sitemap.py",
      code: `import urllib.request, xml.etree.ElementTree as ET\n\nxml_bytes = urllib.request.urlopen("https://omniforge-studio.vercel.app/sitemap.xml", timeout=10).read()\nfor loc in ET.fromstring(xml_bytes).findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc"):\n    code = urllib.request.urlopen(loc.text, timeout=10).getcode()\n    print(loc.text, "->", code)`
    }
  ];

  function renderSnippets() {
    const g = $("code-grid");
    g.innerHTML = "";
    CODE_SNIPPETS.forEach((s) => {
      const card = document.createElement("div");
      card.className = "p-card";
      card.innerHTML = `
        <span class="p-badge">${s.file}</span>
        <strong>${s.title}</strong>
        <pre class="p-pre">${s.code.replace(/</g, "&lt;")}</pre>
        <div class="row">
          <button class="btn sm accent" type="button" data-cp data-ad-action="1">Copy Code</button>
          <button class="btn sm glass" type="button" data-dl>Download</button>
        </div>
      `;
      card.querySelector("[data-cp]").onclick = () => { navigator.clipboard?.writeText(s.code); toast(`Copied ${s.file}!`); };
      card.querySelector("[data-dl]").onclick = () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([s.code + "\n"], { type: "text/plain" }));
        a.download = s.file;
        a.click();
        toast(`Saved ${s.file}!`);
      };
      g.appendChild(card);
    });
  }

  renderVault();
  compilePromptInstant();
  renderVideoStack();
  renderSnippets();
})();
