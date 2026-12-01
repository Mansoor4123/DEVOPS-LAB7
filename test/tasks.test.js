const test = require("node:test");
const assert = require("node:assert");
const createBoard = require("../tasks");

test("adds a new task to To Do", () => {
  const task = createBoard().add("Learn Jenkins");
  assert.strictEqual(task.status, "todo");
  assert.strictEqual(task.priority, "medium");
});

test("rejects an empty title", () => {
  assert.throws(() => createBoard().add("   "), /Title is required/);
});

test("moves a task to Done", () => {
  const board = createBoard();
  const { id } = board.add("Write pipeline");
  assert.strictEqual(board.move(id, "done").status, "done");
});

test("rejects an invalid status", () => {
  const board = createBoard();
  const { id } = board.add("Write pipeline");
  assert.throws(() => board.move(id, "finished"), /Invalid status/);
});

test("deletes a task", () => {
  const board = createBoard();
  const { id } = board.add("Temporary");
  board.remove(id);
  assert.strictEqual(board.list().length, 0);
});
