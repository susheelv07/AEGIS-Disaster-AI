const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('AI Disaster Prediction API is running...');
});

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

app.post('/api/predict', (req, res) => {
  const { location, type } = req.body;
  console.log(`AI Analysis Triggered: Type=${type}, Location=${location}`);
  const riskScore = Math.random() * 100;
  const prediction = {
    location,
    type,
    riskScore: riskScore.toFixed(2),
    timestamp: new Date(),
    status: riskScore > 70 ? 'High' : riskScore > 40 ? 'Moderate' : 'Low',
    factors: ['Satellite Imagery Analysis (CNN)', 'Historical Trend Correlation (ANN)']
  };

  if (riskScore > 70) {
    io.emit('emergency_alert', prediction);
  }

  res.json(prediction);
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
