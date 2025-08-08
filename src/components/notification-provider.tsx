import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { getAuthHeaders } from "@/lib/auth";

export default function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();

  useEffect(() => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Check for new notifications every 30 seconds
    const checkNotifications = async () => {
      try {
        const response = await fetch('/api/notifications', {
          headers: getAuthHeaders(),
        });
        
        if (response.ok) {
          const notifications = await response.json();
          const unreadAlerts = notifications.filter((n: any) => !n.isRead && n.type === 'alert');
          
          // Show browser notifications for new health alerts
          unreadAlerts.forEach((alert: any) => {
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(`SmartCare: ${alert.title}`, {
                body: alert.message,
                icon: '/favicon.ico',
                badge: '/favicon.ico',
              });
            }
            
            // Also show toast notification
            toast({
              title: alert.title,
              description: alert.message,
              variant: alert.type === 'alert' ? 'destructive' : 'default',
            });
          });
        }
      } catch (error) {
        console.error('Failed to check notifications:', error);
      }
    };

    // Check immediately and then every 30 seconds
    checkNotifications();
    const interval = setInterval(checkNotifications, 30000);

    return () => clearInterval(interval);
  }, [toast]);

  return <>{children}</>;
}