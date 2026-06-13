import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateMealPlan } from '../services';
import type { MealPlan, UserPreferences, Recipe } from '../types';
import { 
  Calendar, 
  ArrowRight, 
  RotateCw, 
  Sliders, 
  ShoppingBasket, 
  AlertTriangle, 
  Clock, 
  Gauge, 
  DollarSign, 
  Utensils,
  X 
} from 'lucide-react';

export default function MealPlanPage() {
  const navigate = useNavigate();
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [selectedMealType, setSelectedMealType] = useState<string>('');
  const [selectedMealDay, setSelectedMealDay] = useState<string>('');

  // Load plan and preferences from localStorage
  useEffect(() => {
    const savedPlan = localStorage.getItem('mealPlan');
    const savedPrefs = localStorage.getItem('mealPreferences');

    if (savedPlan && savedPrefs) {
      try {
        setMealPlan(JSON.parse(savedPlan));
        setPreferences(JSON.parse(savedPrefs));
      } catch (e) {
        console.error('Error parsing meal plan/preferences:', e);
      }
    }
  }, []);

  const handleRegenerate = () => {
    if (!preferences) return;
    try {
      const newPlan = generateMealPlan(preferences);
      localStorage.setItem('mealPlan', JSON.stringify(newPlan));
      setMealPlan(newPlan);
    } catch (e) {
      console.error('Error regenerating meal plan:', e);
    }
  };

  if (!mealPlan || !preferences) {
    return (
      <div className="text-center py-16 max-w-md mx-auto">
        <div className="bg-brand-50 text-brand-700 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-6">
          <Calendar className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-stone-900 mb-3">No Meal Plan Found</h2>
        <p className="text-stone-600 mb-8">
          You haven't generated a meal plan yet. Let's set your budget and preferences to get started.
        </p>
        <button
          onClick={() => navigate('/')}
          className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md cursor-pointer"
        >
          Configure Preferences
        </button>
      </div>
    );
  }

  const { budget, servingSize, restrictions } = preferences;
  const isOverBudget = mealPlan.totalCost > budget;
  const budgetUtilization = Math.min((mealPlan.totalCost / budget) * 100, 100);
  const budgetDiff = Math.abs(mealPlan.totalCost - budget);

  // Group meals by day
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealsByDay = daysOfWeek.map(day => {
    const dayMeals = mealPlan.meals.filter(m => m.date === day);
    return {
      day,
      breakfast: dayMeals.find(m => m.type === 'breakfast'),
      lunch: dayMeals.find(m => m.type === 'lunch'),
      dinner: dayMeals.find(m => m.type === 'dinner')
    };
  });

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'medium': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'hard': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-stone-50 text-stone-700 border-stone-200';
    }
  };

  const handleOpenRecipe = (recipe: Recipe, type: string, day: string) => {
    setSelectedRecipe(recipe);
    setSelectedMealType(type);
    setSelectedMealDay(day);
  };

  return (
    <div className="space-y-10">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-stone-200">
        <div>
          <span className="bg-brand-100 text-brand-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Step 2: Review Your 7-Day Plan
          </span>
          <h1 className="text-4xl font-extrabold text-stone-900 tracking-tight mt-3">
            Your Personal Weekly Menu
          </h1>
          <p className="text-stone-600 mt-1">
            Tailored for <span className="font-semibold text-stone-800">{servingSize} {servingSize === 1 ? 'person' : 'people'}</span> 
            {restrictions.length > 0 && restrictions[0] !== 'none' && (
              <> with dietary filters: <span className="font-semibold text-stone-800 uppercase">{restrictions.join(', ')}</span></>
            )}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 bg-white hover:bg-stone-50 text-stone-700 font-bold px-4 py-2.5 rounded-xl border border-stone-200 transition-all shadow-xs hover:shadow-md cursor-pointer text-sm"
          >
            <Sliders className="h-4 w-4" />
            Edit Settings
          </button>
          
          <button
            onClick={handleRegenerate}
            className="flex items-center gap-2 bg-white hover:bg-stone-50 text-brand-600 font-bold px-4 py-2.5 rounded-xl border border-brand-200 transition-all shadow-xs hover:shadow-md cursor-pointer text-sm active:scale-95"
          >
            <RotateCw className="h-4 w-4" />
            Regenerate Menu
          </button>

          <button
            onClick={() => navigate('/grocery-list')}
            className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold px-5 py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg cursor-pointer text-sm active:scale-95"
          >
            <ShoppingBasket className="h-4 w-4" />
            Grocery List
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Budget Summary Card */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-md p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        {/* Metric 1 */}
        <div className="space-y-1 border-r border-stone-100 last:border-0 pr-6">
          <div className="text-xs font-bold text-stone-400 uppercase tracking-wider">Weekly Budget limit</div>
          <div className="text-3xl font-extrabold text-stone-900">${budget.toFixed(2)}</div>
        </div>

        {/* Metric 2 */}
        <div className="space-y-1 border-r border-stone-100 last:border-0 pr-6">
          <div className="text-xs font-bold text-stone-400 uppercase tracking-wider">Actual Menu Cost</div>
          <div className="text-3xl font-extrabold text-stone-900 flex items-center">
            ${mealPlan.totalCost.toFixed(2)}
            {isOverBudget ? (
              <span className="ml-2 inline-flex items-center gap-1 bg-rose-50 text-rose-700 text-xs font-bold px-2 py-0.5 rounded-md border border-rose-200">
                <AlertTriangle className="h-3 w-3" /> Over
              </span>
            ) : (
              <span className="ml-2 inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-md border border-emerald-200">
                Under
              </span>
            )}
          </div>
        </div>

        {/* Metric 3: Budget Utilization Bar */}
        <div className="space-y-3">
          <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
            <span className="text-stone-400">Budget Spent</span>
            <span className={isOverBudget ? 'text-rose-600' : 'text-emerald-600'}>
              {((mealPlan.totalCost / budget) * 100).toFixed(0)}%
            </span>
          </div>
          <div className="h-3 bg-stone-100 rounded-full overflow-hidden w-full relative">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${isOverBudget ? 'bg-rose-500' : 'bg-emerald-500'}`}
              style={{ width: `${budgetUtilization}%` }}
            ></div>
          </div>
          <div className="text-[11px] text-stone-500">
            {isOverBudget ? (
              <span className="text-rose-600 font-semibold">Exceeded your limit by ${budgetDiff.toFixed(2)}.</span>
            ) : (
              <span className="text-emerald-700 font-semibold">Remaining surplus of ${budgetDiff.toFixed(2)}!</span>
            )}
          </div>
        </div>
      </div>

      {/* 7 Day Grid */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
          <Utensils className="h-6 w-6 text-brand-500" />
          Weekly Menu Schedule
        </h2>
        
        <div className="grid grid-cols-1 gap-6">
          {mealsByDay.map(({ day, breakfast, lunch, dinner }) => (
            <div key={day} className="bg-white rounded-3xl border border-stone-200/80 shadow-xs hover:shadow-md transition-all p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Day column */}
              <div className="lg:col-span-2 border-b lg:border-b-0 lg:border-r border-stone-100 pb-4 lg:pb-0 lg:pr-6">
                <span className="text-xs uppercase font-extrabold text-brand-600 tracking-widest">Day schedule</span>
                <h3 className="text-2xl font-black text-stone-900 mt-1">{day}</h3>
                <div className="mt-2 text-stone-400 text-xs font-semibold">
                  Cost: ${(
                    (breakfast?.totalCost || 0) + 
                    (lunch?.totalCost || 0) + 
                    (dinner?.totalCost || 0)
                  ).toFixed(2)}
                </div>
              </div>

              {/* Meals column */}
              <div className="lg:col-span-10 grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Breakfast Card */}
                {breakfast && (
                  <div 
                    onClick={() => handleOpenRecipe(breakfast.recipe, 'Breakfast', day)}
                    className="group bg-stone-50/50 hover:bg-stone-50 border border-stone-200/50 hover:border-brand-300 rounded-2xl p-4 transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-xs relative overflow-hidden"
                  >
                    <span className="text-[10px] uppercase font-bold text-brand-600 block tracking-wider mb-1">Breakfast</span>
                    <h4 className="font-extrabold text-stone-900 group-hover:text-brand-800 line-clamp-1 transition-colors">{breakfast.recipe.name}</h4>
                    <div className="flex items-center gap-3 mt-3 text-xs text-stone-500 font-medium">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {breakfast.recipe.prepTime}m</span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border uppercase ${getDifficultyColor(breakfast.recipe.difficulty)}`}>
                        {breakfast.recipe.difficulty}
                      </span>
                    </div>
                    <div className="absolute right-4 bottom-4 text-xs font-bold text-stone-700 bg-white border border-stone-200 px-2 py-0.5 rounded-lg shadow-2xs">
                      ${breakfast.totalCost.toFixed(2)}
                    </div>
                  </div>
                )}

                {/* Lunch Card */}
                {lunch && (
                  <div 
                    onClick={() => handleOpenRecipe(lunch.recipe, 'Lunch', day)}
                    className="group bg-stone-50/50 hover:bg-stone-50 border border-stone-200/50 hover:border-brand-300 rounded-2xl p-4 transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-xs relative overflow-hidden"
                  >
                    <span className="text-[10px] uppercase font-bold text-brand-600 block tracking-wider mb-1">Lunch</span>
                    <h4 className="font-extrabold text-stone-900 group-hover:text-brand-800 line-clamp-1 transition-colors">{lunch.recipe.name}</h4>
                    <div className="flex items-center gap-3 mt-3 text-xs text-stone-500 font-medium">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {lunch.recipe.prepTime}m</span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border uppercase ${getDifficultyColor(lunch.recipe.difficulty)}`}>
                        {lunch.recipe.difficulty}
                      </span>
                    </div>
                    <div className="absolute right-4 bottom-4 text-xs font-bold text-stone-700 bg-white border border-stone-200 px-2 py-0.5 rounded-lg shadow-2xs">
                      ${lunch.totalCost.toFixed(2)}
                    </div>
                  </div>
                )}

                {/* Dinner Card */}
                {dinner && (
                  <div 
                    onClick={() => handleOpenRecipe(dinner.recipe, 'Dinner', day)}
                    className="group bg-stone-50/50 hover:bg-stone-50 border border-stone-200/50 hover:border-brand-300 rounded-2xl p-4 transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-xs relative overflow-hidden"
                  >
                    <span className="text-[10px] uppercase font-bold text-brand-600 block tracking-wider mb-1">Dinner</span>
                    <h4 className="font-extrabold text-stone-900 group-hover:text-brand-800 line-clamp-1 transition-colors">{dinner.recipe.name}</h4>
                    <div className="flex items-center gap-3 mt-3 text-xs text-stone-500 font-medium">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {dinner.recipe.prepTime}m</span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border uppercase ${getDifficultyColor(dinner.recipe.difficulty)}`}>
                        {dinner.recipe.difficulty}
                      </span>
                    </div>
                    <div className="absolute right-4 bottom-4 text-xs font-bold text-stone-700 bg-white border border-stone-200 px-2 py-0.5 rounded-lg shadow-2xs">
                      ${dinner.totalCost.toFixed(2)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            onClick={() => setSelectedRecipe(null)}
            className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs transition-opacity"
          ></div>
          
          {/* Modal Content */}
          <div className="relative bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-stone-100 flex flex-col max-h-[90vh]">
            {/* Header banner */}
            <div className="bg-brand-50 border-b border-brand-100 p-6 flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase font-bold text-brand-700 tracking-wider">
                  {selectedMealDay} &bull; {selectedMealType}
                </span>
                <h3 className="text-2xl font-black text-stone-900 mt-1">{selectedRecipe.name}</h3>
              </div>
              <button 
                onClick={() => setSelectedRecipe(null)}
                className="text-stone-400 hover:text-stone-600 p-1.5 hover:bg-stone-200/50 rounded-lg transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable details */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Quick Specs */}
              <div className="grid grid-cols-3 gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200/60 text-center">
                <div>
                  <div className="text-[10px] font-bold text-stone-400 uppercase">Prep Time</div>
                  <div className="font-extrabold text-stone-800 mt-1 flex items-center justify-center gap-1">
                    <Clock className="h-4 w-4 text-brand-600" />
                    {selectedRecipe.prepTime}m
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-stone-400 uppercase">Difficulty</div>
                  <div className="font-extrabold text-stone-800 mt-1 flex items-center justify-center gap-1">
                    <Gauge className="h-4 w-4 text-brand-600" />
                    <span className="capitalize">{selectedRecipe.difficulty}</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-stone-400 uppercase">Cost/Serv</div>
                  <div className="font-extrabold text-stone-800 mt-1 flex items-center justify-center gap-0.5">
                    <DollarSign className="h-4 w-4 text-brand-600" />
                    {selectedRecipe.costPerServing.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Ingredients list */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-lg text-stone-900 border-b border-stone-100 pb-2">
                  Ingredients <span className="text-sm font-normal text-stone-500">(scaled for {servingSize} {servingSize === 1 ? 'person' : 'people'})</span>
                </h4>
                <ul className="divide-y divide-stone-100">
                  {selectedRecipe.ingredients.map((ing, i) => (
                    <li key={i} className="py-2.5 flex justify-between items-center text-sm">
                      <div className="font-medium text-stone-800">{ing.name}</div>
                      <div className="font-bold text-stone-900 bg-stone-100/80 px-2 py-0.5 rounded-md border border-stone-200/40">
                        {(ing.quantity * servingSize).toFixed(2).replace(/\.00$/, '')} {ing.unit}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Dietary Labels */}
              <div>
                <h4 className="font-bold text-xs uppercase text-stone-400 tracking-wider mb-2">Dietary Labels</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRecipe.dietary.map(label => (
                    <span key={label} className="bg-stone-100 border border-stone-200 text-stone-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase">
                      {label === 'none' ? 'Standard' : label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-stone-50 border-t border-stone-200/80 p-4 text-right">
              <button
                onClick={() => setSelectedRecipe(null)}
                className="bg-brand-500 hover:bg-brand-600 text-white font-bold py-2.5 px-5 rounded-xl transition-all shadow-md cursor-pointer text-sm"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
