import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import jwt from "jsonwebtoken";
import { insertUserSchema, insertHealthDataSchema } from "@shared/schema";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Auth middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = await storage.getUser(decoded.userId);
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Auth routes
  app.post("/api/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      
      const user = await storage.createUser(userData);
      const token = jwt.sign({ userId: user.id }, JWT_SECRET);
      
      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName
        }, 
        token 
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid data", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password required" });
      }
      
      const user = await storage.validateUser(email, password);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const token = jwt.sign({ userId: user.id }, JWT_SECRET);
      
      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName
        }, 
        token 
      });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Protected routes
  app.use("/api/health", authenticateToken);
  app.use("/api/smartwatch", authenticateToken);
  app.use("/api/notifications", authenticateToken);

  // Health data routes
  app.post("/api/health", async (req: any, res) => {
    try {
      const healthDataInput = insertHealthDataSchema.parse(req.body);
      const healthRecord = await storage.createHealthData({
        ...healthDataInput,
        userId: req.user.id,
      });
      
      // Create alert if needed
      await checkAndCreateHealthAlert(req.user.id, healthRecord);
      
      res.json(healthRecord);
    } catch (error) {
      res.status(400).json({ message: "Invalid health data", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // CSV upload route
  app.post("/api/health/csv", async (req: any, res) => {
    try {
      // For demo purposes, we'll parse a simple CSV format
      // In a real implementation, you'd use multer or similar for file uploads
      const csvData = req.body.csvData;
      
      if (!csvData) {
        return res.status(400).json({ message: "No CSV data provided" });
      }

      const lines = csvData.split('\n').slice(1); // Skip header
      const results = [];

      for (const line of lines) {
        if (!line.trim()) continue;
        
        const [date, type, value, systolic, diastolic, unit] = line.split(',');
        
        const healthRecord = await storage.createHealthData({
          userId: req.user.id,
          type: type.trim(),
          value: value ? value.trim() : undefined,
          systolic: systolic ? parseInt(systolic.trim()) : undefined,
          diastolic: diastolic ? parseInt(diastolic.trim()) : undefined,
          unit: unit ? unit.trim() : 'unit',
          source: 'csv'
        });

        await checkAndCreateHealthAlert(req.user.id, healthRecord);
        results.push(healthRecord);
      }

      res.json({ message: `Successfully imported ${results.length} records`, data: results });
    } catch (error) {
      res.status(400).json({ message: "CSV import failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.get("/api/health", async (req: any, res) => {
    try {
      const type = req.query.type as string;
      const healthRecords = await storage.getHealthDataByUser(req.user.id, type);
      res.json(healthRecords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch health data" });
    }
  });

  app.get("/api/health/latest/:type", async (req: any, res) => {
    try {
      const { type } = req.params;
      const latest = await storage.getLatestHealthData(req.user.id, type);
      res.json(latest || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch latest health data" });
    }
  });

  // Smartwatch routes
  app.get("/api/smartwatch", async (req: any, res) => {
    try {
      const smartwatch = await storage.getSmartwatchByUser(req.user.id);
      res.json(smartwatch || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch smartwatch data" });
    }
  });

  app.post("/api/smartwatch/sync", async (req: any, res) => {
    try {
      await storage.updateSmartwatchSync(req.user.id);
      
      // Generate mock smartwatch data
      const mockData = [
        {
          type: 'heart_rate',
          value: (60 + Math.random() * 40).toFixed(0),
          unit: 'bpm',
          source: 'smartwatch'
        },
        {
          type: 'steps',
          value: (8000 + Math.random() * 5000).toFixed(0),
          unit: 'steps',
          source: 'smartwatch'
        },
        {
          type: 'sleep',
          value: (6 + Math.random() * 3).toFixed(1),
          unit: 'hours',
          source: 'smartwatch'
        }
      ];

      // Save mock data
      for (const data of mockData) {
        await storage.createHealthData({
          ...data,
          userId: req.user.id,
        });
      }
      
      res.json({ message: "Sync successful", data: mockData });
    } catch (error) {
      res.status(500).json({ message: "Sync failed" });
    }
  });

  // Notifications routes
  app.get("/api/notifications", async (req: any, res) => {
    try {
      const notifications = await storage.getNotificationsByUser(req.user.id);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch("/api/notifications/:id/read", async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.markNotificationAsRead(id);
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update notification" });
    }
  });

  // Health tips route
  app.get("/api/health/tips", async (req: any, res) => {
    try {
      const tips = await generateHealthTips(req.user.id);
      res.json(tips);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate health tips" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper functions
async function checkAndCreateHealthAlert(userId: string, healthRecord: any) {
  let shouldAlert = false;
  let alertMessage = "";

  if (healthRecord.type === 'blood_pressure') {
    if (healthRecord.systolic > 140 || healthRecord.diastolic > 90) {
      shouldAlert = true;
      alertMessage = `Blood pressure reading (${healthRecord.systolic}/${healthRecord.diastolic}) is above normal range.`;
    }
  } else if (healthRecord.type === 'heart_rate') {
    const rate = parseFloat(healthRecord.value);
    if (rate > 100 || rate < 60) {
      shouldAlert = true;
      alertMessage = `Heart rate (${rate} bpm) is outside normal range.`;
    }
  } else if (healthRecord.type === 'glucose') {
    const glucose = parseFloat(healthRecord.value);
    if (glucose > 140) {
      shouldAlert = true;
      alertMessage = `Blood glucose level (${glucose} mg/dL) is elevated.`;
    }
  }

  if (shouldAlert) {
    await storage.createNotification({
      userId,
      title: "Health Alert",
      message: alertMessage,
      type: "alert",
    });
  }
}

async function generateHealthTips(userId: string) {
  const tips = [];
  
  // Get recent health data
  const recentSteps = await storage.getLatestHealthData(userId, 'steps');
  const recentBP = await storage.getLatestHealthData(userId, 'blood_pressure');
  const recentSleep = await storage.getLatestHealthData(userId, 'sleep');

  if (recentSteps && parseFloat(recentSteps.value || '0') < 8000) {
    tips.push({
      icon: 'fas fa-walking',
      title: 'Increase Daily Steps',
      message: 'Try to add 1,500 more steps daily. Consider taking the stairs or a short walk after meals.',
      type: 'activity'
    });
  }

  if (recentBP && (recentBP.systolic! > 135 || recentBP.diastolic! > 85)) {
    tips.push({
      icon: 'fas fa-tint',
      title: 'Monitor Blood Pressure',
      message: 'Your recent BP readings are elevated. Consider reducing sodium intake and scheduling a check-up.',
      type: 'health'
    });
  }

  if (recentSleep && parseFloat(recentSleep.value || '0') < 7) {
    tips.push({
      icon: 'fas fa-bed',
      title: 'Improve Sleep Schedule',
      message: 'Try maintaining a consistent bedtime routine and avoiding screens 1 hour before bed.',
      type: 'sleep'
    });
  }

  // Default tips if no specific conditions
  if (tips.length === 0) {
    tips.push({
      icon: 'fas fa-heart',
      title: 'Stay Active',
      message: 'Keep up the good work! Maintain your current activity level and stay hydrated.',
      type: 'general'
    });
  }

  return tips;
}
