const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = process.env.SECRET_KEY || 'your_secret_key';
const DB_FILE = path.join(__dirname, 'db.json');

app.use(cors());
app.use(express.json());

// Initialize DB if not exists
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], tasks: [] }, null, 2));
}

const readDB = () => JSON.parse(fs.readFileSync(DB_FILE));
const writeDB = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// Auth Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Auth Routes
app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    const db = readDB();
    if (db.users.find(u => u.username === username)) {
        return res.status(400).json({ message: 'User already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { id: Date.now(), username, password: hashedPassword };
    db.users.push(newUser);
    writeDB(db);
    res.status(201).json({ message: 'User registered' });
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const db = readDB();
    const user = db.users.find(u => u.username === username);
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(400).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY);
    res.json({ token, user: { id: user.id, username: user.username } });
});

// Task Routes
app.get('/api/tasks', authenticateToken, (req, res) => {
    const db = readDB();
    const userTasks = db.tasks.filter(t => t.userId === req.user.id);
    res.json(userTasks);
});

app.post('/api/tasks', authenticateToken, (req, res) => {
    const { title, description, status } = req.body;
    const db = readDB();
    const newTask = {
        id: Date.now(),
        userId: req.user.id,
        title,
        description: description || '',
        status: status || 'pending',
        createdAt: new Date().toISOString()
    };
    db.tasks.push(newTask);
    writeDB(db);
    res.status(201).json(newTask);
});

app.put('/api/tasks/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    const { title, description, status } = req.body;
    const db = readDB();
    const index = db.tasks.findIndex(t => t.id === parseInt(id) && t.userId === req.user.id);
    if (index === -1) return res.status(404).json({ message: 'Task not found' });

    db.tasks[index] = { ...db.tasks[index], title, description, status };
    writeDB(db);
    res.json(db.tasks[index]);
});

app.delete('/api/tasks/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    const db = readDB();
    db.tasks = db.tasks.filter(t => !(t.id === parseInt(id) && t.userId === req.user.id));
    writeDB(db);
    res.sendStatus(204);
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
