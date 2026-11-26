const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const authRouter = require('./routes/auth.routes');
const interviewRouter = require('./routes/interview.routes');

const app = express();

const allowedOrigins = ['https://resumebuilder-frontend-12sc.onrender.com', 'http://localhost:5173'];

app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}))

/* using all the routes here */ 
app.use('/api/auth', authRouter);
app.use('/api/interview', interviewRouter);

module.exports = app;
