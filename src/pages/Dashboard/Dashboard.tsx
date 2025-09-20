import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  TrendingUp, 
  Clock, 
  Target, 
  Lightbulb, 
  Brain,
  BarChart3,
  Calendar,
  ArrowRight
} from 'lucide-react';
import { useProjectStore } from '@/modules/storage/projectStore';
import { DecisionProject } from '@/types';
import { clsx } from 'clsx';

export const Dashboard: React.FC = () => {
  const { projects, getProjectStats } = useProjectStore();
  const stats = getProjectStats();
  
  // 最近的项目
  const recentProjects = projects
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);
  
  // 快速操作
  const quickActions = [
    {
      title: 'SWOT分析',
      description: '分析优势、劣势、机会和威胁',
      icon: Target,
      href: '/decision/swot/new',
      color: 'bg-blue-500',
    },
    {
      title: '思维导图',
      description: '可视化思维整理和创意生成',
      icon: Lightbulb,
      href: '/brainstorm/mindmap/new',
      color: 'bg-green-500',
    },
    {
      title: '决策树',
      description: '构建决策路径和概率分析',
      icon: BarChart3,
      href: '/decision/tree/new',
      color: 'bg-purple-500',
    },
    {
      title: 'AI智能分析',
      description: '获取AI驱动的决策建议',
      icon: Brain,
      href: '/ai-analysis/new',
      color: 'bg-orange-500',
    },
  ];
  
  return (
    <div className="space-y-6">
      {/* 欢迎区域 */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">欢迎使用AI决策机</h1>
        <p className="text-primary-100 mb-4">
          智能决策支持系统，帮助您做出更好的决策
        </p>
        <Link
          to="/decision/swot/new"
          className="inline-flex items-center px-4 py-2 bg-white text-primary-600 rounded-md hover:bg-gray-50 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          开始新项目
        </Link>
      </div>
      
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="总项目数"
          value={stats.total}
          icon={BarChart3}
          color="text-blue-600"
          bgColor="bg-blue-100"
        />
        <StatCard
          title="决策分析"
          value={stats.byType.decision || 0}
          icon={Target}
          color="text-green-600"
          bgColor="bg-green-100"
        />
        <StatCard
          title="头脑风暴"
          value={stats.byType.brainstorm || 0}
          icon={Lightbulb}
          color="text-purple-600"
          bgColor="bg-purple-100"
        />
        <StatCard
          title="进行中"
          value={stats.byStatus.in_progress || 0}
          icon={Clock}
          color="text-orange-600"
          bgColor="bg-orange-100"
        />
      </div>
      
      {/* 快速操作 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          快速开始
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.title}
                to={action.href}
                className="group p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-300 hover:shadow-md transition-all"
              >
                <div className={clsx(
                  'w-10 h-10 rounded-lg flex items-center justify-center mb-3',
                  action.color
                )}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-medium text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400">
                  {action.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
      
      {/* 最近项目 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            最近项目
          </h2>
          <Link
            to="/history"
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center"
          >
            查看全部
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        
        {recentProjects.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              还没有项目
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              创建您的第一个决策分析项目
            </p>
            <Link
              to="/decision/swot/new"
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              创建项目
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// 统计卡片组件
interface StatCardProps {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color, bgColor }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className={clsx('w-12 h-12 rounded-lg flex items-center justify-center', bgColor)}>
          <Icon className={clsx('w-6 h-6', color)} />
        </div>
      </div>
    </div>
  );
};

// 项目卡片组件
interface ProjectCardProps {
  project: DecisionProject;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const getMethodName = (method: string) => {
    const methodNames: { [key: string]: string } = {
      swot: 'SWOT分析',
      decision_tree: '决策树',
      pros_cons: '优缺点分析',
      mind_map: '思维导图',
      six_hats: '六顶思考帽',
      scamper: '奔驰法',
    };
    return methodNames[method] || method;
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return '已完成';
      case 'in_progress':
        return '进行中';
      default:
        return '草稿';
    }
  };
  
  return (
    <Link
      to={`/${project.type}/${project.method}/${project.id}`}
      className="block p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-300 hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-medium text-gray-900 dark:text-white truncate">
          {project.title}
        </h3>
        <span className={clsx(
          'px-2 py-1 text-xs rounded-full',
          getStatusColor(project.status)
        )}>
          {getStatusText(project.status)}
        </span>
      </div>
      
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">
        {project.description}
      </p>
      
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>{getMethodName(project.method)}</span>
        <div className="flex items-center">
          <Calendar className="w-3 h-3 mr-1" />
          {new Date(project.updatedAt).toLocaleDateString()}
        </div>
      </div>
    </Link>
  );
};