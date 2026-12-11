const state = {
  activeView: "overview",
  theme: localStorage.getItem("hey-theme") || "light",
  accent: localStorage.getItem("hey-accent") || "#4f46e5",
  tasks: [
    { id: 1, text: "Review workspace layout", done: true },
    { id: 2, text: "Customize brand colors in Settings", done: false },
    { id: 3, text: "Reply to unread messages", done: false },
    { id: 4, text: "Connect live data endpoints", done: false }
  ],
  threads: [
    {
      id: "alex",
      name: "Alex Rivera",
      role: "Product Design",
      unread: true,
      messages: [
        { from: "them", text: "Hey! How is the new website interface looking?" },
        { from: "me", text: "Just launched the first version with dark mode and live views." },
        { from: "them", text: "Awesome—let me know when you want feedback on spacing." }
      ]
    },
    {
      id: "sam",
      name: "Sam Chen",
      role: "Engineering",
      unread: true,
      messages: [
        { from: "them", text: "API endpoints are ready whenever you want to wire them up." }
      ]
    },
    {
      id: "maya",
      name: "Maya Patel",
      role: "Operations",
      unread: true,
      messages: [
        { from: "them", text: "Weekly engagement numbers are up 12% this week!" }
      ]
    }
  ],
  activeThreadId: "alex",
  chartData: {
    "7d": [
      { label: "Mon", value: 42 },
      { label: "Tue", value: 58 },
      { label: "Wed", value: 65 },
      { label: "Thu", value: 51 },
      { label: "Fri", value: 84 },
      { label: "Sat", value: 73 },
      { label: "Sun", value: 92 }
    ],
    "30d": [
      { label: "W1", value: 55 },
      { label: "W2", value: 68 },
      { label: "W3", value: 74 },
      { label: "W4", value: 89 },
      { label: "W5", value: 81 },
      { label: "W6", value: 94 },
      { label: "W7", value: 98 }
    ],
    "90d": [
      { label: "M1", value: 48 },
      { label: "M2", value: 62 },
      { label: "M3", value: 71 },
      { label: "M4", value: 77 },
      { label: "M5", value: 86 },
      { label: "M6", value: 91 },
      { label: "Now", value: 96 }
    ]
  }
};

const viewTitles = {
  overview: "Overview",
  messages: "Messages",
  analytics: "Analytics",
  settings: "Settings"
};

// Elements
const pageTitle = document.getElementById("pageTitle");
const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const commandModal = document.getElementById("commandModal");
const commandInput = document.getElementById("commandInput");
const commandList = document.getElementById("commandList");

// Theme & Accent
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("hey-theme", theme);
}

function applyAccent(color) {
  state.accent = color;
  document.documentElement.style.setProperty("--accent", color);
  localStorage.setItem("hey-accent", color);
  document.querySelectorAll(".swatch").forEach((el) => {
    el.classList.toggle("active", el.dataset.accent === color);
  });
}

// Navigation
function switchView(viewId) {
  if (!viewTitles[viewId]) return;
  state.activeView = viewId;
  pageTitle.textContent = viewTitles[viewId];

  document.querySelectorAll(".view").forEach((el) => {
    el.classList.toggle("active", el.id === `view-${viewId}`);
  });
  document.querySelectorAll(".nav-item").forEach((el) => {
    el.classList.toggle("active", el.dataset.view === viewId);
  });

  closeSidebar();
}

function openSidebar() {
  sidebar.classList.add("open");
  sidebarBackdrop.classList.add("visible");
}

function closeSidebar() {
  sidebar.classList.remove("open");
  sidebarBackdrop.classList.remove("visible");
}

// Toast Notification
function showToast(message) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

// Tasks
function renderTasks() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  state.tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item${task.done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.text} complete`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      renderTasks();
    });

    const span = document.createElement("span");
    span.textContent = task.text;

    const del = document.createElement("button");
    del.className = "task-delete";
    del.type = "button";
    del.textContent = "×";
    del.setAttribute("aria-label", `Delete ${task.text}`);
    del.addEventListener("click", () => {
      state.tasks = state.tasks.filter((t) => t.id !== task.id);
      renderTasks();
      showToast("Task removed");
    });

    li.append(checkbox, span, del);
    list.appendChild(li);
  });

  const completed = state.tasks.filter((t) => t.done).length;
  const remaining = state.tasks.length - completed;
  document.getElementById("completedTasksStat").textContent = `${completed} / ${state.tasks.length}`;
  document.getElementById("openTasksBadge").textContent = `${remaining} left`;
}

// Messages
function renderThreads() {
  const list = document.getElementById("threadList");
  list.innerHTML = "";

  let unreadCount = 0;
  state.threads.forEach((thread) => {
    if (thread.unread) unreadCount += 1;
    const btn = document.createElement("button");
    btn.className = `thread-btn${thread.id === state.activeThreadId ? " active" : ""}`;
    btn.type = "button";

    const top = document.createElement("div");
    top.className = "thread-top";
    top.textContent = thread.name;

    if (thread.unread) {
      const dot = document.createElement("span");
      dot.className = "status-dot";
      top.appendChild(dot);
    }

    const preview = document.createElement("div");
    preview.className = "thread-preview";
    preview.textContent = thread.messages[thread.messages.length - 1]?.text || "";

    btn.append(top, preview);
    btn.addEventListener("click", () => {
      state.activeThreadId = thread.id;
      thread.unread = false;
      renderThreads();
      renderChat();
    });

    list.appendChild(btn);
  });

  const badge = document.getElementById("unreadBadge");
  badge.textContent = unreadCount;
  badge.hidden = unreadCount === 0;
}

function renderChat() {
  const thread = state.threads.find((t) => t.id === state.activeThreadId);
  if (!thread) return;

  document.getElementById("activeChatName").textContent = thread.name;
  document.getElementById("activeChatRole").textContent = ` · ${thread.role}`;

  const container = document.getElementById("chatMessages");
  container.innerHTML = "";

  thread.messages.forEach((msg) => {
    const div = document.createElement("div");
    div.className = `bubble ${msg.from}`;
    div.textContent = msg.text;
    container.appendChild(div);
  });

  container.scrollTop = container.scrollHeight;
}

// Analytics Chart
function renderChart(range = "7d") {
  const chart = document.getElementById("barChart");
  chart.innerHTML = "";
  const items = state.chartData[range] || state.chartData["7d"];

  items.forEach((item) => {
    const col = document.createElement("div");
    col.className = "bar-col";

    const bar = document.createElement("div");
    bar.className = "bar-fill";
    bar.style.height = `${item.value}%`;
    bar.title = `${item.label}: ${item.value}%`;

    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = item.label;

    col.append(bar, label);
    chart.appendChild(col);
  });
}

// Command Palette
const commands = [
  { label: "Go to Overview", hint: "View", action: () => switchView("overview") },
  { label: "Go to Messages", hint: "View", action: () => switchView("messages") },
  { label: "Go to Analytics", hint: "View", action: () => switchView("analytics") },
  { label: "Go to Settings", hint: "View", action: () => switchView("settings") },
  {
    label: "Toggle Dark / Light Theme",
    hint: "Appearance",
    action: () => applyTheme(state.theme === "light" ? "dark" : "light")
  }
];

function openCommandPalette() {
  commandModal.hidden = false;
  commandModal.setAttribute("aria-hidden", "false");
  commandInput.value = "";
  renderCommands("");
  commandInput.focus();
}

function closeCommandPalette() {
  commandModal.hidden = true;
  commandModal.setAttribute("aria-hidden", "true");
}

function renderCommands(filter) {
  commandList.innerHTML = "";
  const q = filter.trim().toLowerCase();
  commands
    .filter((cmd) => cmd.label.toLowerCase().includes(q))
    .forEach((cmd) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "command-item";

      const label = document.createElement("span");
      label.textContent = cmd.label;
      const hint = document.createElement("span");
      hint.className = "muted";
      hint.textContent = cmd.hint;

      btn.append(label, hint);
      btn.addEventListener("click", () => {
        cmd.action();
        closeCommandPalette();
      });
      li.appendChild(btn);
      commandList.appendChild(li);
    });
}

// Event Listeners
document.querySelectorAll(".nav-item, [data-jump]").forEach((btn) => {
  btn.addEventListener("click", () => {
    switchView(btn.dataset.view || btn.dataset.jump);
  });
});

document.getElementById("openSidebarBtn").addEventListener("click", openSidebar);
document.getElementById("closeSidebarBtn").addEventListener("click", closeSidebar);
sidebarBackdrop.addEventListener("click", closeSidebar);

document.getElementById("themeToggleBtn").addEventListener("click", () => {
  applyTheme(state.theme === "light" ? "dark" : "light");
});

document.getElementById("newActionBtn").addEventListener("click", () => {
  switchView("overview");
  document.getElementById("taskInput").focus();
});

document.getElementById("taskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("taskInput");
  const text = input.value.trim();
  if (!text) return;
  state.tasks.unshift({ id: Date.now(), text, done: false });
  input.value = "";
  renderTasks();
  showToast("Task added");
});

document.getElementById("chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;

  const thread = state.threads.find((t) => t.id === state.activeThreadId);
  if (!thread) return;

  thread.messages.push({ from: "me", text });
  thread.unread = false;
  input.value = "";
  renderThreads();
  renderChat();
});

document.querySelectorAll(".seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderChart(btn.dataset.range);
  });
});

document.querySelectorAll(".swatch").forEach((btn) => {
  btn.addEventListener("click", () => applyAccent(btn.dataset.accent));
});

document.getElementById("settingsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("displayNameInput").value.trim() || "Workspace Owner";
  document.getElementById("sidebarUserName").textContent = name;
  const compact = document.getElementById("compactToggle").checked;
  document.body.classList.toggle("compact", compact);
  showToast("Preferences saved");
});

document.getElementById("commandPaletteBtn").addEventListener("click", openCommandPalette);
document.getElementById("closeCommandBtn").addEventListener("click", closeCommandPalette);
commandModal.addEventListener("click", (e) => {
  if (e.target === commandModal) closeCommandPalette();
});
commandInput.addEventListener("input", () => renderCommands(commandInput.value));

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (commandModal.hidden) openCommandPalette();
    else closeCommandPalette();
  } else if (e.key === "Escape" && !commandModal.hidden) {
    closeCommandPalette();
  }
});

// Initialize
applyTheme(state.theme);
applyAccent(state.accent);
renderTasks();
renderThreads();
renderChat();
renderChart("7d");
