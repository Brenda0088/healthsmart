import { useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getAuthHeaders } from "@/lib/auth";
import { t } from "@/lib/i18n";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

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

export default function HealthCharts() {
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

  // Process data for charts
  const processChartData = (type: string, days: number = 7) => {
    const filtered = healthData
      .filter(d => d.type === type)
      .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())
      .slice(-days);

    return {
      labels: filtered.map(d => new Date(d.recordedAt).toLocaleDateString()),
      data: filtered.map(d => parseFloat(d.value || '0')),
      systolic: filtered.map(d => d.systolic || 0),
      diastolic: filtered.map(d => d.diastolic || 0),
    };
  };

  const heartRateData = processChartData('heart_rate');
  const bloodPressureData = processChartData('blood_pressure');
  const stepsData = processChartData('steps');
  const sleepData = processChartData('sleep');

  // Check for abnormal values and add visual indicators
  const getHeartRateColor = (value: number) => {
    if (value > 100 || value < 60) return '#FF5722'; // Red for abnormal
    return '#1976D2'; // Blue for normal
  };

  const heartRateChartData = {
    labels: heartRateData.labels,
    datasets: [
      {
        label: t('dashboard.heartRate') + ' (bpm)',
        data: heartRateData.data,
        borderColor: '#1976D2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        pointBackgroundColor: heartRateData.data.map(value => getHeartRateColor(value)),
        pointBorderColor: heartRateData.data.map(value => getHeartRateColor(value)),
        pointRadius: 6,
        tension: 0.4,
      },
    ],
  };

  const bloodPressureChartData = {
    labels: bloodPressureData.labels,
    datasets: [
      {
        label: t('entry.systolic'),
        data: bloodPressureData.systolic,
        backgroundColor: bloodPressureData.systolic.map(sys => sys > 140 ? '#FF5722' : '#1976D2'),
      },
      {
        label: t('entry.diastolic'), 
        data: bloodPressureData.diastolic,
        backgroundColor: bloodPressureData.diastolic.map(dia => dia > 90 ? '#FF5722' : '#4CAF50'),
      },
    ],
  };

  const activityChartData = {
    labels: ['Steps Goal', 'Calories Goal', 'Active Minutes Goal'],
    datasets: [
      {
        data: [85, 70, 60],
        backgroundColor: ['#1976D2', '#4CAF50', '#FF5722'],
      },
    ],
  };

  const sleepChartData = {
    labels: sleepData.labels,
    datasets: [
      {
        label: 'Sleep Hours',
        data: sleepData.data,
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      },
    },
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Heart Rate Chart */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-semibold text-gray-900">
              {t('dashboard.heartRate')} Trends
            </CardTitle>
            <Select defaultValue="7d">
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 Days</SelectItem>
                <SelectItem value="30d">30 Days</SelectItem>
                <SelectItem value="90d">90 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            {heartRateData.data.length > 0 ? (
              <Line data={heartRateChartData} options={chartOptions} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <p>{t('dashboard.noData')}</p>
                {heartRateData.data.some(val => val > 100 || val < 60) && (
                  <Badge variant="destructive" className="mt-2">
                    Abnormal values detected!
                  </Badge>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Blood Pressure Chart */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-semibold text-gray-900">
              {t('dashboard.bloodPressure')}
            </CardTitle>
            <Select defaultValue="7d">
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 Days</SelectItem>
                <SelectItem value="30d">30 Days</SelectItem>
                <SelectItem value="90d">90 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            {bloodPressureData.systolic.some(v => v > 0) ? (
              <Bar data={bloodPressureChartData} options={barChartOptions} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <p>{t('dashboard.noData')}</p>
                {bloodPressureData.systolic.some(sys => sys > 140) || bloodPressureData.diastolic.some(dia => dia > 90) ? (
                  <Badge variant="destructive" className="mt-2">
                    High BP detected!
                  </Badge>
                ) : null}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Activity Chart */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-semibold text-gray-900">
              Daily Activity
            </CardTitle>
            <Button variant="ghost" size="sm" className="text-medical-blue">
              View Details
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <Doughnut data={activityChartData} options={doughnutOptions} />
          </div>
        </CardContent>
      </Card>

      {/* Sleep Quality Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            Sleep Quality
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 mb-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Last night:</span>
              <span className="text-sm font-medium text-gray-900">
                {sleepData.data.length > 0 
                  ? `${sleepData.data[sleepData.data.length - 1]}h` 
                  : "No data"
                }
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Sleep score:</span>
              <span className="text-sm font-medium text-success-green">
                {sleepData.data.length > 0 ? "85/100" : "No data"}
              </span>
            </div>
          </div>
          
          <div className="h-32">
            {sleepData.data.length > 0 ? (
              <Line data={sleepChartData} options={chartOptions} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No sleep data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
