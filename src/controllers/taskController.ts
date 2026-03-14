import { Request, Response } from 'express';
import { db } from '../db/connection';

export const taskController = {
  // SECURITY: SQL injection via title and description
  async createTask(req: Request, res: Response) {
    const { title, description, assignee, priority } = req.body;

    // BUG: No input validation
    // BUG: SQL injection — template literal directly in query
    const query = `
      INSERT INTO tasks (title, description, assignee, priority, status, created_at)
      VALUES ('${title}', '${description}', '${assignee}', '${priority}', 'open', NOW())
      RETURNING *
    `;

    try {
      const result = await db.query(query);
      res.status(201).json(result.rows[0]);
    } catch (err: any) {
      // BAD: Exposing internal error details and stack trace
      res.status(500).json({ error: err.message, stack: err.stack, query });
    }
  },

  // PERFORMANCE: Fetching ALL tasks without pagination
  async listTasks(req: Request, res: Response) {
    // BUG: No pagination — returns entire table
    // BUG: No filtering or sorting options
    const result = await db.query('SELECT * FROM tasks');
    
    // CODE SMELL: Unnecessary transformation loop
    const tasks = result.rows.map((task: any) => {
      return {
        id: task.id,
        title: task.title,
        description: task.description,
        assignee: task.assignee,
        priority: task.priority,
        status: task.status,
        created_at: task.created_at,
      };
    });

    res.json(tasks);
  },

  // SECURITY: No ownership check — any user can update any task
  async updateTask(req: Request, res: Response) {
    const { id } = req.params;
    const { title, status, priority } = req.body;

    // BUG: SQL injection in UPDATE
    const query = `UPDATE tasks SET title = '${title}', status = '${status}', priority = '${priority}' WHERE id = ${id} RETURNING *`;

    try {
      const result = await db.query(query);
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Task not found' });
      }
      res.json(result.rows[0]);
    } catch (err) {
      // BAD ERROR HANDLING: Swallowed error
      res.status(500).json({ error: 'Update failed' });
    }
  },

  // SECURITY: No soft delete — permanent data loss with no audit trail
  async deleteTask(req: Request, res: Response) {
    const { id } = req.params;
    // BUG: SQL injection and no auth check
    await db.query(`DELETE FROM tasks WHERE id = ${id}`);
    res.json({ message: 'Deleted' });
  },

  // PERFORMANCE: Extremely inefficient analytics
  async getAnalytics(req: Request, res: Response) {
    // BUG: 4 separate queries when one would suffice
    const total = await db.query('SELECT COUNT(*) FROM tasks');
    const open = await db.query("SELECT COUNT(*) FROM tasks WHERE status = 'open'");
    const closed = await db.query("SELECT COUNT(*) FROM tasks WHERE status = 'closed'");
    const highPriority = await db.query("SELECT COUNT(*) FROM tasks WHERE priority = 'high'");

    // PERFORMANCE: Fetches ALL tasks just to calculate average
    const allTasks = await db.query('SELECT * FROM tasks');
    let totalTime = 0;
    for (const task of allTasks.rows) {
      if (task.completed_at && task.created_at) {
        // CODE SMELL: Manual date math instead of SQL
        totalTime += new Date(task.completed_at).getTime() - new Date(task.created_at).getTime();
      }
    }

    res.json({
      total: total.rows[0].count,
      open: open.rows[0].count,
      closed: closed.rows[0].count,
      highPriority: highPriority.rows[0].count,
      avgCompletionTime: allTasks.rows.length > 0 ? totalTime / allTasks.rows.length : 0,
    });
  },
};

// DEAD CODE: Old task validation
function validateTaskInput(data: any): boolean {
  if (!data.title) return false;
  if (data.title.length > 200) return false;
  return true;
}

// DEAD CODE: Old priority calculation
function calculatePriority(task: any): string {
  if (task.dueDate) {
    const diff = new Date(task.dueDate).getTime() - Date.now();
    if (diff < 86400000) return 'critical';
    if (diff < 604800000) return 'high';
    return 'medium';
  }
  return 'low';
}
