import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { foodLogsAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import { Apple, Flame, Zap, Wheat, Droplets } from 'lucide-react';

const LogFood: React.FC = () => {
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState<number>(0);
  const [protein, setProtein] = useState<number>(0);
  const [carbs, setCarbs] = useState<number>(0);
  const [fat, setFat] = useState<number>(0);
  const [dateLogged, setDateLogged] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!foodName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a food name",
        variant: "destructive",
      });
      return;
    }

    if (calories <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid calorie amount",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await foodLogsAPI.create({
        foodName: foodName.trim(),
        calories,
        protein,
        carbs,
        fat,
        dateLogged: new Date(dateLogged).toISOString(),
      });

      toast({
        title: "Success",
        description: "Food logged successfully!",
      });

      // Reset form
      setFoodName('');
      setCalories(0);
      setProtein(0);
      setCarbs(0);
      setFat(0);
      
      navigate('/diet');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to log food",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate calories from macros
  const calculatedCalories = (protein * 4) + (carbs * 4) + (fat * 9);
  const caloriesDifference = Math.abs(calories - calculatedCalories);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-subtle">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center space-x-2">
              <Apple className="h-8 w-8 text-secondary" />
              <span>Log Food</span>
            </h1>
            <p className="text-muted-foreground">
              Track your nutrition by logging foods and their macronutrients
            </p>
          </div>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Add Food Item</CardTitle>
              <CardDescription>
                Enter the nutritional information for your food
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="dateLogged">Date</Label>
                  <Input
                    id="dateLogged"
                    type="date"
                    value={dateLogged}
                    onChange={(e) => setDateLogged(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="foodName">Food Name</Label>
                  <Input
                    id="foodName"
                    type="text"
                    placeholder="e.g., Grilled Chicken Breast"
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="calories" className="flex items-center space-x-2">
                      <Flame className="h-4 w-4 text-accent" />
                      <span>Calories</span>
                    </Label>
                    <Input
                      id="calories"
                      type="number"
                      placeholder="250"
                      min="0"
                      step="1"
                      value={calories || ''}
                      onChange={(e) => setCalories(parseFloat(e.target.value) || 0)}
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="protein" className="flex items-center space-x-2">
                      <Zap className="h-4 w-4 text-secondary" />
                      <span>Protein (g)</span>
                    </Label>
                    <Input
                      id="protein"
                      type="number"
                      placeholder="25"
                      min="0"
                      step="0.1"
                      value={protein || ''}
                      onChange={(e) => setProtein(parseFloat(e.target.value) || 0)}
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="carbs" className="flex items-center space-x-2">
                      <Wheat className="h-4 w-4 text-primary" />
                      <span>Carbs (g)</span>
                    </Label>
                    <Input
                      id="carbs"
                      type="number"
                      placeholder="0"
                      min="0"
                      step="0.1"
                      value={carbs || ''}
                      onChange={(e) => setCarbs(parseFloat(e.target.value) || 0)}
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fat" className="flex items-center space-x-2">
                      <Droplets className="h-4 w-4 text-accent" />
                      <span>Fat (g)</span>
                    </Label>
                    <Input
                      id="fat"
                      type="number"
                      placeholder="5"
                      min="0"
                      step="0.1"
                      value={fat || ''}
                      onChange={(e) => setFat(parseFloat(e.target.value) || 0)}
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Macro Calculation Helper */}
                {(protein > 0 || carbs > 0 || fat > 0) && (
                  <Card className="bg-muted/50 border-border">
                    <CardContent className="p-4">
                      <h4 className="font-medium text-foreground mb-2">Calculated from Macros:</h4>
                      <div className="text-sm space-y-1">
                        <p>Protein: {protein}g × 4 = {Math.round(protein * 4)} calories</p>
                        <p>Carbs: {carbs}g × 4 = {Math.round(carbs * 4)} calories</p>
                        <p>Fat: {fat}g × 9 = {Math.round(fat * 9)} calories</p>
                        <div className="border-t border-border pt-2 mt-2">
                          <p className="font-medium">
                            Total: {Math.round(calculatedCalories)} calories
                          </p>
                          {caloriesDifference > 10 && calories > 0 && (
                            <p className="text-amber-600 text-xs mt-1">
                              ⚠️ {caloriesDifference} calorie difference from entered value
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="flex space-x-4 pt-6">
                  <Button
                    type="submit"
                    variant="fitness"
                    disabled={loading}
                    className="flex-1"
                  >
                    {loading ? 'Logging Food...' : 'Log Food'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/diet')}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Quick Tips */}
          <Card className="shadow-card mt-8">
            <CardHeader>
              <CardTitle className="text-base">💡 Quick Tips</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>• Use nutrition labels or apps like MyFitnessPal to get accurate macro information</p>
              <p>• 1g protein = 4 calories, 1g carbs = 4 calories, 1g fat = 9 calories</p>
              <p>• Don't forget to account for cooking oils, sauces, and condiments</p>
              <p>• You can always edit or delete entries later from your diet log</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default LogFood;