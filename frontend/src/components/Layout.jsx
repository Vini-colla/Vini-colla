import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  TrendingUp, 
  Target, 
  Lightbulb, 
  Zap,
  PlusCircle,
  User,
  Menu,
  X
} from 'lucide-react';
import { Button } from './ui/button';
import { profileAPI } from '../services/api';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/planilha', label: 'Planilha', icon: FileSpreadsheet },
    { path: '/investimentos', label: 'Investimentos', icon: TrendingUp },
    { path: '/metas', label: 'Metas', icon: Target },
    { path: '/estrategias', label: 'Estratégias', icon: Zap },
    { path: '/renda-extra', label: 'Renda Extra', icon: PlusCircle },
    { path: '/perfil', label: 'Meu Perfil', icon: User },
    { path: '/dicas', label: 'Dicas IA', icon: Lightbulb }
  ];

  useEffect(() => {
    loadProfile();
    
    // Listen for profile updates
    const handleProfileUpdate = () => {
      setTimeout(loadProfile, 500); // Small delay to ensure save completed
    };
    
    window.addEventListener('profileUpdated', handleProfileUpdate);
    
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, []);

  // Reload profile when location changes to /perfil (after profile creation/update)
  useEffect(() => {
    if (location.pathname === '/perfil') {
      // Small delay to ensure profile was saved
      const timer = setTimeout(loadProfile, 1000);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  const loadProfile = async () => {
    try {
      setProfileLoading(true);
      const response = await profileAPI.get();
      setProfile(response.data);
    } catch (error) {
      // Profile doesn't exist yet - this is normal for new users
      setProfile(null);
    } finally {
      setProfileLoading(false);
    }
  };

  const getProfileDisplayName = () => {
    if (profile?.nome) {
      return profile.nome.split(' ')[0]; // First name only
    }
    return 'Usuário';
  };

  const getProfileRole = () => {
    if (profile?.profissao) {
      return profile.profissao;
    }
    return 'Investidor';
  };

  const getProfileInitials = () => {
    if (profile?.nome) {
      const names = profile.nome.split(' ');
      if (names.length >= 2) {
        return `${names[0][0]}${names[1][0]}`.toUpperCase();
      }
      return names[0][0].toUpperCase();
    }
    return 'U';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="bg-white/80 backdrop-blur-sm"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      {/* Sidebar */}
      <div className={cn(
        "fixed left-0 top-0 h-full w-64 bg-white/90 backdrop-blur-md border-r border-emerald-200 transform transition-transform duration-300 z-40",
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="p-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            FinanceIA
          </h1>
          <p className="text-sm text-gray-600 mt-1">Planilha Inteligente</p>
        </div>

        <nav className="px-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                  isActive 
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25" 
                    : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-700"
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <div className="bg-gradient-to-r from-emerald-100 to-teal-100 rounded-xl p-4">
            {profileLoading ? (
              <div className="animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                  <div>
                    <div className="h-4 bg-gray-300 rounded w-20 mb-1"></div>
                    <div className="h-3 bg-gray-300 rounded w-16"></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold">
                  {getProfileInitials()}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{getProfileDisplayName()}</p>
                  <p className="text-xs text-gray-600">{getProfileRole()}</p>
                </div>
              </div>
            )}
            
            {!profile && !profileLoading && (
              <div className="mt-3">
                <Link 
                  to="/perfil"
                  className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  Complete seu perfil →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:ml-64 min-h-screen">
        <main className="p-6 pt-16 lg:pt-6">
          {children}
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;