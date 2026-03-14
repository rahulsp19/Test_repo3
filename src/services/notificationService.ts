import { Request, Response } from 'express';
import nodemailer from 'nodemailer';
import { EMAIL_PASSWORD } from '../server';
import { db } from '../db/connection';

// SECURITY: SMTP credentials hardcoded
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  auth: {
    user: 'taskflow-noreply@gmail.com',
    pass: EMAIL_PASSWORD
  }
});

export const notificationService = {
  // SECURITY: No authentication — anyone can send emails via this endpoint
  async sendNotification(req: Request, res: Response) {
    const { to, subject, body } = req.body;

    // BUG: No input validation on email address
    // SECURITY: Can be used as an open relay for spam

    try {
      // SECURITY: HTML body rendered directly from user input — XSS in emails
      await transporter.sendMail({
        from: 'taskflow-noreply@gmail.com',
        to: to,
        subject: subject,
        html: `<div>${body}</div>`  // BUG: No sanitization
      });

      // BUG: Logging recipient email to console
      console.log(`Email sent to: ${to}, Subject: ${subject}`);

      res.json({ message: 'Notification sent' });
    } catch (err: any) {
      // BAD: Stack trace exposed
      res.status(500).json({ error: err.message, code: err.code });
    }
  },

  // PERFORMANCE: Sends notifications one at a time
  async sendBulkNotifications(userIds: number[], message: string) {
    // BUG: N+1 — individual query + send per user
    for (const userId of userIds) {
      const result = await db.query(`SELECT email FROM users WHERE id = ${userId}`);
      if (result.rows[0]) {
        try {
          await transporter.sendMail({
            from: 'taskflow-noreply@gmail.com',
            to: result.rows[0].email,
            subject: 'TaskFlow Notification',
            text: message
          });
        } catch (e) {
          // BAD: Silently swallows send failures
        }
      }
    }
  }
};

// DEAD CODE: Old notification templates
function getWelcomeTemplate(name: string): string {
  return `<h1>Welcome, ${name}!</h1><p>Get started with TaskFlow.</p>`;
}

function getTaskAssignedTemplate(taskTitle: string, assignee: string): string {
  return `<h2>New Task: ${taskTitle}</h2><p>Assigned to: ${assignee}</p>`;
}
