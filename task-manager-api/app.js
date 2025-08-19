// app.js (single-file Express Task Manager API)
// A simple task manager API built with Express.js

const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const Joi = require("joi");
const morgan = require("morgan");
const cors = require("cors");

const app = express();
const PORT = 3000;

//  Paths
const DATA_DIR = path.join(__dirname, "data");
const TASKS_FILE = path.join(DATA_DIR, "tasks.json");

//  Seed / Bootstrapping 
async function ensureDataFile() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.access(TASKS_FILE);
      // file exists; do nothing
    } catch {
      const now = new Date().toISOString();
      const seed = [
        {
          id: 1,
          title: "Complete Node.js assignment",
          description: "Build a task manager API using Express",
          status: "pending",
          priority: "high",
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 2,
          title: "Read REST best practices",
          description: "Review MDN HTTP methods and status codes",
          status: "in-progress",
          priority: "medium",
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 3,
          title: "Refactor code & add docs",
          description: "Write README and clean comments",
          status: "completed",
          priority: "low",
          createdAt: now,
          updatedAt: now,
        },
      ];
      await fs.writeFile(TASKS_FILE, JSON.stringify(seed, null, 2), "utf-8");
    }
  } catch (err) {
    console.error("Failed to ensure data file:", err);
    process.exit(1);
  }
}

//  File Helpers 
async function readTasks() {
  const raw = await fs.readFile(TASKS_FILE, "utf-8");
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function writeTasks(tasks) {
  await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2), "utf-8");
}

// Middleware 
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Validation 
const ALLOWED_STATUS = ["pending", "in-progress", "completed"];
const ALLOWED_PRIORITY = ["low", "medium", "high"];

const createSchema = Joi.object({
  title: Joi.string().trim().min(3).max(100).required(),
  description: Joi.string().trim().allow("").max(1000).default(""),
  status: Joi.string()
    .valid(...ALLOWED_STATUS)
    .default("pending"),
  priority: Joi.string()
    .valid(...ALLOWED_PRIORITY)
    .default("medium"),
}).options({ stripUnknown: true });

const updateSchema = Joi.object({
  title: Joi.string().trim().min(3).max(100),
  description: Joi.string().trim().allow("").max(1000),
  status: Joi.string().valid(...ALLOWED_STATUS),
  priority: Joi.string().valid(...ALLOWED_PRIORITY),
})
  .min(1)
  .options({ stripUnknown: true });

//  Health / Root 
app.get("/", (_req, res) => {
  res.send("Welcome to Task Manager API");
});

//  CRUD Endpoints 

// GET /api/tasks  (with optional filters: status, priority, search)
app.get("/api/tasks", async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    let tasks = await readTasks();

    if (status && ALLOWED_STATUS.includes(status)) {
      tasks = tasks.filter((t) => (t.status || "").toLowerCase() === status);
    }
    if (priority && ALLOWED_PRIORITY.includes(priority)) {
      tasks = tasks.filter(
        (t) => (t.priority || "").toLowerCase() === priority
      );
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      tasks = tasks.filter(
        (t) =>
          (t.title || "").toLowerCase().includes(q) ||
          (t.description || "").toLowerCase().includes(q)
      );
    }

    res.json({ count: tasks.length, data: tasks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to read tasks" });
  }
});

// GET /api/tasks/:id
app.get("/api/tasks/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const tasks = await readTasks();
    const task = tasks.find((t) => String(t.id) === String(id));
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to read task" });
  }
});

// POST /api/tasks
app.post("/api/tasks", async (req, res) => {
  try {
    const { error, value } = createSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const tasks = await readTasks();
    const now = new Date().toISOString();

    const newTask = {
      id: uuidv4(), // unique ID generation
      ...value,
      createdAt: now,
      updatedAt: now,
    };

    tasks.push(newTask);
    await writeTasks(tasks);
    res.status(201).json(newTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create task" });
  }
});

// PUT /api/tasks/:id  (partial allowed)
app.put("/api/tasks/:id", async (req, res) => {
  try {
    const { error, value } = updateSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const id = req.params.id;
    const tasks = await readTasks();
    const idx = tasks.findIndex((t) => String(t.id) === String(id));
    if (idx === -1) return res.status(404).json({ error: "Task not found" });

    const updated = {
      ...tasks[idx],
      ...value,
      updatedAt: new Date().toISOString(),
    };

    tasks[idx] = updated;
    await writeTasks(tasks);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update task" });
  }
});

// DELETE /api/tasks/:id
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const tasks = await readTasks();
    const idx = tasks.findIndex((t) => String(t.id) === String(id));
    if (idx === -1) return res.status(404).json({ error: "Task not found" });

    const [removed] = tasks.splice(idx, 1);
    await writeTasks(tasks);
    res.json({ message: "Task deleted", deleted: removed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

// ---------- Additional Features ----------

// 1) Filter & Search already implemented in GET /api/tasks

// 2) Task Statistics: GET /api/tasks/stats
app.get("/api/tasks/stats", async (_req, res) => {
  try {
    const tasks = await readTasks();
    const byStatus = {};
    const byPriority = {};
    for (const s of ALLOWED_STATUS) byStatus[s] = 0;
    for (const p of ALLOWED_PRIORITY) byPriority[p] = 0;

    tasks.forEach((t) => {
      const s = (t.status || "").toLowerCase();
      const p = (t.priority || "").toLowerCase();
      if (s in byStatus) byStatus[s]++;
      if (p in byPriority) byPriority[p]++;
    });

    res.json({
      total: tasks.length,
      byStatus,
      byPriority,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to compute stats" });
  }
});

// ---------- Start Server ----------
ensureDataFile().then(() => {
  app.listen(PORT, () => {
    console.log(` Server running at http://localhost:${PORT}`);
    console.log(" Root: GET /  |  API: /api/tasks");
  });
});
