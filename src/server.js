const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const compression = require('compression')
require('dotenv').config()

const connectDB = require('./config/database')
const errorHandler = require('./middleware/errorHandler')

// Route imports
const authRoutes = require('./routes/auth')
const dataRoutes = require('./routes/data')
const analyticsRoutes = require('./routes/analytics')
const dashboardRoutes = require('./routes/dashboard')
const reportsRoutes = require('./routes/reports')
const usersRoutes = require('./routes/users')

// Connect to database
connectDB()

const app = express()

// Middleware
app.use(helmet())
app.use(compression())
app.use(morgan('combined'))
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/data', dataRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/reports', reportsRoutes)
app.use('/api/users', usersRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  })
})

// Error Handler
app.use(errorHandler)

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  })
})

const PORT = process.env.PORT || 3001

app.listen(PORT, () => {
  console.log(`��� Server running on port ${PORT}`)
  console.log(`��� Analytics Dashboard Backend`)
  console.log(`��� Environment: ${process.env.NODE_ENV}`)
})
