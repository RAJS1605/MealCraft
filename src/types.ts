export type DietaryRestriction = 'vegan' | 'vegetarian' | 'gluten-free' | 'none';

export interface UserPreferences {
  budget: number;
  servingSize: number;
  restrictions: DietaryRestriction[];
}

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
  estimatedCost: number;
}

export interface Recipe {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner';
  ingredients: Ingredient[];
  prepTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  dietary: DietaryRestriction[];
  costPerServing: number;
}

export interface Meal {
  date: string;
  type: 'breakfast' | 'lunch' | 'dinner';
  recipe: Recipe;
  totalCost: number;
}

export interface MealPlan {
  meals: Meal[];
  groceryList: Ingredient[];
  totalCost: number;
  generatedAt: string;
}

export interface GroceryItem {
  name: string;
  totalQuantity: number;
  unit: string;
  totalCost: number;
  mealsUsedIn: string[];
}
