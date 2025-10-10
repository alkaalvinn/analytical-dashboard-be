# Analytics Dashboard Backend

Backend API untuk Analytical Dashboard dengan Node.js, Express, dan MongoDB.

## Features

- **Authentication & Authorization**: JWT-based authentication dengan role-based access control
- **Analytics API**: Comprehensive analytics endpoints untuk dashboard data
- **User Management**: CRUD operations untuk user management
- **Report Generation**: Automated report generation dengan scheduling
- **Real-time Updates**: Server-sent events untuk real-time dashboard updates
- **Security**: Helmet, CORS, rate limiting, dan input validation
- **Error Handling**: Centralized error handling dengan proper logging

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM untuk MongoDB
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Helmet** - Security headers
- **Morgan** - HTTP request logger
- **Compression** - Response compression

## Project Structure

```
src/
├── config/
│   └── database.js          # Database connection
├── controllers/
│   ├── analytics/
│   │   └── analyticsController.js
│   ├── auth/
│   │   └── authController.js
│   ├── dashboard/
│   │   └── dashboardController.js
│   ├── data/
│   │   └── dataController.js
│   ├── reports/
│   │   └── reportsController.js
│   └── users/
│       └── usersController.js
├── middleware/
│   ├── auth.js              # Authentication middleware
│   ├── errorHandler.js      # Error handling middleware
│   └── rateLimiter.js       # Rate limiting middleware
├── models/
│   ├── User.js              # User model
│   ├── Data.js              # Data model
│   └── Report.js            # Report model
├── routes/
│   ├── analytics.js         # Analytics routes
│   ├── auth.js              # Authentication routes
│   ├── dashboard.js         # Dashboard routes
│   ├── data.js              # Data routes
│   ├── reports.js           # Report routes
│   └── users.js             # User routes
├── utils/
│   └── seedData.js          # Database seeding
└── server.js                # Main server file
```

## Installation

1. Clone the repository
```bash
git clone <repository-url>
cd analytical-dashboard-be
```

2. Install dependencies
```bash
npm install
```

3. Create environment file
```bash
cp .env.example .env
```

4. Update environment variables di `.env` file:
```env
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://localhost:27017/analytics_dashboard
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000
```

5. Start the development server
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Analytics
- `GET /api/analytics/overview` - Get analytics overview
- `GET /api/analytics/users` - Get user analytics
- `GET /api/analytics/revenue` - Get revenue analytics
- `GET /api/analytics/performance` - Get performance metrics
- `GET /api/analytics/custom` - Get custom analytics
- `GET /api/analytics/export` - Export analytics data

### Dashboard
- `GET /api/dashboard/data` - Get dashboard data
- `GET /api/dashboard/widgets` - Get widget configuration
- `POST /api/dashboard/widgets` - Save widget configuration
- `GET /api/dashboard/realtime` - Get real-time updates
- `GET /api/dashboard/templates` - Get dashboard templates

### Reports
- `GET /api/reports` - Get all reports
- `POST /api/reports/generate` - Generate new report
- `GET /api/reports/:id` - Get report by ID
- `PUT /api/reports/:id` - Update report
- `DELETE /api/reports/:id` - Delete report
- `POST /api/reports/schedule` - Schedule report
- `GET /api/reports/:id/export` - Export report

### Users
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/:id` - Update user (admin only)
- `DELETE /api/users/:id` - Delete user (admin only)
- `GET /api/users/stats/overview` - Get user statistics
- `PUT /api/users/preferences` - Update user preferences

### Data
- `GET /api/data` - Get data dengan pagination
- `POST /api/data` - Create new data
- `GET /api/data/:id` - Get data by ID
- `PUT /api/data/:id` - Update data
- `DELETE /api/data/:id` - Delete data

## Authentication

API menggunakan JWT (JSON Web Tokens) untuk authentication. Include token di header:
```
Authorization: Bearer <token>
```

## Error Handling

Semua error responses memiliki format yang konsisten:
```json
{
  "success": false,
  "message": "Error description",
  "stack": "Error stack (development only)"
}
```

## Rate Limiting

- **General**: 100 requests per 15 menit per IP
- **Authentication**: 5 requests per 15 menit per IP
- **API**: 30 requests per menit per IP

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment mode | development |
| PORT | Server port | 3001 |
| MONGODB_URI | MongoDB connection string | - |
| JWT_SECRET | JWT secret key | - |
| JWT_EXPIRE | JWT expiration time | 7d |
| CORS_ORIGIN | CORS origin | http://localhost:3000 |

## Development

### Scripts
- `npm run dev` - Start development server dengan nodemon
- `npm start` - Start production server
- `npm run seed` - Seed database dengan sample data

### Database Seeding
```bash
npm run seed
```

## Production Deployment

1. Set environment variables
2. Install production dependencies
```bash
npm install --production
```
3. Start the server
```bash
npm start
```

## Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: Prevent DDoS attacks
- **Input Validation**: Validate semua input
- **Password Hashing**: Bcrypt untuk password hashing
- **JWT**: Secure authentication tokens

## Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push ke branch
5. Create Pull Request

## License

MIT License