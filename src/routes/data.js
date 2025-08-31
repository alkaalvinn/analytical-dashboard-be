const express = require('express')
const { submitData, getData, getAnalytics } = require('../controllers/data/dataController')
const { protect } = require('../middleware/auth')

const router = express.Router()

// All routes require authentication
router.use(protect)

router.post('/submit', submitData)
router.get('/list', getData)
router.get('/analytics', getAnalytics)

module.exports = router
