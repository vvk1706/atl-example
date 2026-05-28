import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { BarChart3, MessageSquare, Settings, TrendingUp } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import ConversationsList from './pages/ConversationsList';
import ConversationDetail from './pages/ConversationDetail';
import Analytics from './pages/Analytics';
import SettingsPage from './pages/Settings';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex">
                <div className="flex-shrink-0 flex items-center">
                  <BarChart3 className="h-8 w-8 text-primary-600" />
                  <span className="ml-2 text-xl font-bold text-gray-900">
                    LLM Metrics
                  </span>
                </div>
                <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                  <Link
                    to="/"
                    className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-primary-500 text-sm font-medium text-gray-900"
                  >
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Dashboard
                  </Link>
                  <Link
                    to="/conversations"
                    className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-primary-500 text-sm font-medium text-gray-900"
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Conversations
                  </Link>
                  <Link
                    to="/analytics"
                    className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-primary-500 text-sm font-medium text-gray-900"
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Analytics
                  </Link>
                  <Link
                    to="/settings"
                    className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-primary-500 text-sm font-medium text-gray-900"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/conversations" element={<ConversationsList />} />
            <Route path="/conversations/:id" element={<ConversationDetail />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

// Made with Bob
