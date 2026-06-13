import { useState } from "react";

interface Task {
  id: string;
  text: string;
  completed: boolean;
  addedAt: string;
  completedAt: string | null;
}

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const pendingTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  const addTask = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const newTask: Task = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      text: trimmed,
      completed: false,
      addedAt: new Date().toISOString(),
      completedAt: null,
    };

    setTasks((prev) => [...prev, newTask]);
    setInput("");
  };

  const toggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              completedAt: !task.completed ? new Date().toISOString() : null,
            }
          : task
      )
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditText("");
    }
  };

  const startEditing = (task: Task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const trimmed = editText.trim();
    if (!trimmed) return;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === editingId ? { ...task, text: trimmed } : task
      )
    );
    setEditingId(null);
    setEditText("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (editingId) saveEdit();
      else addTask();
    }
    if (e.key === "Escape" && editingId) cancelEdit();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-zinc-900 to-slate-950 text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              ✓
            </div>
            <h1 className="text-5xl font-semibold tracking-tighter">Daily Tasks</h1>
          </div>
          <p className="text-zinc-400">Stay organized. Get things done.</p>
        </div>

        {/* Add Task */}
        <div className="flex gap-3 mb-12">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What needs to be done?"
            className="flex-1 px-6 py-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-lg placeholder:text-zinc-500 focus:outline-none focus:border-emerald-600 transition"
          />
          <button
            onClick={addTask}
            className="px-9 py-4 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 rounded-2xl font-semibold transition-all disabled:opacity-50"
            disabled={!input.trim()}
          >
            Add Task
          </button>
        </div>

        {/* Stats */}
        <div className="flex gap-4 mb-8 text-sm">
          <div className="px-5 py-2 bg-zinc-900 rounded-full border border-zinc-800">
            <span className="text-emerald-400 font-medium">{pendingTasks.length}</span>{" "}
            pending
          </div>
          <div className="px-5 py-2 bg-zinc-900 rounded-full border border-zinc-800">
            <span className="text-emerald-400 font-medium">{completedTasks.length}</span>{" "}
            completed
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4 px-1">
            <div className="text-emerald-400 text-sm font-medium tracking-widest">PENDING</div>
            <div className="flex-1 h-px bg-zinc-800" />
          </div>

          {pendingTasks.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 bg-zinc-900/50 rounded-3xl border border-zinc-800">
              All clear! Add a task above.
            </div>
          ) : (
            <div className="space-y-2">
              {pendingTasks.map((task) => (
                <div
                  key={task.id}
                  className="group flex items-center gap-4 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl px-5 py-4 transition"
                >
                  <button
                    onClick={() => toggleComplete(task.id)}
                    className="w-6 h-6 rounded-full border-2 border-zinc-600 hover:border-emerald-500 flex-shrink-0 transition"
                  />

                  {editingId === task.id ? (
                    <input
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onBlur={saveEdit}
                      className="flex-1 bg-zinc-950 px-3 py-1 rounded-lg border border-emerald-600 text-lg focus:outline-none"
                      autoFocus
                    />
                  ) : (
                    <div
                      onClick={() => startEditing(task)}
                      className="flex-1 text-lg cursor-text select-none"
                    >
                      {task.text}
                    </div>
                  )}

                  <div className="text-xs text-zinc-500 tabular-nums whitespace-nowrap">
                    {formatDateTime(task.addedAt)}
                  </div>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 px-2 py-1 transition"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Completed Tasks */}
        <div>
          <div className="flex items-center gap-3 mb-4 px-1">
            <div className="text-emerald-400 text-sm font-medium tracking-widest">COMPLETED</div>
            <div className="flex-1 h-px bg-zinc-800" />
          </div>

          {completedTasks.length === 0 ? (
            <div className="text-center py-10 text-zinc-500 bg-zinc-900/50 rounded-3xl border border-zinc-800">
              Completed tasks will appear here
            </div>
          ) : (
            <div className="space-y-2">
              {completedTasks.map((task) => (
                <div
                  key={task.id}
                  className="group flex items-center gap-4 bg-zinc-900/70 border border-zinc-800 rounded-2xl px-5 py-4 transition"
                >
                  <button
                    onClick={() => toggleComplete(task.id)}
                    className="w-6 h-6 rounded-full bg-emerald-600 flex-shrink-0 flex items-center justify-center text-sm"
                  >
                    ✓
                  </button>

                  {editingId === task.id ? (
                    <input
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onBlur={saveEdit}
                      className="flex-1 bg-zinc-950 px-3 py-1 rounded-lg border border-emerald-600 text-lg focus:outline-none"
                      autoFocus
                    />
                  ) : (
                    <div
                      onClick={() => startEditing(task)}
                      className="flex-1 text-lg text-zinc-400 line-through cursor-text"
                    >
                      {task.text}
                    </div>
                  )}

                  <div className="text-xs text-zinc-500 tabular-nums whitespace-nowrap">
                    {task.completedAt && formatDateTime(task.completedAt)}
                  </div>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 px-2 py-1 transition"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {tasks.length > 0 && (
          <div className="mt-12 text-center">
            <button
              onClick={() => {
                if (confirm("Clear all tasks?")) setTasks([]);
              }}
              className="text-sm text-zinc-500 hover:text-zinc-400 underline underline-offset-4"
            >
              Clear all tasks
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
