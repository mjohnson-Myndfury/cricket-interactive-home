// Canned Prompt & Agent Chat Flows — Cricket Interactive Homepage Mock (v1)
window.FLOWS = {
  charDelayMs: 48,
  suggestions: [
    {
      id: "doc-reminders",
      label: "Audit weekly document follow-ups",
      prompt: "Where can my business improve weekly document reminders?",
      thinking: [
        "Scanning Company Brain: Intake checklist & client folders",
        "Found 14 manual reminder emails sent last week by Jordan P.",
        "Matched reusable A2UI workflow: Document Reminders + Approval Gate"
      ],
      proposal: {
        id: "built-doc-reminders",
        title: "Document reminders",
        subtitle: "Your team sends these by hand each week",
        detail: "Checks missing COIs & W-9s every Tuesday at 9 AM, drafts friendly reminders, and pauses for your one-click approval.",
        owner: "Document teammate"
      }
    },
    {
      id: "intake-triage",
      label: "Speed up new client intake",
      prompt: "How can we reply faster when new client inquiries arrive?",
      thinking: [
        "Reviewing Company Brain: Welcome templates & routing rules",
        "Detected average 6-hour delay on Tuesday/Thursday inquiries",
        "Prepared Intake Teammate workflow with client record creation"
      ],
      proposal: {
        id: "built-intake-triage",
        title: "Instant intake & welcome draft",
        subtitle: "Organizes new inquiries and drafts the first reply automatically",
        detail: "Opens a client folder, checks required documents, and puts a ready-to-approve welcome email in your queue.",
        owner: "Intake teammate"
      }
    },
    {
      id: "renewal-radar",
      label: "Track upcoming license renewals",
      prompt: "Help our team never miss a client license renewal deadline.",
      thinking: [
        "Checking Company Brain: Filing calendar & renewal SOP",
        "Identified 6 renewals coming due in the next 30 days",
        "Configured 30 / 14 / 5-day Renewal Radar routine"
      ],
      proposal: {
        id: "built-renewal-radar",
        title: "Renewal deadline radar",
        subtitle: "Flags upcoming filings and pre-fills renewal checklists",
        detail: "Surfaces every due date in Recent Activity and drafts client check-ins with human approval before sending.",
        owner: "Renewal teammate"
      }
    }
  ],

  matchPrompt(rawText) {
    const t = (rawText || "").toLowerCase();
    if (t.includes("intake") || t.includes("inquiry") || t.includes("lead") || t.includes("reply")) {
      return this.suggestions[1];
    }
    if (t.includes("renew") || t.includes("deadline") || t.includes("license") || t.includes("filing")) {
      return this.suggestions[2];
    }
    if (t.includes("doc") || t.includes("reminder") || t.includes("coi") || t.includes("improve")) {
      return this.suggestions[0];
    }
    return {
      id: "custom-" + Date.now(),
      label: "Custom workflow",
      prompt: rawText,
      thinking: [
        "Reading Company Brain for matching processes and templates",
        "Identifying recurring manual steps across your connected tools",
        "Assembling a Cricket workflow with human approval checkpoints"
      ],
      proposal: {
        id: "built-custom-" + Date.now(),
        title: "Custom Cricket workflow",
        subtitle: "Built from your prompt: \"" + rawText.slice(0, 64) + (rawText.length > 64 ? "…" : "") + "\"",
        detail: "Runs on a shared schedule, updates your Company Brain log, and asks for your approval before any outbound step.",
        owner: "Ops teammate"
      }
    };
  }
};
