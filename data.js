// 100% Fictional Demo Data — Cricket Interactive Homepage Mock (v1)
window.DEMO = {
  brand: "Cricket",
  versionKey: "cricket_home_mock_v1",
  teammates: [
    {
      id: "intake",
      name: "Intake teammate",
      avatar: "IN",
      context: "New client request, Northstar Labs",
      draft: "Hi Dana, thanks for reaching out. I need two documents to open your file",
      files: [
        { label: "Service agreement", status: "Received", ok: true },
        { label: "Insurance certificate", status: "Requested", ok: false },
        { label: "Tax form", status: "Requested", ok: false }
      ],
      brain: [
        {
          id: "checklist",
          label: "Intake checklist",
          snippet: "Standard B2B intake requires signed agreement, current COI, and W-9 before kicking off onboarding."
        },
        {
          id: "templates",
          label: "Email templates",
          snippet: "Warm, plain-language welcome reply used by Jordan P. and Sam K. for new service inquiries."
        },
        {
          id: "history",
          label: "Client history",
          snippet: "Northstar Labs referred by Meadowbrook Co. — first inquiry arrived Tuesday at 9:14 AM."
        }
      ],
      steps: [
        { tag: "Done", label: "Read the inquiry", state: "done" },
        { tag: "Done", label: "Opened a record", state: "done" },
        { tag: "Now", label: "Drafting the reply", state: "now" },
        { tag: "Next", label: "Your approval", state: "next" }
      ]
    },
    {
      id: "renewal",
      name: "Renewal teammate",
      avatar: "RN",
      context: "Upcoming license renewal, Meadowbrook Co.",
      draft: "Hi Maya, your annual filing window opens Friday. Everything from last year is pre-filled for review",
      files: [
        { label: "Prior year filing", status: "Received", ok: true },
        { label: "Updated officer list", status: "Requested", ok: false },
        { label: "Signed attestation", status: "Pending", ok: false }
      ],
      brain: [
        {
          id: "calendar",
          label: "Renewal calendar",
          snippet: "State license renewal due in 12 days; reminders trigger at 30, 14, and 5 days out."
        },
        {
          id: "rules",
          label: "Filing rules",
          snippet: "Requires officer signature check before any submission leaves the workspace."
        },
        {
          id: "notes",
          label: "Account notes",
          snippet: "Meadowbrook Co. prefers concise bullet reminders every Tuesday morning."
        }
      ],
      steps: [
        { tag: "Done", label: "Checked due date", state: "done" },
        { tag: "Done", label: "Pulled last filing", state: "done" },
        { tag: "Now", label: "Drafting reminder", state: "now" },
        { tag: "Next", label: "Your approval", state: "next" }
      ]
    },
    {
      id: "review",
      name: "Review teammate",
      avatar: "RV",
      context: "Monthly file review, Harborline Advisory",
      draft: "Hi Alex, I checked 18 active client folders this morning. Two files are missing updated certificates",
      files: [
        { label: "16 compliant files", status: "Verified", ok: true },
        { label: "2 expiring COIs", status: "Flagged", ok: false },
        { label: "Summary brief", status: "Ready", ok: true }
      ],
      brain: [
        {
          id: "sop",
          label: "Review SOP",
          snippet: "Monthly audit verifies signed engagement letters, active insurance, and open follow-ups."
        },
        {
          id: "log",
          label: "Audit log",
          snippet: "Last monthly review approved by Jordan P. with zero unresolved blockers."
        },
        {
          id: "owners",
          label: "Team owners",
          snippet: "Routes insurance follow-ups to Sam K. and client briefs to Maya R."
        }
      ],
      steps: [
        { tag: "Done", label: "Scanned 18 files", state: "done" },
        { tag: "Done", label: "Flagged 2 gaps", state: "done" },
        { tag: "Now", label: "Preparing summary", state: "now" },
        { tag: "Next", label: "Your approval", state: "next" }
      ]
    }
  ],

  pains: [
    {
      id: "unanswered",
      barText: "New inquiry, Tuesday",
      badge: "No owner",
      title: "Leads go unanswered.",
      desc: "An inquiry arrives, nobody owns the reply, and the client moves on.",
      fix: "Cricket's Intake teammate logs the inquiry, checks your Company Brain, and queues a ready-to-approve reply in seconds."
    },
    {
      id: "manual",
      barText: "Intake, reminders, records",
      badge: "By hand",
      title: "Growth adds work for your team.",
      desc: "Each new client brings the same intake, reminders and record updates, and your team does them by hand.",
      fix: "Shared Cricket workflows handle checklists, document nudges, and file updates automatically with human sign-off."
    },
    {
      id: "zero",
      barText: "New chat, empty history",
      badge: "From zero",
      title: "Your AI starts from zero.",
      desc: "Each teammate trains a separate chatbot, so your team explains the same clients, files and rules in every account.",
      fix: "Every human and AI teammate reads from one shared Company Brain — update a rule once and everyone uses it."
    }
  ],

  benefits: [
    {
      id: "recurring",
      iconClass: "ice",
      iconText: "↻",
      text: "AI teammates take on recurring work while your team focuses on clients",
      note: "Powered by Cricket Workflows & Agent Launchers — every run shows clear Done / Now / Next steps."
    },
    {
      id: "shared",
      iconClass: "sage",
      iconText: "◎",
      text: "Your whole team works from the same current information",
      note: "Powered by Company Brain — one shared home for processes, client history, and team decisions."
    },
    {
      id: "tools",
      iconClass: "deep",
      iconText: "⇄",
      text: "The tools you already use work together",
      note: "Connects email, calendar, documents, and records into reusable A2UI workspace blocks."
    }
  ],

  toolsFlow: [
    { id: "Email", brainHighlight: "Processes", outputId: "wf-welcome" },
    { id: "Calendar", brainHighlight: "Decisions", outputId: "wf-renewal" },
    { id: "Documents", brainHighlight: "Client history", outputId: "wf-coi" },
    { id: "Client records", brainHighlight: "Client history", outputId: "wf-review" }
  ],

  workflows: [
    {
      id: "wf-welcome",
      cardTheme: "is-teal",
      title: "Client intake and follow-up.",
      desc: "Cricket organizes each new client's details, drafts the next message and tracks who still owes a reply.",
      rowLabel: "Welcome email, Northstar Labs",
      status: "Ready",
      pillClass: "pill-sage",
      owner: "Intake teammate",
      summary: "Drafted welcome reply to Dana M. at Northstar Labs requesting insurance certificate and W-9.",
      steps: ["Read inbound inquiry from Dana M.", "Created Northstar Labs client folder", "Drafted personalized reply using Company Brain template"]
    },
    {
      id: "wf-coi",
      cardTheme: "is-white",
      title: "Document collection.",
      desc: "Cricket lists what each client owes you, drafts the reminders and tracks what arrives.",
      rowLabel: "Insurance certificate",
      status: "Requested",
      pillClass: "pill-ice",
      owner: "Document teammate",
      summary: "Tracking 3 open document requests for Northstar Labs and Meadowbrook Co.; polite reminder drafted for Thursday.",
      steps: ["Checked checklist against Saved Library", "Detected missing Certificate of Insurance", "Queued reminder email for your approval"]
    },
    {
      id: "wf-renewal",
      cardTheme: "is-white",
      title: "Deadlines and renewals.",
      desc: "Cricket tracks filings, renewals and due dates, and tells your team what needs attention today.",
      rowLabel: "License renewal",
      status: "Today",
      pillClass: "pill-teal",
      owner: "Renewal teammate",
      summary: "Meadowbrook Co. annual state license renewal is due today. All prior-year details are pre-filled for Jordan P.",
      steps: ["Matched renewal date from team calendar", "Cross-checked last year's approved filing", "Flagged final sign-off for today's queue"]
    },
    {
      id: "wf-review",
      cardTheme: "is-green",
      title: "Reviews and reporting.",
      desc: "Cricket runs routine checks, follows rule changes and drafts the report for your review.",
      rowLabel: "Monthly file review",
      status: "Needs review",
      pillClass: "pill-amber",
      owner: "Review teammate",
      summary: "Reviewed 18 active client workspaces for Harborline Advisory; 16 complete, 2 flagged for expiring certificates.",
      steps: ["Audited 18 active client files", "Verified signed agreements and tax forms", "Compiled monthly summary brief for review"]
    }
  ],

  industries: [
    {
      id: "accounting",
      label: "Accounting and tax firms",
      teammates: "Intake Teammate · Document Collector · Filing Tracker",
      example: "Automatically chases missing W-9s and quarterly statements while keeping every client folder audit-ready."
    },
    {
      id: "compliance",
      label: "Compliance consultants",
      teammates: "Policy Reviewer · Evidence Collector · Audit Reporter",
      example: "Tracks recurring evidence requests and flags expiring client certifications before deadlines hit."
    },
    {
      id: "fintech",
      label: "Fintech companies",
      teammates: "Onboarding Teammate · KYB Checker · Partner Ops",
      example: "Organizes partner onboarding packets and routes exceptions to ops leads with full Company Brain context."
    },
    {
      id: "healthcare",
      label: "Healthcare administration companies",
      teammates: "Credentialing Teammate · Renewal Watcher · Intake Router",
      example: "Keeps provider credentialing files current and alerts coordinators when renewals need human review."
    },
    {
      id: "insurance",
      label: "Insurance agencies",
      teammates: "COI Teammate · Policy Renewal Watcher · Client Follow-up",
      example: "Handles certificate requests, renewal reminders, and intake checklists without manual inbox chasing."
    },
    {
      id: "law",
      label: "Law firms",
      teammates: "Matter Intake Teammate · Conflict Check Prep · Document Tracker",
      example: "Organizes new client inquiries, gathers engagement documents, and prepares attorney-ready summaries."
    }
  ],

  walkthroughSteps: [
    {
      tag: "Done",
      title: "Client request arrives",
      headline: "Inbound inquiry logged for Northstar Labs",
      body: "Dana M. sends a new client request at 9:14 AM. Cricket detects the inquiry, tags it as Client Intake, and assigns the Intake teammate automatically.",
      detail: "From: Dana M. (Northstar Labs) · Subject: Opening our new service file · Routed to: Intake teammate"
    },
    {
      tag: "Done",
      title: "Cricket checks the file",
      headline: "Company Brain & Saved Library verified",
      body: "Cricket reads your Intake checklist, verifies the signed Service Agreement is already on file, and identifies two missing items: Insurance certificate and Tax form.",
      detail: "Checked: Intake checklist · Email templates · Client history (referred by Meadowbrook Co.)"
    },
    {
      tag: "Now",
      title: "Cricket drafts the reply",
      headline: "Ready-to-review reply prepared in your voice",
      body: "Using your approved firm template, Cricket writes a clear, friendly message asking Dana for the two remaining documents and attaches the secure checklist.",
      detail: "Draft: \"Hi Dana, thanks for reaching out. Your service agreement is on file — once we have your insurance certificate and tax form, we can kick off right away.\""
    },
    {
      tag: "Next",
      title: "You approve the work",
      headline: "One click to approve — nothing sensitive runs without you",
      body: "Jordan P. reviews the draft, makes any quick tweak, and clicks Approve. Cricket sends the reply, logs it to the client record, and schedules a 3-day follow-up.",
      detail: "Human-in-the-loop approval gate · Audit log updated · Follow-up reminder scheduled"
    }
  ],

  transcript: [
    "00:00 — A new client request arrives from Dana M. at Northstar Labs (fictional demo company).",
    "00:08 — Cricket's Intake teammate opens a structured client record and checks the shared Company Brain.",
    "00:16 — It confirms the Service Agreement is received and flags two missing documents: Insurance certificate and Tax form.",
    "00:25 — Cricket drafts a tailored reply using your firm's saved email template and pauses at the approval gate.",
    "00:34 — You review the draft, click Approve and send, and Cricket logs the finished work for your whole team."
  ],

  faqs: [
    {
      id: "what",
      q: "What does Cricket do?",
      a: "Cricket connects your tools, data and people into one company brain and adapts to how you work. It then builds and runs AI teammates that handle recurring work, such as client follow-up, document collection, deadlines and reporting."
    },
    {
      id: "brain",
      q: "What is a company brain?",
      a: "A company brain is the shared knowledge that every human and AI teammate works from: your documents, processes, client history and decisions. In Cricket, your team updates it once and every teammate uses the current version."
    },
    {
      id: "need",
      q: "What does my business need before starting with Cricket?",
      a: "Your business needs three things: written knowledge about how you work, the tools you use today and one process that repeats. Agents perform according to the information you give them, so start with the documents you would hand a new hire."
    },
    {
      id: "features",
      q: "What built-in Cricket features are included in the workspace?",
      a: "Every workspace includes AI Teammates (Agents), Agent Chat & Prompt Composer, Workflows & Routines, Company Brain (shared knowledge), Saved Library & Files, and Recent Activity with human approval gates."
    },
    {
      id: "start",
      q: "How do I get started with Cricket?",
      a: "Book a guided walkthrough or pick a starting workspace template. A setup checklist walks your team through adding your knowledge, connecting your tools and building your first workflow."
    },
    {
      id: "tools",
      q: "Does Cricket work with the AI and tools I already use?",
      a: "Yes. Cricket connects to your everyday work tools and AI assistants via standard integrations, so each person keeps a clean workflow while the whole team shares one company brain."
    },
    {
      id: "ownership",
      q: "Who owns the data I put in Cricket?",
      a: "You do. Your business owns its data in Cricket, and your company brain stays in your workspace even if you change the AI models powering your teammates."
    },
    {
      id: "approve",
      q: "Do I approve what Cricket's agents do?",
      a: "Yes. Agents ask for your approval before sensitive steps, such as sending an email, updating a client record, or submitting a filing."
    }
  ]
};
