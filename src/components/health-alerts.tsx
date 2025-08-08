import { useQuery } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, CheckCircle, Info } from "lucide-react";
import { getAuthHeaders } from "@/lib/auth";
import { t } from "@/lib/i18n";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'alert' | 'reminder' | 'tip';
  isRead: boolean;
  createdAt: string;
}

export default function HealthAlerts() {
  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ['/api/notifications'],
    queryFn: async () => {
      const response = await fetch('/api/notifications', {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch notifications');
      return response.json();
    },
  });

  const recentAlerts = notifications
    .filter(n => !n.isRead)
    .slice(0, 3);

  if (recentAlerts.length === 0) {
    return (
      <div className="mb-8">
        <Alert className="border-success-green bg-success-green/10">
          <CheckCircle className="h-4 w-4 text-success-green" />
          <AlertDescription className="text-success-green">
            {t('alert.systemsNormal')}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="mb-8 space-y-4">
      {recentAlerts.map((alert) => (
        <Alert
          key={alert.id}
          className={`${
            alert.type === 'alert' 
              ? 'border-warning-amber bg-warning-amber/10'
              : alert.type === 'tip'
              ? 'border-info-blue bg-info-blue/10'
              : 'border-success-green bg-success-green/10'
          }`}
        >
          {alert.type === 'alert' ? (
            <AlertTriangle className="h-4 w-4 text-warning-amber" />
          ) : alert.type === 'tip' ? (
            <Info className="h-4 w-4 text-info-blue" />
          ) : (
            <CheckCircle className="h-4 w-4 text-success-green" />
          )}
          <div>
            <h3 className={`text-sm font-medium ${
              alert.type === 'alert' 
                ? 'text-warning-amber'
                : alert.type === 'tip'
                ? 'text-info-blue'
                : 'text-success-green'
            }`}>
              {alert.title}
            </h3>
            <AlertDescription className="mt-2 text-gray-700">
              {alert.message}
            </AlertDescription>
          </div>
        </Alert>
      ))}
    </div>
  );
}
