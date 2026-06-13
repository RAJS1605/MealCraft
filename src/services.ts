import type { Recipe, UserPreferences, MealPlan, Meal, GroceryItem } from './types';
import { RECIPES } from './data';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/**
 * Normalizes dietary restrictions for checking.
 */
export function matchesDietary(recipe: Recipe, restrictions: string[]): boolean {
  if (!restrictions || restrictions.length === 0 || restrictions.includes('none')) {
    return true;
  }
  return restrictions.every(restriction => 
    recipe.dietary.includes(restriction as any)
  );
}

/**
 * Generates a 7-day meal plan based on budget and dietary preferences.
 * Uses a trials-based search (Monte Carlo style) to find a plan that is close to the budget constraint.
 */
export function generateMealPlan(preferences: UserPreferences): MealPlan {
  const { budget, servingSize, restrictions } = preferences;
  
  // 1. Filter recipes by dietary restriction
  const filtered = RECIPES.filter(recipe => matchesDietary(recipe, restrictions));
  
  // 2. Separate into course categories
  let breakfasts = filtered.filter(r => r.type === 'breakfast');
  let lunches = filtered.filter(r => r.type === 'lunch');
  let dinners = filtered.filter(r => r.type === 'dinner');

  // Fallbacks in case filter is too restrictive and leaves a category empty
  if (breakfasts.length === 0) breakfasts = RECIPES.filter(r => r.type === 'breakfast');
  if (lunches.length === 0) lunches = RECIPES.filter(r => r.type === 'lunch');
  if (dinners.length === 0) dinners = RECIPES.filter(r => r.type === 'dinner');

  // 3. Search for the best plan using multiple random trials
  const trialsCount = 100;
  let bestMeals: Meal[] = [];
  let bestCost = 0;
  let bestDiff = Infinity;
  let bestIsUnderBudget = false;

  // We want to find a plan whose cost is closest to the weekly budget.
  // Ideally, we stay under budget, but if that's impossible, we find the cheapest possible.
  for (let trial = 0; trial < trialsCount; trial++) {
    const currentMeals: Meal[] = [];
    let currentTotalCost = 0;

    for (let d = 0; d < 7; d++) {
      const day = DAYS[d];
      
      const bRecipe = breakfasts[Math.floor(Math.random() * breakfasts.length)];
      const lRecipe = lunches[Math.floor(Math.random() * lunches.length)];
      const dRecipe = dinners[Math.floor(Math.random() * dinners.length)];

      const bCost = bRecipe.costPerServing * servingSize;
      const lCost = lRecipe.costPerServing * servingSize;
      const dCost = dRecipe.costPerServing * servingSize;

      currentMeals.push({ date: day, type: 'breakfast', recipe: bRecipe, totalCost: bCost });
      currentMeals.push({ date: day, type: 'lunch', recipe: lRecipe, totalCost: lCost });
      currentMeals.push({ date: day, type: 'dinner', recipe: dRecipe, totalCost: dCost });

      currentTotalCost += (bCost + lCost + dCost);
    }

    const diff = currentTotalCost - budget;
    const isUnder = diff <= 0;

    if (bestMeals.length === 0) {
      bestMeals = currentMeals;
      bestCost = currentTotalCost;
      bestDiff = Math.abs(diff);
      bestIsUnderBudget = isUnder;
      continue;
    }

    // Heuristic:
    // 1. If we find plans under budget, we want the one closest to the budget (maximizing variety/quality).
    // 2. If we don't have any plan under budget yet and this plan is under budget, take it.
    // 3. If both are over budget, take the cheaper one (closest to budget).
    if (isUnder) {
      if (!bestIsUnderBudget || Math.abs(diff) < bestDiff) {
        bestMeals = currentMeals;
        bestCost = currentTotalCost;
        bestDiff = Math.abs(diff);
        bestIsUnderBudget = true;
      }
    } else {
      if (!bestIsUnderBudget && Math.abs(diff) < bestDiff) {
        bestMeals = currentMeals;
        bestCost = currentTotalCost;
        bestDiff = Math.abs(diff);
      }
    }
  }

  // 4. Calculate the grocery list from the selected meals
  const groceryItems = compileGroceryList(bestMeals, servingSize);

  return {
    meals: bestMeals,
    groceryList: groceryItems.map(item => ({
      name: item.name,
      quantity: item.totalQuantity,
      unit: item.unit,
      estimatedCost: item.totalCost
    })),
    totalCost: Number(bestCost.toFixed(2)),
    generatedAt: new Date().toISOString()
  };
}

/**
 * Compiles a list of unique grocery items from the selected meals,
 * consolidating quantities, units, costs, and referencing where they are used.
 */
export function compileGroceryList(meals: Meal[], servingSize: number): GroceryItem[] {
  const map: { [key: string]: GroceryItem } = {};

  meals.forEach(meal => {
    meal.recipe.ingredients.forEach(ing => {
      // Normalize name for grouping (e.g. lowercase, trimmed)
      const key = `${ing.name.toLowerCase().trim()}_${ing.unit.toLowerCase().trim()}`;
      const scaledQty = ing.quantity * servingSize;
      const scaledCost = ing.estimatedCost * servingSize;

      if (!map[key]) {
        map[key] = {
          name: ing.name,
          totalQuantity: 0,
          unit: ing.unit,
          totalCost: 0,
          mealsUsedIn: []
        };
      }

      map[key].totalQuantity += scaledQty;
      map[key].totalCost += scaledCost;
      
      const mealInfo = `${meal.date} (${meal.type.charAt(0).toUpperCase() + meal.type.slice(1)})`;
      if (!map[key].mealsUsedIn.includes(mealInfo)) {
        map[key].mealsUsedIn.push(mealInfo);
      }
    });
  });

  return Object.values(map).map(item => ({
    ...item,
    totalQuantity: Number(item.totalQuantity.toFixed(2)),
    totalCost: Number(item.totalCost.toFixed(2))
  })).sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Exports the grocery items list to a CSV string.
 */
export function exportGroceryToCSV(items: GroceryItem[]): string {
  const headers = ['Ingredient Name', 'Total Quantity', 'Unit', 'Total Estimated Cost ($)', 'Used in Meals'];
  const rows = items.map(item => [
    `"${item.name.replace(/"/g, '""')}"`,
    item.totalQuantity,
    `"${item.unit.replace(/"/g, '""')}"`,
    item.totalCost.toFixed(2),
    `"${item.mealsUsedIn.join(', ').replace(/"/g, '""')}"`
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}
