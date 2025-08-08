import { users, healthData, smartwatchData, notifications, type User, type InsertUser, type HealthData, type InsertHealthData, type SmartwatchData, type Notification, type InsertNotification } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  validateUser(email: string, password: string): Promise<User | null>;
  
  // Health data methods
  createHealthData(data: InsertHealthData & { userId: string }): Promise<HealthData>;
  getHealthDataByUser(userId: string, type?: string): Promise<HealthData[]>;
  getLatestHealthData(userId: string, type: string): Promise<HealthData | undefined>;
  
  // Smartwatch methods
  getSmartwatchByUser(userId: string): Promise<SmartwatchData | undefined>;
  updateSmartwatchSync(userId: string): Promise<void>;
  
  // Notification methods
  createNotification(notification: InsertNotification & { userId: string }): Promise<Notification>;
  getNotificationsByUser(userId: string): Promise<Notification[]>;
  markNotificationAsRead(notificationId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db
      .insert(users)
      .values({ ...insertUser, password: hashedPassword })
      .returning();
    return user;
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }

  async createHealthData(data: InsertHealthData & { userId: string }): Promise<HealthData> {
    const [healthRecord] = await db
      .insert(healthData)
      .values(data)
      .returning();
    return healthRecord;
  }

  async getHealthDataByUser(userId: string, type?: string): Promise<HealthData[]> {
    const whereClause = type 
      ? and(eq(healthData.userId, userId), eq(healthData.type, type))
      : eq(healthData.userId, userId);
      
    return await db
      .select()
      .from(healthData)
      .where(whereClause)
      .orderBy(desc(healthData.recordedAt));
  }

  async getLatestHealthData(userId: string, type: string): Promise<HealthData | undefined> {
    const [latest] = await db
      .select()
      .from(healthData)
      .where(and(eq(healthData.userId, userId), eq(healthData.type, type)))
      .orderBy(desc(healthData.recordedAt))
      .limit(1);
    return latest;
  }

  async getSmartwatchByUser(userId: string): Promise<SmartwatchData | undefined> {
    const [smartwatch] = await db
      .select()
      .from(smartwatchData)
      .where(eq(smartwatchData.userId, userId));
    return smartwatch;
  }

  async updateSmartwatchSync(userId: string): Promise<void> {
    // Create or update smartwatch record
    const existing = await this.getSmartwatchByUser(userId);
    if (existing) {
      await db
        .update(smartwatchData)
        .set({ lastSync: new Date() })
        .where(eq(smartwatchData.userId, userId));
    } else {
      await db
        .insert(smartwatchData)
        .values({
          userId,
          deviceName: "Fitbit Sense 2",
          batteryLevel: Math.floor(Math.random() * 100),
          isConnected: true,
        });
    }
  }

  async createNotification(notification: InsertNotification & { userId: string }): Promise<Notification> {
    const [notif] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return notif;
  }

  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId));
  }
}

export const storage = new DatabaseStorage();
