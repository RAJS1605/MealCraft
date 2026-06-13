import { HashRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import PreferencesPage from './pages/PreferencesPage';
import MealPlanPage from './pages/MealPlanPage';
import GroceryPage from './pages/GroceryPage';
import { ChefHat, ShoppingBasket, Calendar, Sliders } from 'lucide-react';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col antialiased">
        {/* Navigation Bar */}
        <header className="sticky top-0 z-50 glass-panel border-b border-stone-200/80 shadow-xs">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center gap-3">
                <div className="bg-brand-500 text-white p-2 rounded-xl shadow-md flex items-center justify-center">
                  <ChefHat className="h-6 w-6" />
                </div>
                <div>
                  <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-brand-600 to-brand-800 bg-clip-text text-transparent">
                    MealCraft
                  </span>
                  <span className="hidden sm:inline-block text-[10px] uppercase font-bold text-stone-400 block tracking-wider -mt-1">
                    7-Day Cooking Planner
                  </span>
                </div>
              </div>

              <nav className="flex space-x-1 sm:space-x-2">
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-brand-100 text-brand-900 font-semibold shadow-xs'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                    }`
                  }
                >
                  <Sliders className="h-4 w-4" />
                  <span className="hidden md:inline">Preferences</span>
                </NavLink>

                <NavLink
                  to="/meal-plan"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-brand-100 text-brand-900 font-semibold shadow-xs'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                    }`
                  }
                >
                  <Calendar className="h-4 w-4" />
                  <span className="hidden md:inline">Meal Plan</span>
                </NavLink>

                <NavLink
                  to="/grocery-list"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-brand-100 text-brand-900 font-semibold shadow-xs'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                    }`
                  }
                >
                  <ShoppingBasket className="h-4 w-4" />
                  <span className="hidden md:inline">Grocery List</span>
                </NavLink>
              </nav>
            </div>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="w-full">
            <Routes>
              <Route path="/" element={<PreferencesPage />} />
              <Route path="/meal-plan" element={<MealPlanPage />} />
              <Route path="/grocery-list" element={<GroceryPage />} />
            </Routes>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-stone-200 bg-white py-6 mt-12 text-center text-xs text-stone-500">
          <div className="max-w-6xl mx-auto px-4">
            <p className="font-medium">
              &copy; {new Date().getFullYear()} MealCraft Planner. Fresh ingredients, smart budgets.
            </p>
            <p className="text-stone-400 mt-1">
              No servers, no tracking. Everything is processed locally in your browser.
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
