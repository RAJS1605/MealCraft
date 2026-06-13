import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { compileGroceryList, exportGroceryToCSV } from '../services';
import type { MealPlan, UserPreferences, GroceryItem } from '../types';
import { 
  ShoppingBasket, 
  ArrowLeft, 
  Download, 
  CheckSquare, 
  Square, 
  Info,
  DollarSign,
  Layers,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function GroceryPage() {
  const navigate = useNavigate();
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  // Load state on mount
  useEffect(() => {
    const savedPlan = localStorage.getItem('mealPlan');
    const savedPrefs = localStorage.getItem('mealPreferences');

    if (savedPlan && savedPrefs) {
      try {
        const parsedPlan = JSON.parse(savedPlan) as MealPlan;
        const parsedPrefs = JSON.parse(savedPrefs) as UserPreferences;
        
        setMealPlan(parsedPlan);
        setPreferences(parsedPrefs);
        
        // Compile full grocery items (with mealsUsedIn details)
        const compiled = compileGroceryList(parsedPlan.meals, parsedPrefs.servingSize);
        setGroceryItems(compiled);
      } catch (e) {
        console.error('Error loading grocery data:', e);
      }
    }
  }, []);

  const toggleCheck = (name: string) => {
    setCheckedItems(prev => {
      if (prev.includes(name)) {
        return prev.filter(item => item !== name);
      } else {
        return [...prev, name];
      }
    });
  };

  const toggleExpand = (name: string) => {
    setExpandedItem(prev => (prev === name ? null : name));
  };

  const handleExportCSV = () => {
    if (groceryItems.length === 0) return;
    try {
      const csvContent = exportGroceryToCSV(groceryItems);
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `grocery_list_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error('Error exporting CSV:', e);
    }
  };

  if (!mealPlan || !preferences || groceryItems.length === 0) {
    return (
      <div className="text-center py-16 max-w-md mx-auto">
        <div className="bg-brand-50 text-brand-700 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBasket className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-stone-900 mb-3">No Grocery List Found</h2>
        <p className="text-stone-600 mb-8">
          We couldn't compile a grocery list because you don't have an active meal plan.
        </p>
        <button
          onClick={() => navigate('/')}
          className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md cursor-pointer"
        >
          Generate a Plan First
        </button>
      </div>
    );
  }

  // Calculate bill and completion metrics
  const totalCost = groceryItems.reduce((acc, item) => acc + item.totalCost, 0);
  const checkedCost = groceryItems
    .filter(item => checkedItems.includes(item.name))
    .reduce((acc, item) => acc + item.totalCost, 0);

  return (
    <div className="space-y-10">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-stone-200">
        <div>
          <span className="bg-brand-100 text-brand-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Step 3: Export & Shop
          </span>
          <h1 className="text-4xl font-extrabold text-stone-900 tracking-tight mt-3">
            Consolidated Grocery List
          </h1>
          <p className="text-stone-600 mt-1">
            Aggregated and scaled ingredients for a weekly plan of <span className="font-semibold text-stone-850">{preferences.servingSize} {preferences.servingSize === 1 ? 'person' : 'people'}</span>.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate('/meal-plan')}
            className="flex items-center gap-2 bg-white hover:bg-stone-50 text-stone-700 font-bold px-4 py-2.5 rounded-xl border border-stone-200 transition-all shadow-xs hover:shadow-md cursor-pointer text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Menu
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold px-5 py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg cursor-pointer text-sm active:scale-95"
          >
            <Download className="h-4 w-4" />
            Export to CSV
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Cost */}
        <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs flex items-center gap-4">
          <div className="bg-brand-50 text-brand-600 p-3.5 rounded-2xl">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-stone-400 uppercase tracking-wider">Total Bill (Estimated)</div>
            <div className="text-2xl font-black text-stone-900 mt-0.5">${totalCost.toFixed(2)}</div>
          </div>
        </div>

        {/* Checked/Unchecked Count */}
        <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs flex items-center gap-4">
          <div className="bg-brand-50 text-brand-600 p-3.5 rounded-2xl">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-stone-400 uppercase tracking-wider">Items Checked Off</div>
            <div className="text-2xl font-black text-stone-900 mt-0.5">
              {checkedItems.length} <span className="text-stone-400 text-lg font-normal">/ {groceryItems.length} total</span>
            </div>
          </div>
        </div>

        {/* Selected Cost Progress */}
        <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs flex items-center gap-4">
          <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-2xl">
            <CheckSquare className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="text-xs font-bold text-stone-400 uppercase tracking-wider">Cart Total</div>
            <div className="text-2xl font-black text-emerald-800 mt-0.5">
              ${checkedCost.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Grocery Items List */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-md overflow-hidden">
        <div className="bg-stone-50/50 border-b border-stone-200/80 px-6 py-4 flex items-center justify-between">
          <h3 className="font-extrabold text-stone-800">Shopping Checklist</h3>
          <span className="text-xs text-stone-500 font-medium">Click items to mark them as collected</span>
        </div>

        <ul className="divide-y divide-stone-100">
          {groceryItems.map((item) => {
            const isChecked = checkedItems.includes(item.name);
            const isExpanded = expandedItem === item.name;

            return (
              <li 
                key={item.name} 
                className={`transition-colors duration-150 ${isChecked ? 'bg-stone-50/60' : 'bg-white hover:bg-stone-50/30'}`}
              >
                <div className="flex items-center justify-between px-6 py-4 gap-4">
                  {/* Left part: checkbox and name */}
                  <div 
                    onClick={() => toggleCheck(item.name)}
                    className="flex-1 flex items-center gap-4 cursor-pointer select-none"
                  >
                    <div className={`transition-colors duration-100 ${isChecked ? 'text-brand-500' : 'text-stone-400'}`}>
                      {isChecked ? (
                        <CheckSquare className="h-5.5 w-5.5 fill-brand-50" />
                      ) : (
                        <Square className="h-5.5 w-5.5" />
                      )}
                    </div>
                    <div>
                      <span className={`font-bold text-base transition-all duration-200 ${isChecked ? 'text-stone-400 line-through' : 'text-stone-850'}`}>
                        {item.name}
                      </span>
                      <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-md ${isChecked ? 'bg-stone-200/50 text-stone-400' : 'bg-brand-50 text-brand-800'}`}>
                        {item.totalQuantity} {item.unit}
                      </span>
                    </div>
                  </div>

                  {/* Right part: cost and expand drawer */}
                  <div className="flex items-center gap-4">
                    <span className={`font-bold text-sm ${isChecked ? 'text-stone-400' : 'text-stone-700'}`}>
                      ${item.totalCost.toFixed(2)}
                    </span>
                    <button
                      onClick={() => toggleExpand(item.name)}
                      className="text-stone-400 hover:text-stone-600 p-1 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors"
                      title="Show recipe details"
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Drawer: Shows where it is used */}
                {isExpanded && (
                  <div className="bg-stone-50/80 px-6 py-3.5 border-t border-b border-stone-100 text-xs text-stone-600 space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-stone-500 uppercase tracking-wide">
                      <Info className="h-3.5 w-3.5" />
                      Used in recipes:
                    </div>
                    <div className="flex flex-wrap gap-1.5 pl-5">
                      {item.mealsUsedIn.map(meal => (
                        <span key={meal} className="bg-white border border-stone-200/60 px-2 py-1 rounded-md text-stone-700 font-medium">
                          {meal}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
