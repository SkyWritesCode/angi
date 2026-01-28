/* app.js — Task Manager (Vanilla JS + Tailwind + SortableJS)
   - FIXED board names (seeded once)
   - Tasks draggable
   - Task editor: name + DESCRIPTION + status
   - Saved in localStorage
*/

// ================= FIXED BOARD NAMES =================
const FIXED_BOARD_NAMES = [
  "Алтанзангилаа","Ангарагнаран","Бадмаараг","Бат-Учрал","Билгүүн","Дөлгөөн",
  "Муа","Оргил","Төгөлдөр","Төгс-Эрдэнэ","Төрмөнх","Тулга","Түвшин","Тэлмүүн",
  "Тэмүүжин.Б","Тэмүжин.Г","Тэмүлэн.Г","Тэмүүлэн.Д","Чингүүн.Б","Чингүүн.Э",
  "Шинэбаяр","Мөнх-Оргил","Эрмүүн.Б","Эрхэм"
];

// ================= CONSTANTS =================
const LS_KEY = "tm_fixed_boards_v1";

const DEFAULT_COLUMNS = [
  { id: "backlog", name: "Hw should you do" },
  { id: "in-progress", name: "In Progress" },
  { id: "review", name: "In Review" },
  { id: "done", name: "Completed" }
];

// ================= STATE =================
let boards = [];
let activeBoardId = null;
let selectedTaskId = null;

// ================= DOM =================
const el = {
  boardsList: document.getElementById("boardsList"),
  boardsCount: document.getElementById("boardsCount"),

  activeBoardLogo: document.getElementById("activeBoardLogo"),
  activeBoardName: document.getElementById("activeBoardName"),
  activeBoardMeta: document.getElementById("activeBoardMeta"),

  columnsWrap: document.getElementById("columnsWrap"),

  selectedBadge: document.getElementById("selectedBadge"),
  taskNameInput: document.getElementById("taskNameInput"),
  taskDescriptionInput: document.getElementById("taskDescriptionInput"),
  taskStatusSelect: document.getElementById("taskStatusSelect"),

  addTaskBtn: document.getElementById("addTaskBtn"),
};

// ================= HELPERS =================
const uid = () => crypto.randomUUID();

function save() {
  localStorage.setItem(
    LS_KEY,
    JSON.stringify({ boards, activeBoardId, selectedTaskId })
  );
}

function load() {
  const raw = localStorage.getItem(LS_KEY);
  if (!raw) return false;
  const data = JSON.parse(raw);
  boards = data.boards;
  activeBoardId = data.activeBoardId;
  selectedTaskId = data.selectedTaskId;
  return true;
}

function getBoard() {
  return boards.find(b => b.id === activeBoardId);
}

function getTask(board) {
  return board?.tasks.find(t => t.id === selectedTaskId) || null;
}

function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ================= SEED FIXED BOARDS =================
function seedBoards() {
  boards = FIXED_BOARD_NAMES.map(name => ({
    id: uid(),
    name,
    logo: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}`,
    columns: [...DEFAULT_COLUMNS],
    tasks: []
  }));

  activeBoardId = boards[0].id;
  selectedTaskId = null;
  save();
}

// ================= RENDER =================
function renderBoards() {
  el.boardsList.innerHTML = "";
  el.boardsCount.textContent = boards.length;

  boards.forEach(b => {
    const btn = document.createElement("button");
    btn.className =
      "w-full rounded-xl border px-3 py-2 text-left " +
      (b.id === activeBoardId
        ? "bg-slate-900 text-white"
        : "bg-white dark:bg-slate-900");

    btn.textContent = b.name;
    btn.onclick = () => {
      activeBoardId = b.id;
      selectedTaskId = null;
      save();
      render();
    };

    el.boardsList.appendChild(btn);
  });
}

function renderColumns() {
  const board = getBoard();
  el.columnsWrap.innerHTML = "";

  board.columns.forEach(col => {
    const colEl = document.createElement("div");
    colEl.className = "rounded-xl border p-3 bg-white dark:bg-slate-900";

    colEl.innerHTML = `
      <div class="font-semibold mb-2">${col.name}</div>
      <div class="space-y-2 task-list" data-col="${col.id}"></div>
    `;

    const list = colEl.querySelector(".task-list");

    board.tasks
      .filter(t => t.status === col.id)
      .forEach(t => {
        const card = document.createElement("div");
        card.className = "rounded-lg border p-2 cursor-pointer";
        card.innerHTML = `
          <div class="font-medium">${escapeHtml(t.title)}</div>
          ${t.description ? `<div class="text-xs text-slate-500">${escapeHtml(t.description)}</div>` : ""}
        `;
        card.onclick = () => {
          selectedTaskId = t.id;
          save();
          renderTaskPanel();
        };
        list.appendChild(card);
      });

    el.columnsWrap.appendChild(colEl);

    new Sortable(list, {
      group: "tasks",
      animation: 150,
      onEnd: evt => {
        const taskId = evt.item.__taskId || evt.item.dataset.id;
        const task = board.tasks.find(t => t.id === taskId);
        if (task) {
          task.status = col.id;
          save();
        }
      }
    });
  });
}

function renderTaskPanel() {
  const board = getBoard();
  const task = getTask(board);

  if (!task) {
    el.selectedBadge.textContent = "None selected";
    el.taskNameInput.value = "";
    el.taskDescriptionInput.value = "";
    el.taskNameInput.disabled = true;
    el.taskDescriptionInput.disabled = true;
    return;
  }

  el.selectedBadge.textContent = "Selected";
 வ
  el.taskNameInput.disabled = false;
  el.taskDescriptionInput.disabled = false;

  el.taskNameInput.value = task.title;
  el.taskDescriptionInput.value = task.description || "";
}

function render() {
  const board = getBoard();
  el.activeBoardName.textContent = board.name;
  el.activeBoardLogo.src = board.logo;
  el.activeBoardMeta.textContent = "Fixed board names";

  renderBoards();
  renderColumns();
  renderTaskPanel();
}

// ================= EVENTS =================
el.addTaskBtn.onclick = () => {
  const board = getBoard();
  const task = {
    id: uid(),
    title: "New task",
    description: "",
    status: "backlog"
  };
  board.tasks.push(task);
  selectedTaskId = task.id;
  save();
  render();
};

el.taskNameInput.oninput = () => {
  const task = getTask(getBoard());
  if (!task) return;
  task.title = el.taskNameInput.value;
  save();
  renderColumns();
};

el.taskDescriptionInput.oninput = () => {
  const task = getTask(getBoard());
  if (!task) return;
  task.description = el.taskDescriptionInput.value;
  save();
  renderColumns();
};

// ================= START =================
(function start() {
  if (!load()) seedBoards();
  render();
})();
