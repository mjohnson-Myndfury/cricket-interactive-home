// Cricket Interactive Homepage Mock — State, Hash Router, Global Delegation & Renderers
(function () {
  const DEMO = window.DEMO;
  const FLOWS = window.FLOWS;
  const STORAGE_KEY = DEMO.versionKey;

  let activeTimers = [];
  let routeRunId = 0;

  function addTimer(id) {
    activeTimers.push(id);
    return id;
  }

  function clearAllTimers() {
    for (const id of activeTimers) {
      clearTimeout(id);
      clearInterval(id);
    }
    activeTimers = [];
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function freshState() {
    return {
      theme: "default", // "default" (PDF alternating) or "dark"
      activeTeammateIdx: 0,
      activeBrainIdx: 0,
      activePipelineStep: 2,
      heroEditing: false,
      heroDrafts: {
        intake: DEMO.teammates[0].draft,
        renewal: DEMO.teammates[1].draft,
        review: DEMO.teammates[2].draft
      },
      heroApproved: {
        intake: false,
        renewal: false,
        review: false
      },
      selectedPainId: null,
      activeBenefitId: DEMO.benefits[0].id,
      activeToolId: "Email",
      composerText: "",
      composerBusy: false,
      thinkingSteps: [],
      activeProposal: FLOWS.suggestions[0].proposal,
      proposalState: "ready", // "ready" | "building" | "built" | "approved" | "dismissed"
      builtWorkflows: [],
      selectedIndustryId: "law",
      workflowStatuses: {
        "wf-welcome": "Ready",
        "wf-coi": "Requested",
        "wf-renewal": "Today",
        "wf-review": "Needs review"
      },
      walkthroughStep: 2,
      walkthroughPlaying: false,
      walkthroughApproved: false,
      transcriptOpen: false,
      teamSize: 8,
      openFaqIds: ["what"],
      drawerWorkflowId: null,
      modalType: null, // "demo" | "start" | "llm" | null
      demoSlot: "Tue 10:00 AM PT"
    };
  }

  function loadState() {
    const params = new URLSearchParams(window.location.search);
    const wantsReset = params.has("reset");
    const wantsDemo = params.has("demo");

    if (wantsReset) {
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    }

    let s = freshState();
    if (!wantsReset) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          s = Object.assign(s, JSON.parse(raw));
        }
      } catch (_) {}
    }

    if (wantsDemo) {
      s.builtWorkflows = [
        {
          id: "built-doc-reminders",
          title: "Document reminders",
          owner: "Document teammate",
          status: "Active · Running",
          detail: "Checks missing COIs & W-9s every Tuesday at 9 AM with approval gate."
        }
      ];
    }

    if (wantsReset || wantsDemo) {
      const cleanUrl = window.location.pathname + (window.location.hash || "#/home");
      try { window.history.replaceState({}, "", cleanUrl); } catch (_) {}
    }

    saveState(s);
    return s;
  }

  function saveState(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (_) {}
  }

  let state = loadState();

  function toast(msg) {
    const host = document.getElementById("toast-host");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    host.appendChild(el);
    addTimer(setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3000));
  }

  function cricketLogoSvg() {
    return (
      '<svg width="28" height="24" viewBox="0 0 32 26" fill="none" aria-hidden="true">' +
      '<path d="M5 17C8 11 14 8 22 9C25 9.5 28 11.5 29 14C25 14 21 15 17 17.5C13.5 19.5 9.5 19.5 5 17Z" fill="#86C76A"/>' +
      '<path d="M18 9.5L23 3M21 10L27 5" stroke="#86C76A" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M11 18L8 23M16 17.5L15 23M22 15.5L25 22" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="24" cy="11.5" r="1.4" fill="#0B1410"/>' +
      "</svg>"
    );
  }

  function applyTheme() {
    document.body.classList.toggle("theme-dark", state.theme === "dark");
  }

  function renderHeader(currentPage) {
    const header = document.getElementById("site-header");
    if (!header) return;
    header.innerHTML =
      '<div class="nav-inner">' +
        '<div style="display:flex;align-items:center;gap:12px;">' +
          '<a href="#/home" class="brand-link" data-action="nav-home">' +
            cricketLogoSvg() +
            '<span>Cricket</span>' +
          "</a>" +
          '<span class="demo-badge">Demo data</span>' +
        "</div>" +
        '<nav class="nav-links" aria-label="Primary">' +
          '<button type="button" class="nav-link ' + (currentPage === "home" ? "is-active" : "") + '" data-action="scroll-to" data-target="band-what">Product</button>' +
          '<button type="button" class="nav-link" data-action="scroll-to" data-target="band-how">How it works</button>' +
          '<button type="button" class="nav-link" data-action="scroll-to" data-target="band-capabilities">Use cases</button>' +
          '<button type="button" class="nav-link" data-action="open-modal" data-modal="llm">Cricket LLM</button>' +
        "</nav>" +
        '<div class="nav-actions">' +
          '<button type="button" class="a2ui-btn a2ui-btn-ghost-dark" data-action="toggle-theme" title="Toggle Light/Dark theme">' +
            (state.theme === "dark" ? "Editorial Light" : "Dark Ink") +
          "</button>" +
          '<button type="button" class="a2ui-btn a2ui-btn-ghost-dark" data-action="nav-workspace">' +
            (currentPage === "workspace" ? "Back to Home" : "Log in · Workspace") +
          "</button>" +
          '<button type="button" class="a2ui-btn a2ui-btn-outline-dark a2ui-btn-sm" data-action="open-modal" data-modal="demo">Book a demo</button>' +
          '<button type="button" class="a2ui-btn a2ui-btn-primary a2ui-btn-sm" data-action="open-modal" data-modal="start">Get started</button>' +
        "</div>" +
      "</div>";
  }

  function renderHeroBand() {
    const tm = DEMO.teammates[state.activeTeammateIdx] || DEMO.teammates[0];
    const approved = !!state.heroApproved[tm.id];
    const draftText = state.heroDrafts[tm.id] || tm.draft;
    const activeBrain = tm.brain[state.activeBrainIdx] || tm.brain[0];

    const filesHtml = tm.files.map((f) => {
      const statusText = approved ? "Verified" : f.status;
      const cls = (f.ok || approved) ? "file-status-ok" : "file-status-req";
      return '<div class="file-row"><span>' + esc(f.label) + '</span><span class="' + cls + '">' + esc(statusText) + "</span></div>";
    }).join("");

    const brainChipsHtml = tm.brain.map((b, idx) =>
      '<button type="button" class="brain-chip ' + (idx === state.activeBrainIdx ? "is-active" : "") + '" data-action="select-brain" data-idx="' + idx + '">' +
        esc(b.label) +
      "</button>"
    ).join("");

    const stepsHtml = tm.steps.map((st, idx) => {
      let tag = st.tag;
      let cls = "";
      if (approved) {
        tag = "Done";
        cls = "is-done";
      } else if (idx < state.activePipelineStep) {
        tag = "Done";
        cls = "is-done";
      } else if (idx === state.activePipelineStep) {
        tag = "Now";
        cls = "is-now";
      } else {
        tag = "Next";
      }
      return (
        '<button type="button" class="a2ui-step-tile ' + cls + '" data-action="select-pipeline" data-idx="' + idx + '">' +
          '<span class="step-tag">' + esc(tag) + "</span>" +
          '<span class="step-label">' + esc(st.label) + "</span>" +
        "</button>"
      );
    }).join("");

    const draftArea = state.heroEditing
      ? '<textarea class="teammate-draft-edit" id="hero-draft-input" aria-label="Edit teammate reply">' + esc(draftText) + "</textarea>"
      : '<p class="teammate-draft">' + esc(draftText) + (approved ? "" : '<span class="typing-cursor" aria-hidden="true"></span>') + "</p>";

    const footActions = state.heroEditing
      ? '<button type="button" class="a2ui-btn a2ui-btn-ghost-dark a2ui-btn-sm" data-action="hero-edit-cancel">Cancel</button>' +
        '<button type="button" class="a2ui-btn a2ui-btn-primary a2ui-btn-sm" data-action="hero-edit-save">Save draft</button>'
      : (approved
          ? '<span class="a2ui-pill pill-sage">Approved &amp; sent (demo)</span>' +
            '<button type="button" class="a2ui-btn a2ui-btn-ghost-dark a2ui-btn-sm" data-action="hero-reset-one">Reset card</button>'
          : '<button type="button" class="a2ui-btn a2ui-btn-outline-dark a2ui-btn-sm" data-action="hero-edit">Edit</button>' +
            '<button type="button" class="a2ui-btn a2ui-btn-primary a2ui-btn-sm" data-action="hero-approve">Approve and send</button>');

    return (
      '<section class="band-hero" id="band-hero">' +
        '<div class="container hero-grid">' +
          '<div>' +
            '<p class="hero-eyebrow">AI operating system for professional services firms</p>' +
            '<h1 class="hero-title">Run your business with AI teammates that <span class="accent">learn how you work</span></h1>' +
            '<p class="hero-sub">Cricket connects your tools, data and people into one company brain. Ask it where your business can improve, and it recommends a solution, builds it and runs it.</p>' +
            '<div class="hero-ctas">' +
              '<button type="button" class="a2ui-btn a2ui-btn-primary" data-action="open-modal" data-modal="start">Get started</button>' +
              '<button type="button" class="a2ui-btn a2ui-btn-outline-dark" data-action="open-modal" data-modal="demo">Book a demo</button>' +
            "</div>" +
          "</div>" +
          '<div class="teammate-card" aria-label="Interactive AI Teammate preview">' +
            '<div class="teammate-head">' +
              '<div class="teammate-id">' +
                '<div class="teammate-avatar">' + esc(tm.avatar) + "</div>" +
                '<div>' +
                  '<div class="teammate-name">' + esc(tm.name) + "</div>" +
                  '<div class="teammate-meta">' + esc(tm.context) + "</div>" +
                "</div>" +
              "</div>" +
              '<button type="button" class="teammate-switcher" data-action="cycle-teammate" title="Switch active AI teammate">3 teammates working ↻</button>' +
            "</div>" +
            draftArea +
            '<div class="teammate-panels">' +
              '<div class="teammate-subpanel">' +
                '<p class="subpanel-title">Client file</p>' +
                filesHtml +
              "</div>" +
              '<div class="teammate-subpanel">' +
                '<p class="subpanel-title">Reading from your company brain</p>' +
                '<div class="brain-chips">' + brainChipsHtml + "</div>" +
                '<div class="brain-snippet">' + esc(activeBrain.snippet) + "</div>" +
              "</div>" +
            "</div>" +
            '<div class="pipeline-row">' + stepsHtml + "</div>" +
            '<div class="teammate-foot">' +
              '<span class="sample-caption">Fictional company, sample data</span>' +
              '<div class="teammate-foot-actions">' + footActions + "</div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderProblemBand() {
    const cardsHtml = DEMO.pains.map((p) => {
      const selected = state.selectedPainId === p.id;
      return (
        '<button type="button" class="a2ui-card pain-card ' + (selected ? "is-selected" : "") + '" data-action="toggle-pain" data-id="' + esc(p.id) + '">' +
          '<div class="pain-bar">' +
            '<span>' + esc(p.barText) + "</span>" +
            '<span class="a2ui-pill pill-amber">' + esc(p.badge) + "</span>" +
          "</div>" +
          '<h3 class="pain-title">' + esc(p.title) + "</h3>" +
          '<p class="pain-desc">' + esc(p.desc) + "</p>" +
          (selected ? '<div class="pain-fix"><strong>With Cricket:</strong> ' + esc(p.fix) + "</div>" : "") +
        "</button>"
      );
    }).join("");

    return (
      '<section class="band-problem" id="band-problem">' +
        '<div class="container">' +
          '<div class="split-header">' +
            '<h2 class="section-title">Why does running a business with AI still feel scattered?</h2>' +
            '<p class="section-lead">Each person on your team works in a separate AI account with separate files. One person makes a change, and the rest of the team learns about it by message or by chance.</p>' +
          "</div>" +
          '<div class="cards-3">' + cardsHtml + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderWhatBand() {
    const active = DEMO.benefits.find((b) => b.id === state.activeBenefitId) || DEMO.benefits[0];
    const stackHtml = DEMO.benefits.map((b) =>
      '<button type="button" class="benefit-card ' + (b.id === active.id ? "is-active" : "") + '" data-action="select-benefit" data-id="' + esc(b.id) + '">' +
        '<span class="benefit-icon ' + esc(b.iconClass) + '">' + esc(b.iconText) + "</span>" +
        '<span>' + esc(b.text) + "</span>" +
      "</button>"
    ).join("");

    return (
      '<section class="band-green" id="band-what">' +
        '<div class="container what-grid">' +
          '<div class="what-main-card">' +
            '<div>' +
              '<h2>What is <span class="accent-green">Cricket</span>?</h2>' +
              '<p>Cricket is an AI operating system that adapts to your business and how you work. It connects your tools, data and people into one company brain, the shared knowledge that every AI teammate works from. Those teammates handle recurring work across your business.</p>' +
            "</div>" +
            '<div class="what-active-note">' + esc(active.note) + "</div>" +
          "</div>" +
          '<div class="what-stack">' + stackHtml + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderHowBand() {
    const activeTool = DEMO.toolsFlow.find((t) => t.id === state.activeToolId) || DEMO.toolsFlow[0];
    const toolsHtml = DEMO.toolsFlow.map((t) =>
      '<button type="button" class="tool-pill ' + (t.id === activeTool.id ? "is-active" : "") + '" data-action="select-tool" data-id="' + esc(t.id) + '">' +
        esc(t.id) +
      "</button>"
    ).join("");

    const brainNodes = ["Processes", "Client history", "Decisions"].map((n) =>
      '<span class="brain-node ' + (activeTool.brainHighlight === n ? "is-highlight" : "") + '">' + esc(n) + "</span>"
    ).join("");

    const wWelcomeStatus = state.workflowStatuses["wf-welcome"] || "Ready";
    const wRenewalStatus = state.workflowStatuses["wf-renewal"] || "Needs review";

    return (
      '<section class="band-how" id="band-how">' +
        '<div class="container">' +
          '<h2 class="section-title">How does Cricket work?</h2>' +
          '<p class="section-lead" style="max-width:600px;">Cricket works in three steps: add what your business knows, ask for the outcome you want, and approve the work your AI teammates run.</p>' +
          '<div class="how-diagram">' +
            '<div class="diagram-box-dark">' +
              '<p class="diagram-box-title">Your tools</p>' +
              '<div class="tool-pills">' + toolsHtml + "</div>" +
            "</div>" +
            '<div class="diagram-arrow" aria-hidden="true">→</div>' +
            '<div class="diagram-box-white">' +
              '<p class="diagram-box-title">Company brain</p>' +
              '<div class="brain-node-pills">' + brainNodes + "</div>" +
            "</div>" +
            '<div class="diagram-arrow" aria-hidden="true">→</div>' +
            '<div class="diagram-box-dark">' +
              '<p class="diagram-box-title">Finished work</p>' +
              '<button type="button" class="finished-row" data-action="open-workflow" data-id="wf-welcome">' +
                '<span>Reply to Northstar Labs</span>' +
                '<span class="file-status-ok">' + esc(wWelcomeStatus) + "</span>" +
              "</button>" +
              '<button type="button" class="finished-row" data-action="open-workflow" data-id="wf-renewal">' +
                '<span>Renewal reminder</span>' +
                '<span class="a2ui-pill pill-ice">' + esc(wRenewalStatus) + "</span>" +
              "</button>" +
            "</div>" +
          "</div>" +
          '<div class="cards-3">' +
            '<div class="how-step">' +
              '<div class="step-num-badge">1</div>' +
              '<h3>Add what your business knows.</h3>' +
              '<p>Connect your tools and add your documents, processes and client history. Cricket keeps them in one shared company brain.</p>' +
            "</div>" +
            '<div class="how-step">' +
              '<div class="step-num-badge">2</div>' +
              '<h3>Ask Cricket where to start.</h3>' +
              '<p>Describe your goal in plain words. Cricket recommends the AI teammates you need and builds them with you.</p>' +
            "</div>" +
            '<div class="how-step">' +
              '<div class="step-num-badge">3</div>' +
              '<h3>Approve the work.</h3>' +
              '<p>Your AI teammates run the workflow and ask for your approval before sensitive steps, such as sending an email.</p>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderDifferentBand() {
    const chipsHtml = FLOWS.suggestions.map((sg) =>
      '<button type="button" class="suggestion-chip" data-action="use-suggestion" data-id="' + esc(sg.id) + '">' +
        esc(sg.label) +
      "</button>"
    ).join("");

    const thinkingHtml = state.thinkingSteps.length
      ? '<div class="thinking-list">' +
          state.thinkingSteps.map((st) => '<div class="thinking-item"><span>✓</span><span>' + esc(st) + "</span></div>").join("") +
        "</div>"
      : "";

    let proposalHtml = "";
    if (state.activeProposal && state.proposalState !== "dismissed") {
      const p = state.activeProposal;
      let rightControl = "";
      let extraActions = "";

      if (state.proposalState === "ready") {
        rightControl = '<button type="button" class="a2ui-btn a2ui-btn-primary a2ui-btn-sm" data-action="build-proposal">Build it</button>';
      } else if (state.proposalState === "building") {
        rightControl = '<span class="a2ui-pill pill-ice"><span class="inline-spinner"></span> Building…</span>';
      } else if (state.proposalState === "built") {
        rightControl = '<span class="a2ui-pill pill-sage">Ready to approve</span>';
        extraActions =
          '<div class="proposal-actions">' +
            '<button type="button" class="a2ui-btn a2ui-btn-primary a2ui-btn-sm" data-action="approve-proposal">Approve &amp; activate</button>' +
            '<button type="button" class="a2ui-btn a2ui-btn-outline-light a2ui-btn-sm" data-action="tweak-proposal">Tweak prompt</button>' +
            '<button type="button" class="a2ui-btn a2ui-btn-outline-light a2ui-btn-sm" data-action="dismiss-proposal">Dismiss</button>' +
          "</div>";
      } else if (state.proposalState === "approved") {
        rightControl = '<span class="a2ui-pill pill-sage">Active in Workspace</span>';
        extraActions =
          '<div class="proposal-actions">' +
            '<button type="button" class="a2ui-btn a2ui-btn-outline-light a2ui-btn-sm" data-action="nav-workspace">Open in Workspace →</button>' +
          "</div>";
      }

      proposalHtml =
        '<div class="workflow-proposal">' +
          '<div class="proposal-top">' +
            '<div>' +
              '<p class="proposal-title">' + esc(p.title) + "</p>" +
              '<p class="proposal-sub">' + esc(p.subtitle) + "</p>" +
            "</div>" +
            rightControl +
          "</div>" +
          (state.proposalState !== "ready" ? '<p class="proposal-sub" style="margin-top:8px;">' + esc(p.detail) + "</p>" : "") +
          extraActions +
        "</div>";
    }

    return (
      '<section class="band-teal" id="band-different">' +
        '<div class="container">' +
          '<h2 class="section-title-center">What makes Cricket different?</h2>' +
          '<div class="active-feature-card">' +
            '<div>' +
              '<h3>Active</h3>' +
              '<p>Ask Cricket to look for opportunities in your business. It spots work it can take on, builds the solution and runs it.</p>' +
              '<span class="a2ui-pill pill-ice">Try typing or click a suggestion →</span>' +
            "</div>" +
            '<div class="prompt-shell">' +
              '<div class="composer-box">' +
                '<textarea id="active-composer" class="composer-input" rows="1" placeholder="Where can my business improve?" aria-label="Ask Cricket where your business can improve">' + esc(state.composerText) + "</textarea>" +
                '<button type="button" class="composer-send" data-action="send-prompt" aria-label="Send prompt">↑</button>' +
              "</div>" +
              '<div class="suggestion-chips">' + chipsHtml + "</div>" +
              thinkingHtml +
              proposalHtml +
            "</div>" +
          "</div>" +
          '<div class="cards-3">' +
            '<div class="pillar-card">' +
              '<h3>Adaptive</h3>' +
              '<p>Cricket adapts to your business and how you work. You shape the agents, menus and dashboards around your process.</p>' +
            "</div>" +
            '<div class="pillar-card">' +
              '<h3>Connected</h3>' +
              '<p>Cricket connects your tools, data and people, so every teammate, human or AI, works from the same knowledge.</p>' +
            "</div>" +
            '<div class="pillar-card">' +
              '<h3>Intelligent</h3>' +
              '<p>Your company brain grows with every document, tool and decision your team adds.</p>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderForBand() {
    const activeInd = DEMO.industries.find((i) => i.id === state.selectedIndustryId) || DEMO.industries[5];
    const gridHtml = DEMO.industries.map((ind) => {
      const isAct = ind.id === activeInd.id;
      return (
        '<button type="button" class="industry-card ' + (isAct ? "is-active" : "") + '" data-action="select-industry" data-id="' + esc(ind.id) + '">' +
          '<span>' + esc(ind.label) + "</span>" +
          (isAct ? '<span class="industry-arrow" aria-hidden="true">→</span>' : "") +
        "</button>"
      );
    }).join("");

    return (
      '<section class="band-for" id="band-for">' +
        '<div class="container">' +
          '<div class="for-grid">' +
            '<div>' +
              '<h2 class="section-title">Who is Cricket for?</h2>' +
              '<p class="section-lead" style="margin-top:14px;">Cricket is for professional services firms that already use AI, run on several software tools and repeat the same processes for every client.</p>' +
              '<p class="section-lead" style="margin-top:14px;font-weight:700;">Leading a large team? <button type="button" style="background:none;border:none;padding:0;font:inherit;font-weight:800;text-decoration:underline;text-decoration-color:#F99241;text-underline-offset:3px;color:var(--text-primary);" data-action="open-modal" data-modal="demo">Book a demo</button> and plan your setup with us.</p>' +
            "</div>" +
            '<div class="industry-grid">' + gridHtml + "</div>" +
          "</div>" +
          '<div class="industry-preview">' +
            '<div>' +
              '<p class="industry-preview-title">Sample blueprint · ' + esc(activeInd.label) + " (Demo data)</p>" +
              '<p class="industry-preview-desc"><strong>Starter teammates:</strong> ' + esc(activeInd.teammates) + " — " + esc(activeInd.example) + "</p>" +
            "</div>" +
            '<button type="button" class="a2ui-btn a2ui-btn-outline-light a2ui-btn-sm" data-action="nav-workspace">Preview workspace</button>' +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderCapabilitiesBand() {
    const cardsHtml = DEMO.workflows.map((wf) => {
      const currentStatus = state.workflowStatuses[wf.id] || wf.status;
      return (
        '<div class="cap-card ' + esc(wf.cardTheme) + '">' +
          '<div>' +
            '<h3>' + esc(wf.title) + "</h3>" +
            '<p>' + esc(wf.desc) + "</p>" +
          "</div>" +
          '<button type="button" class="a2ui-status-row" data-action="open-workflow" data-id="' + esc(wf.id) + '">' +
            '<span>' + esc(wf.rowLabel) + "</span>" +
            '<span class="a2ui-pill ' + esc(wf.pillClass) + '">' + esc(currentStatus) + "</span>" +
          "</button>" +
        "</div>"
      );
    }).join("");

    return (
      '<section class="band-capabilities" id="band-capabilities">' +
        '<div class="container">' +
          '<h2 class="section-title">What can Cricket do for your business?</h2>' +
          '<div class="bento-2x2">' + cardsHtml + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderWalkthroughBand() {
    const step = DEMO.walkthroughSteps[state.walkthroughStep] || DEMO.walkthroughSteps[0];
    const tilesHtml = DEMO.walkthroughSteps.map((st, idx) => {
      let tag = "Next";
      let cls = "";
      if (state.walkthroughApproved || idx < state.walkthroughStep) {
        tag = "Done";
        cls = "is-done";
      } else if (idx === state.walkthroughStep) {
        tag = "Now";
        cls = "is-now";
      }
      return (
        '<button type="button" class="a2ui-step-tile ' + cls + '" data-action="walkthrough-jump" data-idx="' + idx + '">' +
          '<span class="step-tag">' + esc(tag) + "</span>" +
          '<span class="step-label">' + esc(st.title) + "</span>" +
        "</button>"
      );
    }).join("");

    return (
      '<section class="band-walkthrough" id="band-walkthrough">' +
        '<div class="container">' +
          '<h2>See Cricket handle a client request from start to finish</h2>' +
          '<div class="walkthrough-stage">' +
            '<div class="stage-viewport">' +
              '<div class="stage-controls">' +
                '<span class="a2ui-pill pill-ice">Step ' + (state.walkthroughStep + 1) + " of 4 · Northstar Labs (Demo)</span>" +
                '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                  '<button type="button" class="a2ui-btn a2ui-btn-primary a2ui-btn-sm" data-action="walkthrough-toggle">' +
                    (state.walkthroughPlaying ? "❚❚ Pause demo" : "▶ Play the demo") +
                  "</button>" +
                  (state.walkthroughStep === 3 && !state.walkthroughApproved
                    ? '<button type="button" class="a2ui-btn a2ui-btn-outline-dark a2ui-btn-sm" data-action="walkthrough-approve">Approve step 4</button>'
                    : "") +
                "</div>" +
              "</div>" +
              '<div>' +
                '<h3 class="stage-title">' + esc(step.headline) + "</h3>" +
                '<p class="stage-body">' + esc(step.body) + "</p>" +
              "</div>" +
              '<div class="stage-detail-box">' +
                (state.walkthroughApproved
                  ? "✓ Approved by Jordan P. — Welcome email logged to Northstar Labs client record and 3-day follow-up scheduled."
                  : esc(step.detail)) +
              "</div>" +
            "</div>" +
            '<div class="pipeline-row" style="margin-bottom:0;">' + tilesHtml + "</div>" +
          "</div>" +
          '<p class="sample-caption" style="margin:0 0 18px;">Demo with a fictional company and sample data</p>' +
          '<button type="button" class="a2ui-btn a2ui-btn-primary" data-action="open-modal" data-modal="start">Get started with Cricket</button>' +
          '<div class="transcript-box">' +
            '<button type="button" class="transcript-trigger" data-action="toggle-transcript" aria-expanded="' + (state.transcriptOpen ? "true" : "false") + '">' +
              '<span>Read the transcript</span>' +
              '<span class="orange-circle" aria-hidden="true">' + (state.transcriptOpen ? "×" : "+") + "</span>" +
            "</button>" +
            (state.transcriptOpen
              ? '<div class="transcript-content">' + DEMO.transcript.map((line) => "<p>" + esc(line) + "</p>").join("") + "</div>"
              : "") +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderPlannerBand() {
    const n = state.teamSize;
    const teammatesCount = n <= 5 ? 3 : n <= 15 ? 5 : n <= 30 ? 8 : 12;
    const brainModules = n <= 10 ? "Core (Intake, Templates, History)" : "Expanded (Multi-team SOPs + Audit Logs)";
    const cadence = n <= 10 ? "Week 1 guided launch" : "2-week phased team rollout";
    const approvalMode = n <= 10 ? "Single-lead approval gates" : "Role-based team approval gates";

    return (
      '<section class="band-planner" id="band-planner">' +
        '<div class="container planner-grid">' +
          '<div>' +
            '<h2 class="section-title">How does Cricket scale for your team?</h2>' +
            '<p class="section-lead" style="margin-top:14px;">Slide to your team size to preview a sample Cricket workspace blueprint — recommended AI teammates, Company Brain setup, and human approval gates. (Demo planner, no pricing.)</p>' +
            '<p class="section-lead" style="margin-top:14px;font-weight:700;">Need Cricket set up around a custom process? <button type="button" style="background:none;border:none;padding:0;font:inherit;font-weight:800;text-decoration:underline;text-decoration-color:#F99241;text-underline-offset:3px;color:var(--text-primary);" data-action="open-modal" data-modal="demo">Book a demo</button>.</p>' +
          "</div>" +
          '<div class="planner-card">' +
            '<div class="slider-head">' +
              '<label for="team-size-slider">How many people are on your team?</label>' +
              '<span class="slider-count" id="team-size-val">' + esc(n) + "</span>" +
            "</div>" +
            '<input id="team-size-slider" class="team-slider" type="range" min="2" max="50" value="' + esc(n) + '" aria-label="Team size" />' +
            '<div class="planner-row"><strong>Starter AI teammates</strong><span>' + esc(teammatesCount) + " shared teammates</span></div>" +
            '<div class="planner-row"><strong>Company Brain setup</strong><span>' + esc(brainModules) + "</span></div>" +
            '<div class="planner-row"><strong>Onboarding cadence</strong><span>' + esc(cadence) + "</span></div>" +
            '<div class="planner-summary">' +
              '<div class="planner-summary-row"><strong>Approval controls</strong><span>' + esc(approvalMode) + "</span></div>" +
              '<div class="planner-summary-row"><strong>Workspace blocks</strong><span>Agents · Workflows · Brain · Library</span></div>' +
            "</div>" +
            '<button type="button" class="a2ui-btn a2ui-btn-primary" style="width:100%;" data-action="open-modal" data-modal="start">Get started</button>' +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderFaqBand() {
    const itemsHtml = DEMO.faqs.map((f) => {
      const open = state.openFaqIds.includes(f.id);
      return (
        '<div class="faq-item">' +
          '<button type="button" class="faq-trigger" data-action="toggle-faq" data-id="' + esc(f.id) + '" aria-expanded="' + (open ? "true" : "false") + '">' +
            '<span>' + esc(f.q) + "</span>" +
            '<span class="orange-circle" aria-hidden="true">' + (open ? "×" : "+") + "</span>" +
          "</button>" +
          (open ? '<div class="faq-body">' + esc(f.a) + "</div>" : "") +
        "</div>"
      );
    }).join("");

    return (
      '<section class="band-faq" id="band-faq">' +
        '<div class="container faq-grid">' +
          '<h2 class="section-title">Frequently asked questions</h2>' +
          '<div class="faq-list">' + itemsHtml + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderFinalCtaAndFooter() {
    return (
      '<section class="band-final-cta">' +
        '<div class="container">' +
          '<h2>Put an agentic operating system to work across your business</h2>' +
          '<p>Cricket learns how your business works. Ask where you can improve, and AI teammates build the solution and run it with your approval.</p>' +
          '<div class="cta-center-row">' +
            '<button type="button" class="a2ui-btn a2ui-btn-primary" data-action="open-modal" data-modal="start">Get started</button>' +
            '<button type="button" class="a2ui-btn a2ui-btn-outline-dark" data-action="open-modal" data-modal="demo">Book a demo</button>' +
          "</div>" +
          '<button type="button" class="llm-link" data-action="open-modal" data-modal="llm">Building agents? Explore Cricket LLM</button>' +
        "</div>" +
      "</section>" +
      '<footer class="site-footer">' +
        '<div class="container footer-grid">' +
          '<div>' +
            '<div class="brand-link" style="margin-bottom:10px;">' + cricketLogoSvg() + '<span>Cricket</span></div>' +
            '<p class="sample-caption" style="margin:0;">Interactive Homepage Mock · Demo data only</p>' +
          "</div>" +
          '<div class="footer-col">' +
            '<h4>Product</h4>' +
            '<button type="button" data-action="scroll-to" data-target="band-how">How it works</button>' +
            '<button type="button" data-action="scroll-to" data-target="band-capabilities">Use cases</button>' +
            '<button type="button" data-action="scroll-to" data-target="band-for">Industries</button>' +
            '<button type="button" data-action="open-modal" data-modal="demo">Book a demo</button>' +
          "</div>" +
          '<div class="footer-col">' +
            '<h4>Developers</h4>' +
            '<button type="button" data-action="open-modal" data-modal="llm">Cricket LLM</button>' +
            '<button type="button" data-action="nav-workspace">Workspace preview</button>' +
          "</div>" +
          '<div class="footer-col">' +
            '<h4>Company</h4>' +
            '<button type="button" data-action="scroll-to" data-target="band-what">About Cricket</button>' +
            '<button type="button" data-action="open-modal" data-modal="demo">Contact</button>' +
          "</div>" +
          '<div class="footer-col">' +
            '<h4>Demo Controls</h4>' +
            '<button type="button" data-action="reset-all">Reset demo state</button>' +
            '<button type="button" data-action="toggle-theme">Switch theme</button>' +
          "</div>" +
        "</div>" +
      "</footer>"
    );
  }

  function renderWorkspacePage() {
    const builtHtml = state.builtWorkflows.length
      ? state.builtWorkflows.map((w) =>
          '<div class="ws-list-item">' +
            '<div><strong>' + esc(w.title) + '</strong><div style="font-size:13px;color:var(--text-secondary);">' + esc(w.owner) + " · " + esc(w.detail) + "</div></div>" +
            '<span class="a2ui-pill pill-sage">' + esc(w.status) + "</span>" +
          "</div>"
        ).join("")
      : '<p class="section-lead">No custom workflows built yet — try the interactive prompt box under "What makes Cricket different?" on the homepage.</p>';

    const coreWfHtml = DEMO.workflows.map((wf) =>
      '<div class="ws-list-item">' +
        '<div><strong>' + esc(wf.rowLabel) + '</strong><div style="font-size:13px;color:var(--text-secondary);">' + esc(wf.owner) + "</div></div>" +
        '<button type="button" class="a2ui-btn a2ui-btn-outline-light a2ui-btn-sm" data-action="open-workflow" data-id="' + esc(wf.id) + '">' +
          esc(state.workflowStatuses[wf.id] || wf.status) +
        "</button>" +
      "</div>"
    ).join("");

    return (
      '<section class="workspace-wrap">' +
        '<div class="container">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;">' +
            '<div>' +
              '<span class="a2ui-pill pill-sage" style="margin-bottom:8px;">Shared A2UI Workspace · Demo data</span>' +
              '<h1 class="section-title">Northstar &amp; Team Workspace</h1>' +
            "</div>" +
            '<button type="button" class="a2ui-btn a2ui-btn-primary" data-action="nav-home">← Back to Homepage</button>' +
          "</div>" +
          '<div class="workspace-grid">' +
            '<div class="a2ui-card">' +
              '<h2 style="margin:0 0 14px;font-size:20px;">Workflows you built from the homepage</h2>' +
              builtHtml +
              '<h2 style="margin:22px 0 14px;font-size:20px;">Active Client Workflows</h2>' +
              coreWfHtml +
            "</div>" +
            '<div class="a2ui-card">' +
              '<h2 style="margin:0 0 14px;font-size:20px;">Company Brain &amp; Saved Library</h2>' +
              '<div class="ws-list-item"><span>Intake checklist (v4)</span><span class="a2ui-pill pill-ice">Shared</span></div>' +
              '<div class="ws-list-item"><span>Client welcome email templates</span><span class="a2ui-pill pill-ice">Shared</span></div>' +
              '<div class="ws-list-item"><span>Northstar Labs — Service Agreement.pdf</span><span class="a2ui-pill pill-sage">Received</span></div>' +
              '<div class="ws-list-item"><span>Meadowbrook Co. — Prior Filing.pdf</span><span class="a2ui-pill pill-sage">Verified</span></div>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderDrawer() {
    const host = document.getElementById("drawer-host");
    if (!host) return;
    if (!state.drawerWorkflowId) {
      host.innerHTML = "";
      return;
    }
    const wf = DEMO.workflows.find((w) => w.id === state.drawerWorkflowId);
    if (!wf) {
      host.innerHTML = "";
      return;
    }
    const status = state.workflowStatuses[wf.id] || wf.status;
    host.innerHTML =
      '<div class="overlay-backdrop" data-action="close-overlay">' +
        '<aside class="a2ui-drawer" role="dialog" aria-label="Workflow details" onclick="event.stopPropagation()">' +
          '<div class="panel-head">' +
            '<h3>' + esc(wf.rowLabel) + "</h3>" +
            '<button type="button" class="close-btn" data-action="close-overlay" aria-label="Close drawer">×</button>' +
          "</div>" +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<span class="a2ui-pill pill-ice">' + esc(wf.owner) + "</span>" +
            '<span class="a2ui-pill ' + esc(wf.pillClass) + '">' + esc(status) + "</span>" +
          "</div>" +
          '<p style="margin:0;color:var(--text-secondary);font-size:15px;">' + esc(wf.summary) + "</p>" +
          '<div class="a2ui-card" style="padding:16px;">' +
            '<p style="margin:0 0 10px;font-weight:800;font-size:14px;">Completed teammate steps</p>' +
            wf.steps.map((s) => '<div class="thinking-item"><span>✓</span><span>' + esc(s) + "</span></div>").join("") +
          "</div>" +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
            '<button type="button" class="a2ui-btn a2ui-btn-primary" data-action="approve-workflow" data-id="' + esc(wf.id) + '">Approve &amp; complete</button>' +
            '<button type="button" class="a2ui-btn a2ui-btn-outline-light" data-action="run-workflow" data-id="' + esc(wf.id) + '">Re-run check</button>' +
          "</div>" +
          '<p class="sample-caption" style="color:var(--text-secondary);">Fictional client data · Human approval required before outbound actions.</p>' +
        "</aside>" +
      "</div>";
  }

  function renderModal() {
    const host = document.getElementById("modal-host");
    if (!host) return;
    if (!state.modalType) {
      host.innerHTML = "";
      return;
    }

    let body = "";
    if (state.modalType === "demo") {
      const slots = ["Tue 10:00 AM PT", "Wed 2:00 PM PT", "Thu 11:30 AM PT"];
      body =
        '<div class="panel-head"><h3>Book a Cricket walkthrough</h3><button type="button" class="close-btn" data-action="close-overlay" aria-label="Close">×</button></div>' +
        '<p style="color:var(--text-secondary);">Pick a sample time slot to see how Cricket connects your team\u2019s tools into one shared Company Brain. (Demo modal — nothing is submitted.)</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin:16px 0;">' +
          slots.map((sl) =>
            '<button type="button" class="a2ui-btn ' + (state.demoSlot === sl ? "a2ui-btn-primary" : "a2ui-btn-outline-light") + ' a2ui-btn-sm" data-action="pick-slot" data-slot="' + esc(sl) + '">' + esc(sl) + "</button>"
          ).join("") +
        "</div>" +
        '<button type="button" class="a2ui-btn a2ui-btn-primary" data-action="confirm-demo">Reserve ' + esc(state.demoSlot) + " (demo)</button>";
    } else if (state.modalType === "start") {
      body =
        '<div class="panel-head"><h3>Start your Cricket workspace</h3><button type="button" class="close-btn" data-action="close-overlay" aria-label="Close">×</button></div>' +
        '<p style="color:var(--text-secondary);">Choose a starting dashboard template built from shared A2UI blocks, or jump straight into the live workspace preview.</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin:16px 0;">' +
          '<button type="button" class="a2ui-btn a2ui-btn-primary" data-action="nav-workspace">Open live Workspace preview →</button>' +
          '<button type="button" class="a2ui-btn a2ui-btn-outline-light" data-action="close-overlay">Keep exploring homepage</button>' +
        "</div>";
    } else if (state.modalType === "llm") {
      body =
        '<div class="panel-head"><h3>Explore Cricket LLM</h3><button type="button" class="close-btn" data-action="close-overlay" aria-label="Close">×</button></div>' +
        '<p style="color:var(--text-secondary);">Cricket lets your team choose the AI models behind each teammate while keeping your Company Brain, history, and approval rules intact in your workspace.</p>' +
        '<div class="a2ui-card" style="padding:14px;margin:14px 0;"><strong>Key guardrail:</strong> You own your data and can switch models at any time without rebuilding your Company Brain.</div>' +
        '<button type="button" class="a2ui-btn a2ui-btn-primary" data-action="close-overlay">Got it</button>';
    }

    host.innerHTML =
      '<div class="overlay-backdrop is-center" data-action="close-overlay">' +
        '<div class="a2ui-modal" role="dialog" onclick="event.stopPropagation()">' + body + "</div>" +
      "</div>";
  }

  function resizeComposer() {
    const ta = document.getElementById("active-composer");
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 132) + "px";
  }

  function getRoute() {
    const raw = (window.location.hash || "#/home").replace(/^#\/?/, "");
    const page = raw.split("/")[0].split("?")[0] || "home";
    return page === "workspace" ? "workspace" : "home";
  }

  function render() {
    applyTheme();
    const page = getRoute();
    renderHeader(page);
    const root = document.getElementById("app-root");
    if (!root) return;

    if (page === "workspace") {
      root.innerHTML = renderWorkspacePage();
    } else {
      root.innerHTML =
        renderHeroBand() +
        renderProblemBand() +
        renderWhatBand() +
        renderHowBand() +
        renderDifferentBand() +
        renderForBand() +
        renderCapabilitiesBand() +
        renderWalkthroughBand() +
        renderPlannerBand() +
        renderFaqBand() +
        renderFinalCtaAndFooter();
    }

    renderDrawer();
    renderModal();
    resizeComposer();
  }

  function runPromptFlow(promptText) {
    const text = (promptText || "").trim();
    if (!text) return;
    const myRun = routeRunId;
    const match = FLOWS.matchPrompt(text);

    state.composerBusy = true;
    state.thinkingSteps = [];
    state.activeProposal = null;
    state.proposalState = "ready";
    saveState(state);
    render();

    match.thinking.forEach((step, idx) => {
      addTimer(setTimeout(() => {
        if (myRun !== routeRunId) return;
        state.thinkingSteps = match.thinking.slice(0, idx + 1);
        saveState(state);
        render();
      }, 260 * (idx + 1)));
    });

    addTimer(setTimeout(() => {
      if (myRun !== routeRunId) return;
      state.composerBusy = false;
      state.activeProposal = match.proposal;
      state.proposalState = "ready";
      saveState(state);
      render();
      toast("Cricket found a workflow you can build");
    }, 260 * (match.thinking.length + 1) + 120));
  }

  function typeIntoComposerAndSend(text) {
    const myRun = routeRunId;
    state.composerText = "";
    state.thinkingSteps = [];
    render();
    let i = 0;
    const step = () => {
      if (myRun !== routeRunId) return;
      i += 1;
      state.composerText = text.slice(0, i);
      const ta = document.getElementById("active-composer");
      if (ta) {
        ta.value = state.composerText;
        resizeComposer();
      }
      if (i < text.length) {
        addTimer(setTimeout(step, FLOWS.charDelayMs));
      } else {
        addTimer(setTimeout(() => {
          if (myRun !== routeRunId) return;
          runPromptFlow(text);
        }, 180));
      }
    };
    step();
  }

  function startWalkthroughLoop() {
    const myRun = routeRunId;
    state.walkthroughPlaying = true;
    state.walkthroughApproved = false;
    state.walkthroughStep = 0;
    saveState(state);
    render();

    const tick = () => {
      if (myRun !== routeRunId || !state.walkthroughPlaying) return;
      if (state.walkthroughStep < 3) {
        state.walkthroughStep += 1;
        saveState(state);
        render();
        addTimer(setTimeout(tick, 1800));
      } else {
        state.walkthroughPlaying = false;
        saveState(state);
        render();
        toast("Walkthrough paused at Step 4 — ready for your approval");
      }
    };
    addTimer(setTimeout(tick, 1500));
  }

  // Global click delegation
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const act = btn.getAttribute("data-action");

    if (act === "nav-home") {
      e.preventDefault();
      state.modalType = null;
      state.drawerWorkflowId = null;
      window.location.hash = "#/home";
      return;
    }
    if (act === "nav-workspace") {
      e.preventDefault();
      state.modalType = null;
      state.drawerWorkflowId = null;
      window.location.hash = getRoute() === "workspace" ? "#/home" : "#/workspace";
      return;
    }
    if (act === "scroll-to") {
      const targetId = btn.getAttribute("data-target");
      if (getRoute() !== "home") {
        window.location.hash = "#/home";
        addTimer(setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 80));
      } else {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    if (act === "toggle-theme") {
      state.theme = state.theme === "dark" ? "default" : "dark";
      saveState(state);
      render();
      toast(state.theme === "dark" ? "Switched to Dark Ink theme" : "Switched to Editorial Light theme");
      return;
    }
    if (act === "cycle-teammate") {
      state.activeTeammateIdx = (state.activeTeammateIdx + 1) % DEMO.teammates.length;
      state.activeBrainIdx = 0;
      state.heroEditing = false;
      saveState(state);
      render();
      toast("Switched to " + DEMO.teammates[state.activeTeammateIdx].name);
      return;
    }
    if (act === "select-brain") {
      state.activeBrainIdx = Number(btn.getAttribute("data-idx")) || 0;
      saveState(state);
      render();
      return;
    }
    if (act === "select-pipeline") {
      state.activePipelineStep = Number(btn.getAttribute("data-idx")) || 0;
      saveState(state);
      render();
      return;
    }
    if (act === "hero-edit") {
      state.heroEditing = true;
      render();
      return;
    }
    if (act === "hero-edit-cancel") {
      state.heroEditing = false;
      render();
      return;
    }
    if (act === "hero-edit-save") {
      const tm = DEMO.teammates[state.activeTeammateIdx];
      const inp = document.getElementById("hero-draft-input");
      if (inp && inp.value.trim()) {
        state.heroDrafts[tm.id] = inp.value.trim();
      }
      state.heroEditing = false;
      saveState(state);
      render();
      toast("Draft updated");
      return;
    }
    if (act === "hero-approve") {
      const tm = DEMO.teammates[state.activeTeammateIdx];
      state.heroApproved[tm.id] = true;
      state.heroEditing = false;
      saveState(state);
      render();
      toast("Approved & sent (" + tm.name + " demo)");
      return;
    }
    if (act === "hero-reset-one") {
      const tm = DEMO.teammates[state.activeTeammateIdx];
      state.heroApproved[tm.id] = false;
      state.activePipelineStep = 2;
      saveState(state);
      render();
      return;
    }
    if (act === "toggle-pain") {
      const id = btn.getAttribute("data-id");
      state.selectedPainId = state.selectedPainId === id ? null : id;
      saveState(state);
      render();
      return;
    }
    if (act === "select-benefit") {
      state.activeBenefitId = btn.getAttribute("data-id");
      saveState(state);
      render();
      return;
    }
    if (act === "select-tool") {
      state.activeToolId = btn.getAttribute("data-id");
      saveState(state);
      render();
      return;
    }
    if (act === "use-suggestion") {
      const sg = FLOWS.suggestions.find((x) => x.id === btn.getAttribute("data-id"));
      if (sg) typeIntoComposerAndSend(sg.prompt);
      return;
    }
    if (act === "send-prompt") {
      const ta = document.getElementById("active-composer");
      const val = ta ? ta.value : state.composerText;
      state.composerText = val;
      runPromptFlow(val);
      return;
    }
    if (act === "build-proposal") {
      const myRun = routeRunId;
      state.proposalState = "building";
      render();
      addTimer(setTimeout(() => {
        if (myRun !== routeRunId) return;
        state.proposalState = "built";
        saveState(state);
        render();
        toast("Workflow built — ready for your approval");
      }, 650));
      return;
    }
    if (act === "approve-proposal") {
      state.proposalState = "approved";
      if (state.activeProposal) {
        const exists = state.builtWorkflows.some((w) => w.id === state.activeProposal.id);
        if (!exists) {
          state.builtWorkflows.unshift({
            id: state.activeProposal.id,
            title: state.activeProposal.title,
            owner: state.activeProposal.owner || "Ops teammate",
            status: "Active · Running",
            detail: state.activeProposal.detail
          });
        }
      }
      saveState(state);
      render();
      toast("Workflow approved & added to Workspace");
      return;
    }
    if (act === "tweak-proposal") {
      state.proposalState = "ready";
      const ta = document.getElementById("active-composer");
      if (ta) ta.focus();
      render();
      return;
    }
    if (act === "dismiss-proposal") {
      state.proposalState = "dismissed";
      saveState(state);
      render();
      toast("Proposal dismissed");
      return;
    }
    if (act === "select-industry") {
      state.selectedIndustryId = btn.getAttribute("data-id");
      saveState(state);
      render();
      return;
    }
    if (act === "open-workflow") {
      state.drawerWorkflowId = btn.getAttribute("data-id");
      renderDrawer();
      return;
    }
    if (act === "approve-workflow") {
      const id = btn.getAttribute("data-id");
      state.workflowStatuses[id] = "Approved";
      state.drawerWorkflowId = null;
      saveState(state);
      render();
      toast("Workflow approved & logged");
      return;
    }
    if (act === "run-workflow") {
      const id = btn.getAttribute("data-id");
      state.workflowStatuses[id] = "Running…";
      render();
      addTimer(setTimeout(() => {
        state.workflowStatuses[id] = "Updated";
        saveState(state);
        render();
        toast("Teammate check complete");
      }, 650));
      return;
    }
    if (act === "walkthrough-toggle") {
      if (state.walkthroughPlaying) {
        state.walkthroughPlaying = false;
        render();
      } else {
        startWalkthroughLoop();
      }
      return;
    }
    if (act === "walkthrough-jump") {
      state.walkthroughPlaying = false;
      state.walkthroughStep = Number(btn.getAttribute("data-idx")) || 0;
      saveState(state);
      render();
      return;
    }
    if (act === "walkthrough-approve") {
      state.walkthroughApproved = true;
      saveState(state);
      render();
      toast("Client reply approved (demo walkthrough)");
      return;
    }
    if (act === "toggle-transcript") {
      state.transcriptOpen = !state.transcriptOpen;
      saveState(state);
      render();
      return;
    }
    if (act === "toggle-faq") {
      const id = btn.getAttribute("data-id");
      if (state.openFaqIds.includes(id)) {
        state.openFaqIds = state.openFaqIds.filter((x) => x !== id);
      } else {
        state.openFaqIds = state.openFaqIds.concat(id);
      }
      saveState(state);
      render();
      return;
    }
    if (act === "open-modal") {
      state.modalType = btn.getAttribute("data-modal");
      renderModal();
      return;
    }
    if (act === "pick-slot") {
      state.demoSlot = btn.getAttribute("data-slot");
      renderModal();
      return;
    }
    if (act === "confirm-demo") {
      const sl = state.demoSlot;
      state.modalType = null;
      renderModal();
      toast("Demo slot reserved: " + sl + " (fictional demo)");
      return;
    }
    if (act === "close-overlay") {
      state.drawerWorkflowId = null;
      state.modalType = null;
      renderDrawer();
      renderModal();
      return;
    }
    if (act === "reset-all") {
      state = freshState();
      saveState(state);
      render();
      toast("Demo state reset");
      return;
    }
  });

  // Slider & Composer input handling
  document.addEventListener("input", (e) => {
    if (e.target && e.target.id === "team-size-slider") {
      state.teamSize = Number(e.target.value) || 8;
      saveState(state);
      render();
    }
    if (e.target && e.target.id === "active-composer") {
      state.composerText = e.target.value;
      resizeComposer();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.target && e.target.id === "active-composer") {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        state.composerText = e.target.value;
        runPromptFlow(state.composerText);
      } else {
        resizeComposer();
      }
    }
    if (e.key === "Escape" && (state.drawerWorkflowId || state.modalType)) {
      state.drawerWorkflowId = null;
      state.modalType = null;
      renderDrawer();
      renderModal();
    }
  });

  window.addEventListener("hashchange", () => {
    routeRunId += 1;
    clearAllTimers();
    render();
    window.scrollTo(0, 0);
  });

  render();
})();
