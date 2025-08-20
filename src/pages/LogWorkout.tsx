import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { workoutsAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import { Plus, Trash2, Dumbbell } from 'lucide-react';

interface ExerciseSet {
  exerciseName: string;
  reps: number;
  weight: number;
}

const LogWorkout: React.FC = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [sets, setSets] = useState<ExerciseSet[]>([
    { exerciseName: '', reps: 0, weight: 0 }
  ]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const addSet = () => {
    setSets([...sets, { exerciseName: '', reps: 0, weight: 0 }]);
  };

  const removeSet = (index: number) => {
    if (sets.length > 1) {
      setSets(sets.filter((_, i) => i !== index));
    }
  };

  const updateSet = (index: number, field: keyof ExerciseSet, value: string | number) => {
    const updatedSets = sets.map((set, i) => {
      if (i === index) {
        return { ...set, [field]: value };
      }
      return set;
    });
    setSets(updatedSets);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validSets = sets.filter(set => set.exerciseName && set.reps > 0 && set.weight > 0);
    
    if (validSets.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one complete exercise set",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await workoutsAPI.create({
        date: new Date(date).toISOString(),
        sets: validSets
      });
      
      toast({
        title: "Success",
        description: "Workout logged successfully!",
      });
      
      navigate('/workouts');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to log workout",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-subtle">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center space-x-2">
              <Dumbbell className="h-8 w-8 text-primary" />
              <span>Log Workout</span>
            </h1>
            <p className="text-muted-foreground">
              Track your exercises, sets, reps, and weights
            </p>
          </div>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>New Workout Session</CardTitle>
              <CardDescription>
                Add your exercises and track your progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="date">Workout Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold">Exercises</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addSet}
                      disabled={loading}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Set
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {sets.map((set, index) => (
                      <Card key={index} className="border border-border">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-medium">Set {index + 1}</h4>
                            {sets.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeSet(index)}
                                disabled={loading}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor={`exercise-${index}`}>Exercise Name</Label>
                              <Input
                                id={`exercise-${index}`}
                                type="text"
                                placeholder="e.g., Bench Press"
                                value={set.exerciseName}
                                onChange={(e) => updateSet(index, 'exerciseName', e.target.value)}
                                disabled={loading}
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor={`reps-${index}`}>Reps</Label>
                              <Input
                                id={`reps-${index}`}
                                type="number"
                                placeholder="12"
                                min="1"
                                value={set.reps || ''}
                                onChange={(e) => updateSet(index, 'reps', parseInt(e.target.value) || 0)}
                                disabled={loading}
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor={`weight-${index}`}>Weight (kg)</Label>
                              <Input
                                id={`weight-${index}`}
                                type="number"
                                placeholder="80"
                                min="0"
                                step="0.5"
                                value={set.weight || ''}
                                onChange={(e) => updateSet(index, 'weight', parseFloat(e.target.value) || 0)}
                                disabled={loading}
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-4 pt-6">
                  <Button
                    type="submit"
                    variant="gradient"
                    disabled={loading}
                    className="flex-1"
                  >
                    {loading ? 'Logging Workout...' : 'Log Workout'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/dashboard')}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default LogWorkout;