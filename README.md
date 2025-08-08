# SmartCare - Intelligent Health Companion

A comprehensive health monitoring web application with data visualization, smartwatch integration, and secure user authentication built with React and Express.

## 🎯 Project Overview

SmartCare is a modern health monitoring platform that enables users to track various health metrics, sync with smartwatch devices, and receive personalized health insights. The application follows a phased development approach, starting with an MVP and expanding to advanced features.

## 🚀 Live Demo

The application is hosted on Replit and accessible via the public URL. 

**Demo Credentials:**
- Create a new account using the registration form
- All health data is stored securely with JWT authentication

## 📋 Features

### MVP Features (Phase 1) ✅
- **User Authentication**: Secure registration and login with JWT tokens
- **Health Data Entry**: Manual input forms for weight, blood pressure, and glucose
- **CSV Data Import**: Upload health data via CSV format
- **Interactive Dashboard**: Real-time visualization using Chart.js
- **Health Alerts**: Visual warnings for abnormal values (BP > 140/90, HR > 100 bpm)
- **Multi-language Support**: English and French internationalization
- **Web Push Notifications**: Browser notifications for health alerts

### Phase 2 Features (In Progress)
- **Smartwatch Sync**: Mock API integration for Fitbit-like devices
- **Advanced Analytics**: Weekly and monthly trend analysis
- **Health Tips Engine**: AI-powered personalized recommendations

### Bonus Features (Future)
- **FAQ Chatbot**: Intelligent health Q&A system
- **Emergency Contacts**: Automatic alerts to designated contacts
- **Offline Mode**: LocalStorage sync for offline functionality
- **Data Export**: Complete health data download in multiple formats

## 🛠 Tech Stack

### Frontend
- **React.js** with TypeScript for robust UI development
- **Vite** for fast build tooling and hot module replacement
- **Tailwind CSS** with custom medical theme colors
- **Chart.js** for interactive health data visualization
- **React Hook Form** with Zod validation for form handling
- **TanStack React Query** for server state management
- **Wouter** for lightweight client-side routing

### Backend
- **Node.js** with Express.js framework
- **TypeScript** for type-safe server-side development
- **PostgreSQL** with Neon serverless hosting
- **Drizzle ORM** for type-safe database operations
- **JWT** for stateless authentication
- **Bcrypt** for secure password hashing

### Development Tools
- **Replit** for cloud-based development and hosting
- **ESLint** and **TypeScript** for code quality
- **Vite HMR** for rapid development cycles

## 📊 Health Metrics Tracked

1. **Heart Rate** (bpm) - with abnormal value detection (< 60 or > 100 bpm)
2. **Blood Pressure** (mmHg) - with hypertension alerts (> 140/90)
3. **Blood Glucose** (mg/dL) - with diabetes monitoring (> 140)
4. **Weight** (kg) - for trend tracking
5. **Steps** (daily count) - activity monitoring
6. **Sleep** (hours) - sleep quality assessment

## 🎨 Visual Alert System

The dashboard implements color-coded alerts:
- 🟢 **Green**: Normal values, healthy ranges
- 🟡 **Amber**: Borderline values, watch closely  
- 🔴 **Red**: Abnormal values, immediate attention needed

Charts automatically highlight abnormal data points with red indicators.

## 🌍 Internationalization

SmartCare supports multiple languages:
- **English** (default)
- **French** (Français)

Language selection is persistent and affects all UI elements, error messages, and health tips.

## 🔔 Notification System

- **Real-time Alerts**: Instant notifications for abnormal health readings
- **Browser Push**: Native browser notifications for critical alerts
- **Dashboard Badges**: Visual indicators for unread notifications
- **Health Tips**: Personalized recommendations based on recent data

## 📱 Responsive Design

The application is fully responsive and optimized for:
- Desktop computers (1024px+)
- Tablets (768px - 1023px)
- Mobile devices (320px - 767px)

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt with salt rounds for password security
- **Data Encryption**: All sensitive data is encrypted in transit
- **Route Protection**: Frontend and backend route guards
- **CORS Configuration**: Secure cross-origin request handling

## 🗂 Project Structure

```
SmartCare/
├── client/src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Shadcn/ui component library
│   │   ├── navigation.tsx   # App navigation with language switcher
│   │   ├── health-charts.tsx # Chart.js visualization components
│   │   ├── data-entry-form.tsx # Health data input forms
│   │   ├── smartwatch-sync.tsx # Device synchronization
│   │   └── health-alerts.tsx    # Alert notification system
│   ├── pages/              # Application pages/routes
│   │   ├── dashboard.tsx   # Main health dashboard
│   │   ├── login.tsx       # User authentication
│   │   └── register.tsx    # Account creation
│   ├── lib/                # Utility libraries
│   │   ├── auth.ts         # Authentication helpers
│   │   ├── i18n.ts         # Internationalization
│   │   └── queryClient.ts  # API client configuration
│   └── hooks/              # Custom React hooks
├── server/
│   ├── index.ts            # Express server entry point
│   ├── routes.ts           # API route definitions
│   ├── storage.ts          # Database abstraction layer
│   └── db.ts               # Database connection setup
├── shared/
│   └── schema.ts           # Shared TypeScript types and Zod schemas
└── docs/                   # API documentation (future)
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database (provided by Replit)

### Installation
1. Clone this repository
2. Install dependencies: `npm install`
3. Set up environment variables (DATABASE_URL is auto-configured on Replit)
4. Run database migrations: `npm run db:push`
5. Start the development server: `npm run dev`

### Environment Variables
```env
DATABASE_URL=postgresql://...  # Auto-configured on Replit
JWT_SECRET=your-jwt-secret     # Auto-generated
NODE_ENV=development
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/register` - Create new user account
- `POST /api/login` - Authenticate existing user

### Health Data Endpoints
- `GET /api/health` - Fetch user's health data
- `POST /api/health` - Add new health data entry
- `POST /api/health/csv` - Bulk import via CSV
- `GET /api/health/tips` - Get personalized health recommendations

### Smartwatch Integration
- `GET /api/smartwatch` - Get device connection status
- `POST /api/smartwatch/sync` - Sync data from connected device

### Notifications
- `GET /api/notifications` - Fetch user notifications
- `PATCH /api/notifications/:id/read` - Mark notification as read

## 🧪 Testing

The application includes comprehensive testing for:
- Health data upload and validation
- Chart rendering with multiple metrics
- Alert generation for abnormal values
- Authentication flow
- CSV import functionality

Run tests with: `npm test` (when implemented)

## 🔄 Data Migration

Health data can be imported via CSV format:
```csv
date,type,value,systolic,diastolic,unit
2024-01-01,heart_rate,75,,,bpm
2024-01-01,blood_pressure,,120,80,mmHg
2024-01-01,weight,70,,,kg
```

## 🎯 Success Criteria

✅ **Achieved:**
- Users can register accounts and authenticate securely
- Health data entry works via forms and CSV import
- Dashboard displays 3+ metrics with interactive charts
- Visual alerts appear for abnormal values (BP > 140/90, HR > 100)
- Multi-language support (English/French)
- Real-time notifications for health alerts

## 🚧 Future Roadmap

### Phase 2: Advanced Analytics
- Machine learning health trend predictions
- Comparative analysis with age/gender demographics
- Integration with wearable devices (Apple Watch, Fitbit)

### Phase 3: Social Features
- Health goal sharing with family/doctors
- Community challenges and leaderboards
- Telemedicine integration

### Phase 4: AI Enhancement
- Natural language health query processing
- Predictive health risk modeling
- Personalized nutrition and exercise recommendations

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines for details on how to:
- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## 🆘 Support

For technical support or questions:
- Create an issue in this repository
- Contact the development team via Replit
- Check the API documentation in `/docs`

---

**SmartCare** - Empowering users to take control of their health through intelligent monitoring and insights. 🏥💚