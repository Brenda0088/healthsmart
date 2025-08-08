import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Target, Plus, CheckCircle, Clock, TrendingUp } from "lucide-react";

const goalSchema = z.object({
  type: z.string().min(1, "Goal type is required"),
  targetValue: z.string().min(1, "Target value is required"),
  deadline: z.string().min(1, "Deadline is required"),
  description: z.string().min(1, "Description is required"),
});

type GoalForm = z.infer<typeof goalSchema>;

export default function HealthGoals() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  // Mock goals data (in real app, this would come from backend)
  const [goals, setGoals] = useState([
    {
      id: '1',
      type: 'steps',
      description: 'Walk 10,000 steps daily',
      targetValue: '10000',
      currentValue: healthData.filter((d: any) => d.type === 'steps').slice(0, 1)[0]?.value || '0',
      deadline: '2025-02-28',
      status: 'active',
      createdAt: '2025-01-01'
    },
    {
      id: '2',
      type: 'weight',
      description: 'Maintain healthy weight',
      targetValue: '75',
      currentValue: healthData.filter((d: any) => d.type === 'weight').slice(0, 1)[0]?.value || '0',
      deadline: '2025-03-31',
      status: 'active',
      createdAt: '2025-01-01'
    },
    {
      id: '3',
      type: 'blood_pressure',
      description: 'Keep blood pressure under control',
      targetValue: '120',
      currentValue: healthData.filter((d: any) => d.type === 'blood_pressure').slice(0, 1)[0]?.systolic?.toString() || '0',
      deadline: '2025-06-30',
      status: 'active',
      createdAt: '2025-01-01'
    }
  ]);

  const form = useForm<GoalForm>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      type: '',
      targetValue: '',
      deadline: '',
      description: '',
    },
  });

  const addGoalMutation = useMutation({
    mutationFn: async (data: GoalForm) => {
      // In real app, this would be an API call
      const newGoal = {
        id: Date.now().toString(),
        ...data,
        currentValue: '0',
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      setGoals(prev => [...prev, newGoal]);
      return newGoal;
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Goal added successfully!" });
      setDialogOpen(false);
      form.reset();
    },
  });

  const onSubmit = (data: GoalForm) => {
    addGoalMutation.mutate(data);
  };

  const calculateProgress = (goal: any) => {
    const current = parseFloat(goal.currentValue) || 0;
    const target = parseFloat(goal.targetValue) || 1;
    
    if (goal.type === 'weight') {
      // For weight, closer to target is better
      const diff = Math.abs(current - target);
      return Math.max(0, Math.min(100, 100 - (diff / target) * 100));
    }
    
    return Math.min(100, (current / target) * 100);
  };

  const getStatusIcon = (progress: number) => {
    if (progress >= 100) return <CheckCircle className="h-5 w-5 text-green-500" />;
    if (progress >= 50) return <TrendingUp className="h-5 w-5 text-blue-500" />;
    return <Clock className="h-5 w-5 text-gray-500" />;
  };

  const getStatusColor = (progress: number) => {
    if (progress >= 100) return 'text-green-600 bg-green-100';
    if (progress >= 75) return 'text-blue-600 bg-blue-100';
    if (progress >= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-gray-600 bg-gray-100';
  };

  return (
    <div className="space-y-6">
      {/* Header with Add Goal Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Health Goals</h2>
          <p className="text-gray-600">Track your health objectives and celebrate achievements</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-medical-blue hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Set a New Health Goal</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Goal Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select goal type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="steps">Daily Steps</SelectItem>
                          <SelectItem value="weight">Weight</SelectItem>
                          <SelectItem value="heart_rate">Heart Rate</SelectItem>
                          <SelectItem value="blood_pressure">Blood Pressure</SelectItem>
                          <SelectItem value="sleep">Sleep Hours</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Goal Description</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Walk 10,000 steps daily" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="targetValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Value</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 10000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="deadline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Deadline</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" disabled={addGoalMutation.isPending} className="w-full">
                  {addGoalMutation.isPending ? "Adding..." : "Add Goal"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((goal) => {
          const progress = calculateProgress(goal);
          const daysUntilDeadline = Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
          
          return (
            <Card key={goal.id} className="overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center space-x-2">
                    <Target className="h-5 w-5 text-medical-blue" />
                    <span className="capitalize">{goal.type.replace('_', ' ')}</span>
                  </CardTitle>
                  {getStatusIcon(progress)}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-2">{goal.description}</p>
                  <div className="flex justify-between items-center text-sm">
                    <span>Progress</span>
                    <span className="font-medium">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2 mt-2" />
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">Current</p>
                    <p className="font-semibold">{goal.currentValue}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Target</p>
                    <p className="font-semibold">{goal.targetValue}</p>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <Badge className={getStatusColor(progress)}>
                    {progress >= 100 ? 'Completed' : 
                     progress >= 75 ? 'Almost there' :
                     progress >= 50 ? 'On track' : 'Getting started'}
                  </Badge>
                  <p className="text-xs text-gray-500">
                    {daysUntilDeadline > 0 ? `${daysUntilDeadline} days left` : 'Overdue'}
                  </p>
                </div>

                {progress >= 100 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                    <p className="text-green-800 font-medium">🎉 Goal Achieved!</p>
                    <p className="text-green-600 text-sm">Congratulations on reaching your target!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {goals.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No goals yet</h3>
            <p className="text-gray-600 mb-4">Set your first health goal to start tracking your progress</p>
            <Button onClick={() => setDialogOpen(true)} className="bg-medical-blue hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Goal
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}