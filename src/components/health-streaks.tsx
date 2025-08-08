import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAuthHeaders } from "@/lib/auth";
import { Calendar, Flame, Target } from "lucide-react";

export default function HealthStreaks() {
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

  // Calculate streaks
  const calculateStreak = () => {
    if (healthData.length === 0) return 0;
    
    const dates = healthData.map((d: any) => new Date(d.createdAt).toDateString());
    const uniqueDates = Array.from(new Set(dates)).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < uniqueDates.length; i++) {
      const date = new Date(uniqueDates[i]);
      const daysDiff = Math.floor((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === i) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const currentStreak = calculateStreak();
  const totalDaysLogged = Array.from(new Set(healthData.map((d: any) => new Date(d.createdAt).toDateString()))).length;

  // Generate calendar view for last 30 days
  const generateCalendarData = () => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - (30 * 24 * 60 * 60 * 1000));
    const calendar = [];
    
    for (let d = new Date(thirtyDaysAgo); d <= today; d.setDate(d.getDate() + 1)) {
      const dateString = new Date(d).toDateString();
      const hasData = healthData.some((item: any) => new Date(item.createdAt).toDateString() === dateString);
      calendar.push({
        date: new Date(d),
        hasData,
        dayOfWeek: new Date(d).getDay()
      });
    }
    
    return calendar;
  };

  const calendarData = generateCalendarData();

  return (
    <div className="space-y-6">
      {/* Streak Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-orange-50 to-red-100 border-orange-200">
          <CardContent className="p-6 text-center">
            <Flame className="h-8 w-8 text-orange-500 mx-auto mb-2" />
            <div className="text-3xl font-bold text-orange-700">{currentStreak}</div>
            <div className="text-sm text-orange-600">Day Streak</div>
            {currentStreak > 0 && (
              <Badge className="mt-2 bg-orange-500">🔥 On Fire!</Badge>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-green-200">
          <CardContent className="p-6 text-center">
            <Target className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <div className="text-3xl font-bold text-green-700">{totalDaysLogged}</div>
            <div className="text-sm text-green-600">Total Days</div>
            {totalDaysLogged >= 7 && (
              <Badge className="mt-2 bg-green-500">Weekly Goal!</Badge>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200">
          <CardContent className="p-6 text-center">
            <Calendar className="h-8 w-8 text-blue-500 mx-auto mb-2" />
            <div className="text-3xl font-bold text-blue-700">
              {Math.round((totalDaysLogged / 30) * 100)}%
            </div>
            <div className="text-sm text-blue-600">Monthly Rate</div>
            {(totalDaysLogged / 30) * 100 >= 80 && (
              <Badge className="mt-2 bg-blue-500">Consistent!</Badge>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity Calendar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-6 w-6" />
            <span>Activity Calendar (Last 30 Days)</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-xs text-gray-500 text-center font-medium">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-2">
            {calendarData.map((day, index) => (
              <div
                key={index}
                className={`
                  h-8 w-8 rounded-md flex items-center justify-center text-xs font-medium
                  ${day.hasData 
                    ? 'bg-green-500 text-white shadow-sm' 
                    : 'bg-gray-100 text-gray-400'
                  }
                  ${day.date.toDateString() === new Date().toDateString() 
                    ? 'ring-2 ring-blue-400' 
                    : ''
                  }
                `}
                title={day.date.toDateString()}
              >
                {day.date.getDate()}
              </div>
            ))}
          </div>
          
          <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="h-3 w-3 bg-gray-100 rounded"></div>
                <span>No data</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="h-3 w-3 bg-green-500 rounded"></div>
                <span>Data logged</span>
              </div>
            </div>
            <div className="text-xs">
              Keep your streak going! 💪
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}