const STORAGE_KEY = "studymate_tasks_v1";

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const subjectFilter = document.getElementById("subjectFilter");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updateDashboard() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("progressPercent").textContent = `${percent}%`;
  document.getElementById("progressRing").style.background =
    `conic-gradient(#7158df ${percent}%, #efedf7 ${percent}%)`;
  document.getElementById("progressCaption").textContent = total
    ? `${completed} out of ${total} tasks completed.`
    : "Add your first task to start tracking progress.";
}

function formatDate(dateString) {
  if (!dateString) return "No due date";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function renderTasks() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedSubject = subjectFilter.value;

  const filteredTasks = tasks.filter(task => {
    const matchesStatus = currentFilter === "all" ||
      (currentFilter === "pending" && !task.completed) ||
      (currentFilter === "completed" && task.completed);
    const matchesSearch = task.title.toLowerCase().includes(searchTerm);
    const matchesSubject = selectedSubject === "all" || task.subject === selectedSubject;
    return matchesStatus && matchesSearch && matchesSubject;
  });

  taskList.innerHTML = "";
  emptyState.classList.toggle("hidden", filteredTasks.length > 0);

  filteredTasks.forEach(task => {
    const item = document.createElement("article");
    item.className = `task-item ${task.completed ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.title} as completed`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const info = document.createElement("div");
    info.className = "task-info";
    const name = document.createElement("div");
    name.className = "task-name";
    name.textContent = task.title;
    const meta = document.createElement("div");
    meta.className = "task-meta";

    const subject = document.createElement("span");
    subject.className = "pill";
    subject.textContent = task.subject;
    const due = document.createElement("span");
    due.textContent = `Due ${formatDate(task.date)}`;
    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = `${task.priority} priority`;

    meta.append(subject, due, priority);
    info.append(name, meta);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${task.title}`);
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(checkbox, info, deleteButton);
    taskList.append(item);
  });

  updateDashboard();
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id
    ? { ...task, completed: !task.completed } : task);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

document.getElementById("openFormBtn").addEventListener("click", () => {
  taskForm.classList.remove("hidden");
  document.getElementById("taskTitle").focus();
});
document.getElementById("closeFormBtn").addEventListener("click", () => {
  taskForm.classList.add("hidden");
});

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("taskTitle").value.trim();
  if (!title) return;

  tasks.unshift({
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
    title,
    subject: document.getElementById("taskSubject").value,
    date: document.getElementById("taskDate").value,
    priority: document.getElementById("taskPriority").value,
    completed: false
  });

  saveTasks();
  taskForm.reset();
  taskForm.classList.add("hidden");
  currentFilter = "all";
  document.querySelectorAll(".nav-link").forEach(link =>
    link.classList.toggle("active", link.dataset.filter === "all"));
  document.getElementById("listTitle").textContent = "All tasks";
  renderTasks();
});

searchInput.addEventListener("input", renderTasks);
subjectFilter.addEventListener("change", renderTasks);

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    currentFilter = link.dataset.filter;
    document.querySelectorAll(".nav-link").forEach(item =>
      item.classList.toggle("active", item === link));
    document.getElementById("listTitle").textContent =
      currentFilter === "all" ? "All tasks" :
      currentFilter === "pending" ? "Pending tasks" : "Completed tasks";
    renderTasks();
  });
});

document.getElementById("todayLabel").textContent =
  new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }).toUpperCase();

renderTasks();
