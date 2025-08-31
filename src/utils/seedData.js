const mongoose = require('mongoose')
require('dotenv').config()
const User = require('../models/User')
const Data = require('../models/Data')

const connectDB = require('../config/database')

const seedData = async () => {
  try {
    await connectDB()
    
    // Clear existing data
    await User.deleteMany({})
    await Data.deleteMany({})
    
    // Create demo user
    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@example.com',
      password: 'password123',
      role: 'admin'
    })

    // Create sample data
    const sampleData = []
    const categories = ['sales', 'marketing', 'finance', 'operations']
    
    for (let i = 0; i < 100; i++) {
      const randomDate = new Date()
      randomDate.setDate(randomDate.getDate() - Math.floor(Math.random() * 90))
      
      sampleData.push({
        userId: demoUser._id,
        category: categories[Math.floor(Math.random() * categories.length)],
        title: `Sample Data ${i + 1}`,
        value: Math.floor(Math.random() * 10000) + 1000,
        date: randomDate,
        metadata: {
          source: 'seed',
          region: ['US', 'EU', 'ASIA'][Math.floor(Math.random() * 3)]
        }
      })
    }

    await Data.insertMany(sampleData)
    
    console.log('âœ… Database seeded successfully')
    console.log(`í±¤ Demo User: demo@example.com / password123`)
    process.exit(0)
  } catch (error) {
    console.error('âŒ Seeding failed:', error)
    process.exit(1)
  }
}

seedData()
