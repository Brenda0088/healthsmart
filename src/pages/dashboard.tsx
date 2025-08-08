import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import HealthAlerts from "@/components/health-alerts";
import DataEntryForm from "@/components/data-entry-form";
import SmartwatchSync from "@/components/smartwatch-sync";
import HealthCharts from "@/components/health-charts";
import HealthInsights from "@/components/health-insights";
import HealthStreaks from "@/components/health-streaks";
import HealthGoals from "@/components/health-goals";
import HealthWeather from "@/components/health-weather";
import QuickActions from "@/components/quick-actions";
import HealthLeaderboard from "@/components/health-leaderboard";
import DoctorLink from "@/components/doctor-link";
import AppointmentNotifications from "@/components/appointment-notifications";
import { getAuthHeaders } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { Heart, Activity, Moon, Weight, TrendingUp, TrendingDown, Lightbulb } from "lucide-react";

interface HealthData {
  id: string;
  type: string;
  value: string;
  systolic?: number;
  diastolic?: number;
  unit: string;
  recordedAt: string;
  source: string;
}

interface HealthTip {
  icon: string;
  title: string;
  message: string;
  type: string;
}

export default function Dashboard() {
  const { data: healthData = [] } = useQuery<HealthData[]>({
    queryKey: ['/api/health'],
    queryFn: async () => {
      const response = await fetch('/api/health', {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch health data');
      return response.json();
    },
  });

  const { data: healthTips = [] } = useQuery<HealthTip[]>({
    queryKey: ['/api/health/tips'],
    queryFn: async () => {
      const response = await fetch('/api/health/tips', {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch health tips');
      return response.json();
    },
  });

  // Get latest values for quick stats
  const getLatestValue = (type: string) => {
    const filtered = healthData
      .filter(d => d.type === type)
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime());
    return filtered[0];
  };

  const latestHeartRate = getLatestValue('heart_rate');
  const latestSteps = getLatestValue('steps');
  const latestSleep = getLatestValue('sleep');
  const latestWeight = getLatestValue('weight');

  // Calculate trends (simplified)
  const getTrend = (type: string) => {
    const recent = healthData
      .filter(d => d.type === type)
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
      .slice(0, 2);
    
    if (recent.length < 2) return null;
    
    const current = parseFloat(recent[0].value || '0');
    const previous = parseFloat(recent[1].value || '0');
    const change = ((current - previous) / previous) * 100;
    
    return {
      change: Math.abs(change).toFixed(1),
      isPositive: change > 0,
    };
  };

  const stepsTrend = getTrend('steps');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <HealthAlerts />

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Heart className="text-error-red h-8 w-8" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{t('dashboard.heartRate')}</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {latestHeartRate?.value || '--'}
                  </p>
                  <p className="text-sm text-gray-500">{t('common.bpm')}</p>
                  {latestHeartRate?.value && (parseInt(latestHeartRate.value) > 100 || parseInt(latestHeartRate.value) < 60) && (
                    <Badge className="mt-1 bg-red-100 text-red-800 text-xs">Alert</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Activity className="text-medical-blue h-8 w-8" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{t('dashboard.steps')}</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {latestSteps?.value ? parseInt(latestSteps.value).toLocaleString() : '--'}
                  </p>
                  {stepsTrend && (
                    <div className="flex items-center">
                      {stepsTrend.isPositive ? (
                        <TrendingUp className="h-3 w-3 text-success-green mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-error-red mr-1" />
                      )}
                      <p className={`text-sm ${stepsTrend.isPositive ? 'text-success-green' : 'text-error-red'}`}>
                        {stepsTrend.change}% vs yesterday
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Moon className="text-medical-blue h-8 w-8" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{t('dashboard.sleep')}</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {latestSleep?.value ? `${latestSleep.value}h` : '--'}
                  </p>
                  <p className="text-sm text-success-green">Good quality</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Weight className="text-health-green h-8 w-8" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{t('dashboard.weight')}</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {latestWeight?.value || '--'}
                  </p>
                  <p className="text-sm text-gray-500">{t('common.kg')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Data Entry, Smartwatch Sync, and Weather */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <DataEntryForm />
          <SmartwatchSync />
          <HealthWeather />
        </div>

        {/* Health Charts */}
        <HealthCharts />

        {/* AI Health Insights */}
        <HealthInsights />

        {/* Health Streaks */}
        <HealthStreaks />

        {/* Health Goals */}
        <HealthGoals />

        {/* Quick Actions and Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <QuickActions />
          <HealthLeaderboard />
        </div>
        
        {/* Doctor Link and Appointment Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <DoctorLink />
          <AppointmentNotifications />
        </div>

        {/* Health Tips */}
        {healthTips.length > 0 && (
          <Card className="mb-8">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Lightbulb className="text-warning-amber h-5 w-5 mr-2" />
                {t('dashboard.healthTips')}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {healthTips.map((tip, index) => (
                  <div key={index} className={`rounded-lg p-4 ${
                    tip.type === 'activity' ? 'bg-blue-50' :
                    tip.type === 'health' ? 'bg-yellow-50' :
                    tip.type === 'sleep' ? 'bg-green-50' : 'bg-gray-50'
                  }`}>
                    <div className="flex items-start">
                      <i className={`${tip.icon} ${
                        tip.type === 'activity' ? 'text-medical-blue' :
                        tip.type === 'health' ? 'text-warning-amber' :
                        tip.type === 'sleep' ? 'text-health-green' : 'text-gray-600'
                      } text-lg mr-3 mt-1`}></i>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">{tip.title}</h4>
                        <p className="text-sm text-gray-600">{tip.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Activity */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('dashboard.recentActivity')}</h3>
            
            <div className="flow-root">
              <ul className="-mb-8">
                {healthData.slice(0, 5).map((activity, index) => (
                  <li key={activity.id}>
                    <div className="relative pb-8">
                      {index !== healthData.slice(0, 5).length - 1 && (
                        <div className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200"></div>
                      )}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                            activity.source === 'smartwatch' ? 'bg-health-green' : 
                            activity.type === 'blood_pressure' ? 'bg-warning-amber' : 'bg-medical-blue'
                          }`}>
                            {activity.source === 'smartwatch' ? (
                              <Activity className="text-white h-3 w-3" />
                            ) : activity.type === 'blood_pressure' ? (
                              <Heart className="text-white h-3 w-3" />
                            ) : (
                              <TrendingUp className="text-white h-3 w-3" />
                            )}
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                          <div>
                            <p className="text-sm text-gray-900">
                              Added {activity.type.replace('_', ' ')} {' '}
                              {activity.type === 'blood_pressure' 
                                ? `${activity.systolic}/${activity.diastolic} ${activity.unit}`
                                : `${activity.value} ${activity.unit}`
                              }
                            </p>
                          </div>
                          <div className="whitespace-nowrap text-right text-sm text-gray-500">
                            <time>
                              {new Date(activity.recordedAt).toLocaleString()}
                            </time>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
