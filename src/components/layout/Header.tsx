import React from 'react';
import { Menu, Search, Bell, User, Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useNotifications } from '@/hooks/useNotifications';
import { clsx } from 'clsx';

interface HeaderProps {
  onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { currentTheme, setTheme } = useTheme();
  const { notifications } = useNotifications();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showThemeMenu, setShowThemeMenu] = React.useState(false);
  const [showNotifications, setShowNotifications] = React.useState(false);
  
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const themeOptions = [
    { value: 'light', label: '浅色', icon: Sun },
    { value: 'dark', label: '深色', icon: Moon },
    { value: 'system', label: '跟随系统', icon: Monitor },
  ];
  
  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* 左侧：菜单按钮和搜索 */}
        <div className="flex items-center space-x-4">
          {/* 移动端菜单按钮 */}
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
          
          {/* 搜索框 */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索项目..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 w-64 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        {/* 右侧：通知、主题切换、用户菜单 */}
        <div className="flex items-center space-x-2">
          {/* 通知按钮 */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            
            {/* 通知下拉菜单 */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white">通知</h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                      暂无通知
                    </div>
                  ) : (
                    notifications.slice(0, 5).map((notification) => (
                      <div
                        key={notification.id}
                        className={clsx(
                          'p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700',
                          !notification.read && 'bg-blue-50 dark:bg-blue-900/20'
                        )}
                      >
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {notification.title}
                        </div>
                        {notification.message && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {notification.message}
                          </div>
                        )}
                        <div className="text-xs text-gray-400 mt-1">
                          {notification.timestamp.toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          
          {/* 主题切换 */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              {currentTheme === 'light' && <Sun className="w-5 h-5 text-gray-600 dark:text-gray-300" />}
              {currentTheme === 'dark' && <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />}
              {currentTheme === 'system' && <Monitor className="w-5 h-5 text-gray-600 dark:text-gray-300" />}
            </button>
            
            {/* 主题下拉菜单 */}
            {showThemeMenu && (
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                {themeOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.value}
                      onClick={() => {
                        setTheme(option.value as any);
                        setShowThemeMenu(false);
                      }}
                      className={clsx(
                        'w-full flex items-center px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors',
                        currentTheme === option.value && 'bg-primary-50 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                      )}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          
          {/* 用户菜单 */}
          <button className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <User className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
        </div>
      </div>
      
      {/* 点击外部关闭下拉菜单 */}
      {(showThemeMenu || showNotifications) && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => {
            setShowThemeMenu(false);
            setShowNotifications(false);
          }}
        />
      )}
    </header>
  );
};