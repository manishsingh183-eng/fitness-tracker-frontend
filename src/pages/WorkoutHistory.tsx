import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { workoutsAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import { Activity, Calendar, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface WorkoutData {
  id: number;
  date: string;
  sets: Array<{
    exerciseName: string;
    reps: number;
    weight: number;
  }>;
}

const WorkoutHistory: React.FC = () => {
  const [workouts, setWorkouts] = useState<WorkoutData[]>([]);
  const [expandedWorkouts, setExpandedWorkouts] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchWorkouts();
  }, []);

  const fetchWorkouts = async () => {
    try {
      setLoading(true);
      const response = await workoutsAPI.getAll();
      const sortedWorkouts = response.data.sort((a: WorkoutData, b: WorkoutData) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setWorkouts(sortedWorkouts);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load workout history",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteWorkout = async (id: number) => {
    try {
      setDeletingId(id);
      await workoutsAPI.delete(id);
      setWorkouts(workouts.filter(workout => workout.id !== id));
      toast({
        title: "Success",
        description: "Workout deleted successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to delete workout",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const toggleWorkout = (id: number) => {
    const newExpanded = new Set(expandedWorkouts);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedWorkouts(newExpanded);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getWorkoutSummary = (workout: WorkoutData) => {
    const totalSets = workout.sets.length;
    const totalReps = workout.sets.reduce((sum, set) => sum + set.reps, 0);
    const uniqueExercises = new Set(workout.sets.map(set => set.exerciseName)).size;
    
    return { totalSets, totalReps, uniqueExercises };
  };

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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center space-x-2">
              <Activity className="h-8 w-8 text-primary" />
              <span>Workout History</span>
            </h1>
            <p className="text-muted-foreground">
              View and manage your workout sessions
            </p>
          </div>

          {workouts.length === 0 ? (
            <Card className="shadow-card">
              <CardContent className="text-center py-12">
                <Activity className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No workouts yet
                </h3>
                <p className="text-muted-foreground mb-6">
                  Start your fitness journey by logging your first workout
                </p>
                <Button variant="gradient" onClick={() => window.location.href = '/log-workout'}>
                  Log Your First Workout
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {workouts.map((workout) => {
                const isExpanded = expandedWorkouts.has(workout.id);
                const { totalSets, totalReps, uniqueExercises } = getWorkoutSummary(workout);

                return (
                  <Card key={workout.id} className="shadow-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleWorkout(workout.id)}
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                          <div>
                            <CardTitle className="flex items-center space-x-2">
                              <Calendar className="h-5 w-5 text-primary" />
                              <span>{formatDate(workout.date)}</span>
                            </CardTitle>
                            <CardDescription>
                              {uniqueExercises} exercises • {totalSets} sets • {totalReps} total reps
                            </CardDescription>
                          </div>
                        </div>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={deletingId === workout.id}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Workout</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this workout from {formatDate(workout.date)}? 
                                This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteWorkout(workout.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardHeader>

                    {isExpanded && (
                      <CardContent>
                        <div className="space-y-4">
                          <h4 className="font-semibold text-foreground">Exercise Details:</h4>
                          <div className="grid gap-3">
                            {workout.sets.map((set, index) => (
                              <div key={index} className="flex items-center justify-between bg-muted p-3 rounded-lg">
                                <div className="flex items-center space-x-4">
                                  <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">
                                    {index + 1}
                                  </div>
                                  <span className="font-medium text-foreground">{set.exerciseName}</span>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  <span className="font-medium">{set.reps}</span> reps × <span className="font-medium">{set.weight}</span>kg
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default WorkoutHistory;