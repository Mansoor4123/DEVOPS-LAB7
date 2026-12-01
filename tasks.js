const STATUSES = ["todo", "doing", "done"];
const PRIORITIES = ["low", "medium", "high"];

function createBoard() {
  let tasks = [];
  let nextId = 1;

  function find(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) throw new Error("Task not found");
    return task;
  }

  return {
    list: () => tasks,
    add(title, priority = "medium") {
      const clean = String(title || "").trim();
      if (!clean) throw new Error("Title is required");
      if (clean.length > 100) throw new Error("Title is too long");
      if (!PRIORITIES.includes(priority)) throw new Error("Invalid priority");
      const task = { id: nextId++, title: clean, priority, status: "todo" };
      tasks.push(task);
      return task;
    },
    move(id, status) {
      if (!STATUSES.includes(status)) throw new Error("Invalid status");
      const task = find(id);
      task.status = status;
      return task;
    },
    remove(id) {
      find(id);
      tasks = tasks.filter((t) => t.id !== id);
    },
  };
}

module.exports = createBoard;
