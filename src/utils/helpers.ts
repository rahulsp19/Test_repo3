// DEAD CODE: This entire file is unused

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function generateId(): string {
  // SECURITY: Not cryptographically secure
  return Math.random().toString(36).substring(2, 15);
}

// CODE SMELL: Copy-pasted validation functions with slight variations
export function validateEmail(email: string): boolean {
  return email.includes('@') && email.includes('.');
}

export function validateUsername(username: string): boolean {
  return username.length >= 3 && username.length <= 50;
}

export function validatePassword(password: string): boolean {
  // BUG: Only checks length — no complexity requirements
  return password.length >= 4;
}

// CODE SMELL: God function doing too many things
export function sanitizeAndFormatTask(task: any) {
  // validate
  if (!task.title) throw new Error('Title required');
  if (!task.priority) task.priority = 'low';

  // sanitize (but doesn't actually sanitize HTML)
  task.title = task.title.trim();
  task.description = task.description?.trim() || '';

  // format dates
  task.createdAt = new Date().toISOString();
  task.updatedAt = new Date().toISOString();

  // calculate slug
  task.slug = task.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  // add metadata
  task.version = 1;
  task.isArchived = false;
  task.tags = task.tags || [];

  return task;
}

// utility that recalculates on every call instead of caching
export function getBusinessDays(start: Date, end: Date): number {
  let count = 0;
  const current = new Date(start);
  while (current <= end) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) count++;
    current.setDate(current.getDate() + 1);
  }
  return count;
}
