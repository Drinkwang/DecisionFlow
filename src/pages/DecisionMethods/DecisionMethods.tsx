import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  Target, 
  TreePine, 
  Scale, 
  TrendingUp, 
  DollarSign, 
  AlertTriangle,
  BarChart3,
  Users,
  Plus
} from 'lucide-react';
import { SWOTAnalysis } from './SWOT/SWOTAnalysis';
import { DecisionTree } from './DecisionTree/DecisionTree';
import { ProsConsAnalysis } from './ProsCons/ProsConsAnalysis';
import { Brainstorm } from './Brainstorm/Brainstorm';
import { clsx } from 'clsx';

interface DecisionMethod {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  href: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  timeEstimate: string;
}

const decisionMethods: DecisionMethod[] = [
  {
    id: 'swot',
    name: 'SWOT分析',
    description: '分析优势(Strengths)、劣势(Weaknesses)、机会(Opportunities)和威胁(Threats)',
    icon: Target,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    href: '/decision/swot',
    difficulty: 'beginner',
    timeEstimate: '15-30分钟',
  },
  {
    id: 'decision_tree',
    name: '决策树',
    description: '构建决策路径，分析各种选择的概率和结果',
    icon: TreePine,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    href: '/decision/tree',
    difficulty: 'intermediate',
    timeEstimate: '30-60分钟',
  },
  {
    id: 'pros_cons',
    name: '优缺点分析',
    description: '系统性地列出和权衡各个选项的优点和缺点',
    icon: Scale,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    href: '/decision/pros-cons',
    difficulty: 'beginner',
    timeEstimate: '10-20分钟',
  },
  {
    id: 'ahp',
    name: 'AHP层次分析法',
    description: '多准则决策分析，通过层次结构分解复杂决策问题',
    icon: BarChart3,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    href: '/decision/ahp',
    difficulty: 'advanced',
    timeEstimate: '45-90分钟',
  },
  {
    id: 'cost_benefit',
    name: '成本效益分析',
    description: '量化分析投资成本与预期收益的关系',
    icon: DollarSign,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-100',
    href: '/decision/cost-benefit',
    difficulty: 'intermediate',
    timeEstimate: '30-45分钟',
  },
  {
    id: 'risk_matrix',
    name: '风险评估矩阵',
    description: '评估和可视化各种风险的概率和影响程度',
    icon: AlertTriangle,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    href: '/decision/risk-matrix',
    difficulty: 'intermediate',
    timeEstimate: '20-40分钟',
  },
  {
    id: 'pareto',
    name: '帕累托分析',
    description: '识别影响最大的关键因素，应用80/20法则',
    icon: TrendingUp,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
    href: '/decision/pareto',
    difficulty: 'beginner',
    timeEstimate: '15-25分钟',
  },
  {
    id: 'delphi',
    name: '德尔菲法',
    description: '通过专家意见收集和迭代达成共识',
    icon: Users,
    color: 'text-pink-600',
    bgColor: 'bg-pink-100',
    href: '/decision/delphi',
    difficulty: 'advanced',
    timeEstimate: '60-120分钟',
  },
];

export const DecisionMethods: React.FC = () => {
  const location = useLocation();
  const isMethodList = location.pathname === '/decision' || location.pathname === '/decision/';
  
  if (!isMethodList) {
    return (
      <Routes>
        <Route path="swot/*" element={<SWOTAnalysis />} />
        <Route path="tree/*" element={<DecisionTree />} />
        <Route path="pros-cons/*" element={<ProsConsAnalysis />} />
        <Route path="brainstorm/*" element={<Brainstorm />} />
        {/* 其他决策方法路由 */}
      </Routes>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          决策分析方法
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          选择适合的决策分析方法，系统性地分析问题并做出明智决策
        </p>
      </div>
      
      {/* 方法分类 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {decisionMethods.map((method) => (
          <MethodCard key={method.id} method={method} />
        ))}
      </div>
      
      {/* 使用指南 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          如何选择决策方法？
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">初学者</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              推荐使用SWOT分析、优缺点分析等简单直观的方法
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mx-auto mb-3">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">中级用户</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              可以尝试决策树、成本效益分析等需要一定分析技能的方法
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">高级用户</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              适合使用AHP层次分析法、德尔菲法等复杂的决策方法
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// 方法卡片组件
interface MethodCardProps {
  method: DecisionMethod;
}

const MethodCard: React.FC<MethodCardProps> = ({ method }) => {
  const Icon = method.icon;
  
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return '初级';
      case 'intermediate':
        return '中级';
      case 'advanced':
        return '高级';
      default:
        return '未知';
    }
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 hover:shadow-lg transition-all group">
      <div className="p-6">
        {/* 图标和标题 */}
        <div className="flex items-start justify-between mb-4">
          <div className={clsx(
            'w-12 h-12 rounded-lg flex items-center justify-center',
            method.bgColor
          )}>
            <Icon className={clsx('w-6 h-6', method.color)} />
          </div>
          <span className={clsx(
            'px-2 py-1 text-xs rounded-full',
            getDifficultyColor(method.difficulty)
          )}>
            {getDifficultyText(method.difficulty)}
          </span>
        </div>
        
        {/* 方法名称 */}
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400">
          {method.name}
        </h3>
        
        {/* 描述 */}
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
          {method.description}
        </p>
        
        {/* 时间估计 */}
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
          <span>预计用时: {method.timeEstimate}</span>
        </div>
        
        {/* 操作按钮 */}
        <div className="flex space-x-2">
          <Link
            to={`${method.href}/new`}
            className="flex-1 flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            开始分析
          </Link>
          <Link
            to={method.href}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            了解更多
          </Link>
        </div>
      </div>
    </div>
  );
};