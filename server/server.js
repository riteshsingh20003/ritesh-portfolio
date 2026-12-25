require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const fs = require('fs/promises');
const path = require('path');
const app = express();
const PORT = Number(process.env.PORT || 4000);
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'messages.json');
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5500,http://127.0.0.1:5500')
  .split(',').map(v => v.trim()).filter(Boolean);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  return callback(new Error('Origin not allowed by CORS'));
}}));
app.use(express.json({ limit: '10kb' }));
app.use('/api/contact', rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'portfolio-contact-api' }));
app.post('/api/contact', async (req, res, next) => {
  try {
    const { name, email, message, website } = req.body || {};
    // Honeypot: silently accept bot submissions without processing them.
    if (website) return res.status(200).json({ message: 'Message received.' });
    const clean = {
      name: typeof name === 'string' ? name.trim() : '',
      email: typeof email === 'string' ? email.trim().toLowerCase() : '',
      message: typeof message === 'string' ? message.trim() : ''
    };
    if (clean.name.length < 2 || clean.name.length > 80) return res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email) || clean.email.length > 254) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (clean.message.length < 10 || clean.message.length > 4000) return res.status(400).json({ error: 'Message must be between 10 and 4000 characters.' });

    await fs.mkdir(DATA_DIR, { recursive: true });
    let messages = [];
    try { messages = JSON.parse(await fs.readFile(DATA_FILE, 'utf8')); } catch (err) { if (err.code !== 'ENOENT') throw err; }
    messages.push({ ...clean, receivedAt: new Date().toISOString() });
    await fs.writeFile(DATA_FILE, JSON.stringify(messages, null, 2), { mode: 0o600 });

    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.CONTACT_FROM) {
      const transporter = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_SECURE === 'true', auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
      await transporter.sendMail({ from: process.env.CONTACT_FROM, to: process.env.CONTACT_TO || 'riteshsingh20003@gmail.com', replyTo: clean.email, subject: `Portfolio enquiry from ${clean.name}`, text: `Name: ${clean.name}\nEmail: ${clean.email}\n\n${clean.message}` });
    }
    return res.status(201).json({ message: 'Message received successfully.' });
  } catch (error) { next(error); }
});
app.use((err, _req, res, _next) => {
  console.error(err.message);
  if (err.message === 'Origin not allowed by CORS') return res.status(403).json({ error: 'This website origin is not allowed.' });
  return res.status(500).json({ error: 'Something went wrong. Please email directly instead.' });
});
app.listen(PORT, () => console.log(`Portfolio API listening on port ${PORT}`));
