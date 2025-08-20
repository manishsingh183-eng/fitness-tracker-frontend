import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { workoutsAPI, foodLogsAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import { 
  Activity, 
  Apple, 
  TrendingUp, 
  Calendar,
  Flame,
  Zap,
  Target
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface WorkoutData {
  id: number;
  date: string;
  sets: Array<{
    exerciseName: string;
    reps: number;
    weight: number;
  }>;
}

interface FoodLogData {
  id: number;
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  dateLogged: string;
}

const Dashboard: React.FC = () => {
  const [todaysWorkout, setTodaysWorkout] = useState<WorkoutData | null>(null);
  const [todaysFoodLogs, setTodaysFoodLogs] = useState<FoodLogData[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchTodaysData();
  }, []);

  const fetchTodaysData = async () => {
    try {
      setLoading(true);
      
      // Fetch workouts and filter for today
      const workoutsResponse = await workoutsAPI.getAll();
      const todaysWorkouts = workoutsResponse.data.filter((workout: WorkoutData) =>
        workout.date.split('T')[0] === today
      );
      setTodaysWorkout(todaysWorkouts[0] || null);

      // Fetch today's food logs
      const foodResponse = await foodLogsAPI.getByDate(today);
      setTodaysFoodLogs(foodResponse.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const todaysCalories = todaysFoodLogs.reduce((sum, log) => sum + log.calories, 0);
  const todaysProtein = todaysFoodLogs.reduce((sum, log) => sum + log.protein, 0);
  const todaysCarbs = todaysFoodLogs.reduce((sum, log) => sum + log.carbs, 0);
  const todaysFat = todaysFoodLogs.reduce((sum, log) => sum + log.fat, 0);

  const totalSets = todaysWorkout?.sets.length || 0;
  const totalReps = todaysWorkout?.sets.reduce((sum, set) => sum + set.reps, 0) || 0;

  // Mock data for charts (you can replace with real historical data)
  const mockWeeklyData = [
    { day: 'Mon', calories: 2200, workouts: 1 },
    { day: 'Tue', calories: 2100, workouts: 0 },
    { day: 'Wed', calories: 2300, workouts: 1 },
    { day: 'Thu', calories: 2000, workouts: 1 },
    { day: 'Fri', calories: 2400, workouts: 0 },
    { day: 'Sat', calories: 2500, workouts: 1 },
    { day: 'Sun', calories: todaysCalories, workouts: todaysWorkout ? 1 : 0 },
  ];

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Welcome Back! 💪
            </h1>
            <p className="text-muted-foreground">
              Here's your fitness summary for today
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Today's Calories
                    </p>
                    <p className="text-3xl font-bold text-foreground">
                      {todaysCalories}
                    </p>
                  </div>
                  <div className="bg-gradient-accent p-3 rounded-full">
                    <Flame className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Workouts Today
                    </p>
                    <p className="text-3xl font-bold text-foreground">
                      {todaysWorkout ? 1 : 0}
                    </p>
                  </div>
                  <div className="bg-gradient-primary p-3 rounded-full">
                    <Activity className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Total Sets
                    </p>
                    <p className="text-3xl font-bold text-foreground">
                      {totalSets}
                    </p>
                  </div>
                  <div className="bg-gradient-secondary p-3 rounded-full">
                    <Target className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Protein (g)
                    </p>
                    <p className="text-3xl font-bold text-foreground">
                      {Math.round(todaysProtein)}
                    </p>
                  </div>
                  <div className="bg-gradient-secondary p-3 rounded-full">
                    <Zap className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Today's Workout */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <span>Today's Workout</span>
                </CardTitle>
                <CardDescription>
                  Your workout session for {new Date().toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {todaysWorkout ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Total Sets</p>
                        <p className="text-xl font-semibold text-foreground">{totalSets}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Total Reps</p>
                        <p className="text-xl font-semibold text-foreground">{totalReps}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="font-medium text-foreground">Exercises:</p>
                      {todaysWorkout.sets.slice(0, 3).map((set, index) => (
                        <div key={index} className="flex justify-between text-sm bg-muted p-2 rounded">
                          <span>{set.exerciseName}</span>
                          <span>{set.reps} reps × {set.weight}kg</span>
                        </div>
                      ))}
                      {todaysWorkout.sets.length > 3 && (
                        <p className="text-sm text-muted-foreground">
                          +{todaysWorkout.sets.length - 3} more exercises
                        </p>
                      )}
                    </div>
                    <Button variant="outline" asChild className="w-full">
                      <Link to="/workouts">View All Workouts</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">
                      No workout logged for today
                    </p>
                    <Button variant="gradient" asChild>
                      <Link to="/log-workout">Log Workout</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Today's Nutrition */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Apple className="h-5 w-5 text-secondary" />
                  <span>Today's Nutrition</span>
                </CardTitle>
                <CardDescription>
                  Nutritional intake for {new Date().toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {todaysFoodLogs.length > 0 ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Calories</p>
                        <p className="text-xl font-semibold text-foreground">{Math.round(todaysCalories)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Protein</p>
                        <p className="text-xl font-semibold text-foreground">{Math.round(todaysProtein)}g</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Carbs</p>
                        <p className="text-xl font-semibold text-foreground">{Math.round(todaysCarbs)}g</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Fat</p>
                        <p className="text-xl font-semibold text-foreground">{Math.round(todaysFat)}g</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="font-medium text-foreground">Recent Foods:</p>
                      {todaysFoodLogs.slice(0, 3).map((log, index) => (
                        <div key={index} className="flex justify-between text-sm bg-muted p-2 rounded">
                          <span>{log.foodName}</span>
                          <span>{Math.round(log.calories)} cal</span>
                        </div>
                      ))}
                      {todaysFoodLogs.length > 3 && (
                        <p className="text-sm text-muted-foreground">
                          +{todaysFoodLogs.length - 3} more items
                        </p>
                      )}
                    </div>
                    <Button variant="outline" asChild className="w-full">
                      <Link to="/diet">View Diet Log</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Apple className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">
                      No food logged for today
                    </p>
                    <Button variant="fitness" asChild>
                      <Link to="/log-food">Log Food</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Weekly Overview Chart */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span>Weekly Overview</span>
              </CardTitle>
              <CardDescription>
                Your calories and workout frequency this week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockWeeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Line 
                      type="monotone" 
                      dataKey="calories" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default Dashboard;