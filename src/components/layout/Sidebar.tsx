import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  TreeDeciduous, 
  Lightbulb, 
  History, 
  Settings,
  Brain,
  Target,
  Zap,
  X
} from 'lucide-react';
import { clsx } from 'clsx';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
}

const navigation: NavItem[] = [
  {
    name: '仪表板',
    href: '/dashboard',
    icon: LayoutDashboard,
    description: '项目概览和快速访问'
  },
  {
    name: '决策分析',
    href: '/decision',
    icon: Target,
    description: 'SWOT、决策树等分析方法'
  },
  {
    name: '头脑风暴',
    href: '/brainstorm',
    icon: Lightbulb,
    description: '思维导图、六顶思考帽等'
  },
  {
    name: 'AI智能分析',
    href: '/ai-analysis',
    icon: Brain,
    description: 'AI驱动的决策建议'
  },
  {
    name: '历史记录',
    href: '/history',
    icon: History,
    description: '查看过往决策项目'
  },
  {
    name: '设置',
    href: '/settings',
    icon: Settings,
    description: 'AI配置和系统设置'
  },
];

const quickActions = [
  {
    name: '新建SWOT分析',
    href: '/decision/swot/new',
    icon: TreeDeciduous,
  },
  {
    name: '新建思维导图',
    href: '/brainstorm/mindmap/new',
    icon: Zap,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const location = useLocation();
  
  const isActive = (href: string) => {
    if (href === '/dashboard' && location.pathname === '/') return true;
    return location.pathname.startsWith(href);
  };
  
  return (
    <>
      {/* 桌面端侧边栏 */}
      <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:border-r lg:border-gray-200 dark:lg:border-gray-700 lg:bg-white dark:lg:bg-gray-800">
        <SidebarContent 
          navigation={navigation}
          quickActions={quickActions}
          isActive={isActive}
          onClose={onClose}
        />
      </div>
      
      {/* 移动端侧边栏 */}
      <div className={clsx(
        'fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out lg:hidden',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        <SidebarContent 
          navigation={navigation}
          quickActions={quickActions}
          isActive={isActive}
          onClose={onClose}
          showCloseButton
        />
      </div>
    </>
  );
};

interface SidebarContentProps {
  navigation: NavItem[];
  quickActions: NavItem[];
  isActive: (href: string) => boolean;
  onClose: () => void;
  showCloseButton?: boolean;
}

const SidebarContent: React.FC<SidebarContentProps> = ({ 
  navigation, 
  quickActions, 
  isActive, 
  onClose, 
  showCloseButton 
}) => {
  return (
    <div className="flex flex-col h-full">
      {/* Logo和关闭按钮 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-semibold text-gray-900 dark:text-white">
            AI决策机
          </span>
        </div>
        
        {showCloseButton && (
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        )}
      </div>
      
      {/* 导航菜单 */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={onClose}
                className={clsx(
                  'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                  active
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                )}
              >
                <Icon className={clsx(
                  'mr-3 w-5 h-5 flex-shrink-0',
                  active
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300'
                )} />
                <div className="flex-1">
                  <div>{item.name}</div>
                  {item.description && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {item.description}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
        
        {/* 快速操作 */}
        <div className="pt-6">
          <h3 className="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            快速操作
          </h3>
          <div className="mt-2 space-y-1">
            {quickActions.map((item) => {
              const Icon = item.icon;
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={onClose}
                  className="group flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
                >
                  <Icon className="mr-3 w-4 h-4 text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
      
      {/* 底部设置 */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/settings"
          onClick={onClose}
          className="group flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
        >
          <Settings className="mr-3 w-5 h-5 text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300" />
          设置
        </Link>
      </div>
    </div>
  );
};