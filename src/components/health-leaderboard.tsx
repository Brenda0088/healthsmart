import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getAuthHeaders, getAuthUser } from "@/lib/auth";
import { Crown, Trophy, Medal, TrendingUp } from "lucide-react";
import AnimatedCounter from "@/components/animated-counter";

export default function HealthLeaderboard() {
  const currentUser = getAuthUser();
  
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

  // Mock leaderboard data (in real app, this would come from backend)
  const leaderboardData = [
    {
      id: currentUser?.id || '1',
      name: currentUser?.firstName || 'You',
      initials: (currentUser?.firstName?.[0] || 'Y') + (currentUser?.lastName?.[0] || 'U'),
      score: Math.max(850, healthData.length * 120 + Math.floor(Math.random() * 200)),
      streak: Math.max(5, healthData.length),
      isCurrentUser: true,
      rank: 1,
      change: '+2'
    },
    {
      id: '2',
      name: 'Sarah Chen',
      initials: 'SC',
      score: 1240,
      streak: 12,
      isCurrentUser: false,
      rank: 2,
      change: '+1'
    },
    {
      id: '3',
      name: 'Mike Johnson',
      initials: 'MJ',
      score: 1180,
      streak: 8,
      isCurrentUser: false,
      rank: 3,
      change: '-1'
    },
    {
      id: '4',
      name: 'Emma Wilson',
      initials: 'EW',
      score: 980,
      streak: 15,
      isCurrentUser: false,
      rank: 4,
      change: '+3'
    },
    {
      id: '5',
      name: 'Alex Rodriguez',
      initials: 'AR',
      score: 920,
      streak: 6,
      isCurrentUser: false,
      rank: 5,
      change: '0'
    }
  ];

  // Sort by score and assign ranks
  const sortedLeaderboard = leaderboardData.sort((a, b) => b.score - a.score)
    .map((user, index) => ({ ...user, rank: index + 1 }));

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="h-5 w-5 text-yellow-500" />;
      case 2: return <Trophy className="h-5 w-5 text-gray-400" />;
      case 3: return <Medal className="h-5 w-5 text-amber-600" />;
      default: return <span className="h-5 w-5 flex items-center justify-center text-sm font-bold text-gray-500">#{rank}</span>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return 'from-yellow-50 to-amber-100 border-yellow-200';
      case 2: return 'from-gray-50 to-slate-100 border-gray-200';
      case 3: return 'from-amber-50 to-orange-100 border-amber-200';
      default: return 'from-blue-50 to-indigo-50 border-blue-100';
    }
  };

  const getChangeColor = (change: string) => {
    if (change.startsWith('+')) return 'text-green-600 bg-green-100';
    if (change.startsWith('-')) return 'text-red-600 bg-red-100';
    return 'text-gray-600 bg-gray-100';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Trophy className="h-6 w-6 text-yellow-600" />
          <span>Health Champions</span>
          <Badge className="ml-auto bg-yellow-100 text-yellow-800">Weekly</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {sortedLeaderboard.map((user, index) => (
            <div
              key={user.id}
              className={`
                relative p-4 rounded-lg border-2 transition-all duration-200 hover:shadow-md
                ${user.isCurrentUser ? 'ring-2 ring-blue-400 shadow-md' : ''}
                bg-gradient-to-r ${getRankColor(user.rank)}
              `}
            >
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 flex items-center space-x-3">
                  {getRankIcon(user.rank)}
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className={user.isCurrentUser ? 'bg-blue-500 text-white' : 'bg-gray-200'}>
                      {user.initials}
                    </AvatarFallback>
                  </Avatar>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-gray-900 truncate">
                      {user.name}
                      {user.isCurrentUser && (
                        <Badge className="ml-2 bg-blue-500 text-white text-xs">You</Badge>
                      )}
                    </h4>
                    <Badge className={getChangeColor(user.change)} variant="outline">
                      {user.change}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-4 mt-1">
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="h-3 w-3 text-gray-500" />
                      <span className="text-sm text-gray-600">
                        <AnimatedCounter end={user.score} suffix=" pts" />
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      🔥 {user.streak} day streak
                    </div>
                  </div>
                </div>

                {user.rank <= 3 && (
                  <div className="absolute -top-2 -right-2">
                    <div className={`
                      w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-lg
                      ${user.rank === 1 ? 'bg-yellow-500' : 
                        user.rank === 2 ? 'bg-gray-400' : 'bg-amber-600'}
                    `}>
                      {user.rank}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
          <h4 className="font-medium text-purple-900 mb-2">🏆 How Scoring Works</h4>
          <div className="grid grid-cols-2 gap-4 text-sm text-purple-700">
            <div>• Daily data log: +50 pts</div>
            <div>• Perfect vitals: +100 pts</div>
            <div>• Streak bonus: +25 pts/day</div>
            <div>• Goal achieved: +200 pts</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}