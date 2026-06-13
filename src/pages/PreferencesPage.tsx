import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateMealPlan } from '../services';
import type { UserPreferences, DietaryRestriction } from '../types';
import { Sliders, Users, DollarSign, Leaf, Sparkles, HeartPulse, Check } from 'lucide-react';

const DIETARY_OPTIONS: { value: DietaryRestriction; label: string; description: string; icon: React.ReactNode }[] = [
  { 
    value: 'vegan', 
    label: 'Vegan', 
    description: 'No animal products', 
    icon: <Leaf className="h-5 w-5 text-emerald-500" /> 
  },
  { 
    value: 'vegetarian', 
    label: 'Vegetarian', 
    description: 'No meat or fish', 
    icon: <HeartPulse className="h-5 w-5 text-teal-500" /> 
  },
  { 
    value: 'gluten-free', 
    label: 'Gluten-Free', 
    description: 'Wheat & gluten free', 
    icon: <Sparkles className="h-5 w-5 text-amber-500" /> 
  }
];

const BUDGET_PRESETS = [
  { label: 'Budget ($50)', value: 50, desc: 'Frugal & simple meals' },
  { label: 'Balanced ($120)', value: 120, desc: 'Standard variety & recipes' },
  { label: 'Premium ($220)', value: 220, desc: 'Includes fresh salmon & beef' }
];

export default function PreferencesPage() {
  const navigate = useNavigate();
  
  // State variables initialized from localStorage if available
  const [budget, setBudget] = useState<number>(100);
  const [servingSize, setServingSize] = useState<number>(2);
  const [restrictions, setRestrictions] = useState<DietaryRestriction[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  useEffect(() => {
    const saved = localStorage.getItem('mealPreferences');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as UserPreferences;
        setBudget(parsed.budget || 100);
        setServingSize(parsed.servingSize || 2);
        setRestrictions(parsed.restrictions || []);
      } catch (e) {
        console.error('Error reading preferences from localStorage:', e);
      }
    }
  }, []);

  const handleDietToggle = (val: DietaryRestriction) => {
    setRestrictions(prev => {
      if (prev.includes(val)) {
        return prev.filter(item => item !== val);
      } else {
        return [...prev, val];
      }
    });
  };

  const handlePresetClick = (val: number) => {
    setBudget(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (budget <= 0 || isNaN(budget)) {
      setValidationError('Please enter a valid weekly budget greater than $0.');
      return;
    }
    if (servingSize < 1 || isNaN(servingSize)) {
      setValidationError('Serving size must be at least 1 person.');
      return;
    }

    setValidationError(null);
    setIsGenerating(true);

    // Simulate cooking/generation animation for 800ms
    setTimeout(() => {
      const preferences: UserPreferences = {
        budget,
        servingSize: Math.floor(servingSize),
        restrictions: restrictions.length > 0 ? restrictions : ['none']
      };

      try {
        const mealPlan = generateMealPlan(preferences);
        
        // Save preferences & plan
        localStorage.setItem('mealPreferences', JSON.stringify(preferences));
        localStorage.setItem('mealPlan', JSON.stringify(mealPlan));
        
        setIsGenerating(false);
        navigate('/meal-plan');
      } catch (err) {
        console.error(err);
        setValidationError('An error occurred during meal plan generation.');
        setIsGenerating(false);
      }
    }, 850);
  };

  // Estimate cost warning
  const costPerMealServing = budget / (7 * 3 * servingSize);
  const isTooTight = costPerMealServing < 2.0;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Title section */}
      <div className="text-center mb-10">
        <span className="bg-brand-100 text-brand-800 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
          Step 1: Customize Your Preferences
        </span>
        <h1 className="text-4xl font-extrabold text-stone-900 tracking-tight mt-3 mb-2">
          What are we eating this week?
        </h1>
        <p className="text-stone-600 text-lg">
          Configure your budget, serving size, and dietary restrictions to build your optimal menu.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
        {/* Progress Bar Header */}
        <div className="h-2 bg-stone-100 w-full">
          <div className="h-full bg-brand-500 rounded-r-full transition-all duration-500" style={{ width: '33.3%' }}></div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 sm:p-10 space-y-8">
          {/* Validation Alert */}
          {validationError && (
            <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-xl text-rose-800 text-sm font-medium">
              {validationError}
            </div>
          )}

          {/* Budget Input Section */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-stone-800 font-bold text-lg">
              <DollarSign className="h-5 w-5 text-brand-600" />
              Weekly Budget ($)
            </label>
            <div className="relative rounded-2xl shadow-xs">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                <span className="text-stone-400 text-lg font-medium">$</span>
              </div>
              <input
                type="number"
                value={budget || ''}
                onChange={e => {
                  const val = parseFloat(e.target.value);
                  setBudget(isNaN(val) ? 0 : val);
                }}
                className="w-full pl-9 pr-4 py-3.5 border border-stone-200 rounded-2xl text-stone-900 text-lg font-semibold focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
                placeholder="Enter amount"
                min="1"
                step="0.01"
                required
              />
            </div>

            {/* Budget Presets */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-2">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handlePresetClick(preset.value)}
                  className={`px-3 py-2 rounded-xl text-left border transition-all duration-200 ${
                    budget === preset.value
                      ? 'border-brand-500 bg-brand-50/50 ring-1 ring-brand-500'
                      : 'border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  <div className={`text-xs font-bold ${budget === preset.value ? 'text-brand-800' : 'text-stone-700'}`}>
                    {preset.label}
                  </div>
                  <div className="text-[10px] text-stone-500 leading-tight mt-0.5">{preset.desc}</div>
                </button>
              ))}
            </div>

            {/* Warning for very low budget */}
            {isTooTight && budget > 0 && (
              <div className="bg-amber-50 text-amber-800 border border-amber-200 p-3 rounded-xl text-xs mt-3 flex gap-2">
                <span>⚠️</span>
                <div>
                  <span className="font-bold">Budget warning:</span> With ${budget} weekly for {servingSize} {servingSize === 1 ? 'person' : 'people'} (~${costPerMealServing.toFixed(2)} per serving per meal), some meals may exceed your budget range. We will prioritize the cheapest options!
                </div>
              </div>
            )}
          </div>

          {/* Serving Size Section */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-stone-800 font-bold text-lg">
              <Users className="h-5 w-5 text-brand-600" />
              Serving Size
            </label>
            <div className="relative rounded-2xl shadow-xs">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                <Users className="h-5 w-5 text-stone-400" />
              </div>
              <input
                type="number"
                value={servingSize || ''}
                onChange={e => {
                  const val = parseInt(e.target.value);
                  setServingSize(isNaN(val) ? 0 : val);
                }}
                className="w-full pl-11 pr-4 py-3.5 border border-stone-200 rounded-2xl text-stone-900 text-lg font-semibold focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
                placeholder="Number of people"
                min="1"
                required
              />
            </div>
            <p className="text-xs text-stone-500">All meal quantities and costs will scale to accommodate this serving count.</p>
          </div>

          {/* Dietary Restrictions Section */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-stone-800 font-bold text-lg">
              <Sliders className="h-5 w-5 text-brand-600" />
              Dietary Restrictions
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DIETARY_OPTIONS.map((item) => {
                const isSelected = restrictions.includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleDietToggle(item.value)}
                    className={`flex items-start gap-3 p-4 rounded-2xl border text-left hover-lift cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? 'border-brand-500 bg-brand-50/20 ring-1 ring-brand-500 shadow-md'
                        : 'border-stone-200 bg-white hover:bg-stone-50/50'
                    }`}
                  >
                    <div className="mt-1">{item.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-stone-900 leading-none">{item.label}</span>
                        {isSelected && (
                          <span className="h-4 w-4 bg-brand-500 text-white rounded-full flex items-center justify-center">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500 mt-1 leading-snug">{item.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={isGenerating}
              className={`w-full py-4 px-6 rounded-2xl font-bold text-white text-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-3 ${
                isGenerating
                  ? 'bg-brand-400 cursor-not-allowed'
                  : 'bg-brand-500 hover:bg-brand-600 cursor-pointer active:scale-[0.98]'
              }`}
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Assembling Recipes...</span>
                </>
              ) : (
                <>
                  <span>Generate 7-Day Meal Plan</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
