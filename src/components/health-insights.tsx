import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getAuthHeaders } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { Brain, Target, TrendingUp, Award, Zap, Heart } from "lucide-react";

export default function HealthInsights() {
  const { data: healthData = [] } = useQuery({
    queryKey: ['/api/health'],
    queryFn: async () => {
      const response = await fetch('/api/health', {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch health data');
      return response.json();
    },
  });

  // Calculate health insights
  const calculateHealthScore = () => {
    if (healthData.length === 0) return 0;
    
    let score = 100;
    const recentData = healthData.slice(0, 10);
    
    // Check heart rate
    const heartRateData = recentData.filter((d: any) => d.type === 'heart_rate');
    const avgHeartRate = heartRateData.reduce((sum: number, d: any) => sum + parseFloat(d.value), 0) / heartRateData.length;
    if (avgHeartRate > 100 || avgHeartRate < 60) score -= 20;
    
    // Check blood pressure
    const bpData = recentData.filter((d: any) => d.type === 'blood_pressure');
    const avgSystolic = bpData.reduce((sum: number, d: any) => sum + d.systolic, 0) / bpData.length;
    if (avgSystolic > 140) score -= 25;
    
    // Check activity levels
    const stepsData = recentData.filter((d: any) => d.type === 'steps');
    const avgSteps = stepsData.reduce((sum: number, d: any) => sum + parseFloat(d.value), 0) / stepsData.length;
    if (avgSteps < 8000) score -= 15;
    
    return Math.max(0, Math.round(score));
  };

  const getHealthGrade = (score: number) => {
    if (score >= 90) return { grade: 'A+', color: 'text-green-600', bg: 'bg-green-100' };
    if (score >= 80) return { grade: 'A', color: 'text-green-600', bg: 'bg-green-100' };
    if (score >= 70) return { grade: 'B+', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (score >= 60) return { grade: 'B', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (score >= 50) return { grade: 'C', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { grade: 'D', color: 'text-red-600', bg: 'bg-red-100' };
  };

  const healthScore = calculateHealthScore();
  const grade = getHealthGrade(healthScore);

  const insights = [
    {
      icon: Target,
      title: "Daily Steps Goal",
      current: healthData.filter((d: any) => d.type === 'steps').slice(0, 1)[0]?.value || "0",
      target: "10,000",
      progress: Math.min(100, (parseInt(healthData.filter((d: any) => d.type === 'steps').slice(0, 1)[0]?.value || "0") / 10000) * 100),
      color: "bg-blue-500"
    },
    {
      icon: Heart,
      title: "Heart Health",
      current: healthData.filter((d: any) => d.type === 'heart_rate').slice(0, 1)[0]?.value || "0",
      target: "60-100 bpm",
      progress: 85,
      color: "bg-red-500"
    },
    {
      icon: TrendingUp,
      title: "Weight Progress",
      current: healthData.filter((d: any) => d.type === 'weight').slice(0, 1)[0]?.value || "0",
      target: "Maintain",
      progress: 75,
      color: "bg-green-500"
    }
  ];

  const achievements = [
    { name: "First Steps", description: "Logged your first health data", earned: healthData.length > 0 },
    { name: "Consistency King", description: "5 days of data logging", earned: healthData.length >= 5 },
    { name: "Health Hero", description: "Perfect health score for a week", earned: healthScore >= 90 },
    { name: "Data Master", description: "Uploaded data via CSV", earned: healthData.some((d: any) => d.source === 'csv') },
  ];

  return (
    <div className="space-y-6">
      {/* Health Score Card */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-2 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-6 w-6 text-blue-600" />
            <span>AI Health Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">Health Score</h3>
              <p className="text-gray-600">Based on your recent data</p>
            </div>
            <div className={`${grade.bg} ${grade.color} px-4 py-2 rounded-full text-2xl font-bold`}>
              {grade.grade}
            </div>
          </div>
          
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span>Overall Health</span>
              <span>{healthScore}%</span>
            </div>
            <Progress value={healthScore} className="h-3" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {insights.map((insight, index) => (
              <div key={index} className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex items-center space-x-3 mb-2">
                  <div className={`${insight.color} p-2 rounded-full`}>
                    <insight.icon className="h-4 w-4 text-white" />
                  </div>
                  <h4 className="font-medium text-gray-900">{insight.title}</h4>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Current: {insight.current}</span>
                    <span>Goal: {insight.target}</span>
                  </div>
                  <Progress value={insight.progress} className="h-2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="h-6 w-6 text-yellow-600" />
            <span>Achievements</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((achievement, index) => (
              <div key={index} className={`p-4 rounded-lg border-2 ${achievement.earned ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200 bg-gray-50'}`}>
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-full ${achievement.earned ? 'bg-yellow-500' : 'bg-gray-400'}`}>
                    <Zap className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-medium ${achievement.earned ? 'text-yellow-800' : 'text-gray-600'}`}>
                      {achievement.name}
                    </h4>
                    <p className={`text-sm ${achievement.earned ? 'text-yellow-700' : 'text-gray-500'}`}>
                      {achievement.description}
                    </p>
                    {achievement.earned && (
                      <Badge className="mt-2 bg-yellow-500 text-yellow-900">Earned!</Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}