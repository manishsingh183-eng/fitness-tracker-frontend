import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { foodLogsAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import { Apple, Calendar, Flame, Zap, Wheat, Droplets } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface FoodLogData {
  id: number;
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  dateLogged: string;
}

const DietLog: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [foodLogs, setFoodLogs] = useState<FoodLogData[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchFoodLogs();
  }, [selectedDate]);

  const fetchFoodLogs = async () => {
    try {
      setLoading(true);
      const response = await foodLogsAPI.getByDate(selectedDate);
      setFoodLogs(response.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load food logs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const totalCalories = foodLogs.reduce((sum, log) => sum + log.calories, 0);
  const totalProtein = foodLogs.reduce((sum, log) => sum + log.protein, 0);
  const totalCarbs = foodLogs.reduce((sum, log) => sum + log.carbs, 0);
  const totalFat = foodLogs.reduce((sum, log) => sum + log.fat, 0);

  // Calculate calories from macros for pie chart
  const proteinCalories = totalProtein * 4;
  const carbCalories = totalCarbs * 4;
  const fatCalories = totalFat * 9;

  const macroData = [
    { name: 'Protein', value: proteinCalories, color: 'hsl(var(--secondary))' },
    { name: 'Carbs', value: carbCalories, color: 'hsl(var(--primary))' },
    { name: 'Fat', value: fatCalories, color: 'hsl(var(--accent))' },
  ].filter(item => item.value > 0);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center space-x-2">
              <Apple className="h-8 w-8 text-secondary" />
              <span>Diet Log</span>
            </h1>
            <p className="text-muted-foreground">
              Track your daily nutrition and macronutrients
            </p>
          </div>

          {/* Date Selector */}
          <Card className="shadow-card mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-primary" />
                <span>Select Date</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="pt-6">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                    disabled={loading}
                  >
                    Today
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : foodLogs.length === 0 ? (
            <Card className="shadow-card">
              <CardContent className="text-center py-12">
                <Apple className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No food logged for {formatDate(selectedDate)}
                </h3>
                <p className="text-muted-foreground mb-6">
                  Start tracking your nutrition by logging your first meal
                </p>
                <Button variant="fitness" onClick={() => window.location.href = '/log-food'}>
                  Log Food
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Nutrition Summary */}
              <div className="space-y-6">
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle>Nutrition Summary</CardTitle>
                    <CardDescription>
                      {formatDate(selectedDate)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-gradient-accent/10 rounded-lg">
                        <Flame className="h-8 w-8 text-accent mx-auto mb-2" />
                        <p className="text-2xl font-bold text-foreground">{Math.round(totalCalories)}</p>
                        <p className="text-sm text-muted-foreground">Calories</p>
                      </div>
                      <div className="text-center p-4 bg-gradient-secondary/10 rounded-lg">
                        <Zap className="h-8 w-8 text-secondary mx-auto mb-2" />
                        <p className="text-2xl font-bold text-foreground">{Math.round(totalProtein)}g</p>
                        <p className="text-sm text-muted-foreground">Protein</p>
                      </div>
                      <div className="text-center p-4 bg-gradient-primary/10 rounded-lg">
                        <Wheat className="h-8 w-8 text-primary mx-auto mb-2" />
                        <p className="text-2xl font-bold text-foreground">{Math.round(totalCarbs)}g</p>
                        <p className="text-sm text-muted-foreground">Carbs</p>
                      </div>
                      <div className="text-center p-4 bg-gradient-accent/10 rounded-lg">
                        <Droplets className="h-8 w-8 text-accent mx-auto mb-2" />
                        <p className="text-2xl font-bold text-foreground">{Math.round(totalFat)}g</p>
                        <p className="text-sm text-muted-foreground">Fat</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Macro Distribution Chart */}
                {macroData.length > 0 && (
                  <Card className="shadow-card">
                    <CardHeader>
                      <CardTitle>Macro Distribution</CardTitle>
                      <CardDescription>
                        Calories from macronutrients
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={macroData}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={100}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {macroData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => [`${value} cal`, 'Calories']} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Food List */}
              <div>
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle>Food Items</CardTitle>
                    <CardDescription>
                      {foodLogs.length} item{foodLogs.length !== 1 ? 's' : ''} logged
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {foodLogs.map((log, index) => (
                        <div key={index} className="border border-border rounded-lg p-4 bg-card">
                          <h4 className="font-semibold text-foreground mb-2">{log.foodName}</h4>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Calories:</span>
                              <span className="font-medium">{Math.round(log.calories)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Protein:</span>
                              <span className="font-medium">{Math.round(log.protein)}g</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Carbs:</span>
                              <span className="font-medium">{Math.round(log.carbs)}g</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Fat:</span>
                              <span className="font-medium">{Math.round(log.fat)}g</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default DietLog;