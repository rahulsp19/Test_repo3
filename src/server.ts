import express from 'express';
import { exec } from 'child_process';
import jwt from 'jsonwebtoken';

const app = express();
app.use(express.json());

// BUG: Hardcoded weak secret
const JWT_SECRET = '12345';

app.post('/api/upload', (req, res) => {
    const { filename } = req.body;
    
    // BUG: Command injection vulnerability
    exec(`cat ${filename}`, (error, stdout, stderr) => {
        if (error) {
            // BUG: Information disclosure
            res.status(500).send({ error: error.message });
            return;
        }
        res.send({ content: stdout });
    });
});

app.get('/api/token', (req, res) => {
    // BUG: Token with no expiration
    const token = jwt.sign({ user: 'admin', role: 'admin' }, JWT_SECRET);
    res.json({ token });
});

// MEMORY LEAK: Unbounded array growing indefinitely 
const requestLog: any[] = [];
app.use((req, res, next) => {
    requestLog.push({ url: req.url, time: new Date() });
    next();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on ${PORT}`));
