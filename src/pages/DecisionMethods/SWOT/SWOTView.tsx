import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useProjectStore } from '@/modules/storage/projectStore';
import { SWOTData, SWOTItem } from '@/types';
import { 
  ArrowLeft, 
  Edit, 
  Share, 
  Download, 
  Brain,
  TrendingUp,
  AlertTriangle,
  Target,
  Shield
} from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { clsx } from 'clsx';

export const SWOTView: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotifications();
  const { getProject } = useProjectStore();
  
  const project = getProject(id!);
  
  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          项目未找到
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          请检查项目ID是否正确
        </p>
        <Link
          to="/decision"
          className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
        >
          返回决策方法
        </Link>
      </div>
    );
  }
  
  const swotData = project.data as SWOTData;
  
  const handleExport = () => {
    // 导出功能实现
    notify.info('导出功能开发中');
  };
  
  const handleShare = () => {
    // 分享功能实现
    notify.info('分享功能开发中');
  };
  
  return (
    <div className="space-y-6">
      {/* 顶部工具栏 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/decision')}
              className="flex items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回决策方法
            </button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                {project.title}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                SWOT分析 • 创建于 {new Date(project.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleShare}
              className="flex items-center px-3 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            >
              <Share className="w-4 h-4 mr-2" />
              分享
            </button>
            <button
              onClick={handleExport}
              className="flex items-center px-3 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              导出
            </button>
            <Link
              to={`/decision/swot/${id}/edit`}
              className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
            >
              <Edit className="w-4 h-4 mr-2" />
              编辑
            </Link>
          </div>
        </div>
      </div>
      
      {/* 项目描述 */}
      {project.description && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            项目描述
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {project.description}
          </p>
        </div>
      )}
      
      {/* SWOT矩阵展示 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 优势 */}
        <SWOTQuadrantView
          title="优势 (Strengths)"
          description="内部积极因素"
          icon={Shield}
          color="bg-green-50 border-green-200"
          headerColor="bg-green-100 text-green-800"
          iconColor="text-green-600"
          items={swotData.strengths}
        />
        
        {/* 劣势 */}
        <SWOTQuadrantView
          title="劣势 (Weaknesses)"
          description="内部消极因素"
          icon={AlertTriangle}
          color="bg-red-50 border-red-200"
          headerColor="bg-red-100 text-red-800"
          iconColor="text-red-600"
          items={swotData.weaknesses}
        />
        
        {/* 机会 */}
        <SWOTQuadrantView
          title="机会 (Opportunities)"
          description="外部积极因素"
          icon={TrendingUp}
          color="bg-blue-50 border-blue-200"
          headerColor="bg-blue-100 text-blue-800"
          iconColor="text-blue-600"
          items={swotData.opportunities}
        />
        
        {/* 威胁 */}
        <SWOTQuadrantView
          title="威胁 (Threats)"
          description="外部消极因素"
          icon={Target}
          color="bg-yellow-50 border-yellow-200"
          headerColor="bg-yellow-100 text-yellow-800"
          iconColor="text-yellow-600"
          items={swotData.threats}
        />
      </div>
      
      {/* 分析总结 */}
      <SWOTSummary data={swotData} />
      
      {/* AI分析建议 */}
      {project.aiAnalysis && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Brain className="w-5 h-5 text-primary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              AI智能分析
            </h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">建议</h3>
              <ul className="space-y-1">
                {project.aiAnalysis.suggestions.map((suggestion, index) => (
                  <li key={index} className="text-gray-600 dark:text-gray-300 text-sm">
                    • {suggestion}
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">风险评估</h3>
              <div className="space-y-2">
                {project.aiAnalysis.risks.map((risk, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {risk.description}
                    </span>
                    <span className={clsx(
                      'px-2 py-1 text-xs rounded-full',
                      risk.severity === 'critical' && 'bg-red-100 text-red-800',
                      risk.severity === 'high' && 'bg-orange-100 text-orange-800',
                      risk.severity === 'medium' && 'bg-yellow-100 text-yellow-800',
                      risk.severity === 'low' && 'bg-green-100 text-green-800'
                    )}>
                      {risk.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">总体建议</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                {project.aiAnalysis.recommendations}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// SWOT象限展示组件
interface SWOTQuadrantViewProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  headerColor: string;
  iconColor: string;
  items: SWOTItem[];
}

const SWOTQuadrantView: React.FC<SWOTQuadrantViewProps> = ({
  title,
  description,
  icon: Icon,
  color,
  headerColor,
  iconColor,
  items,
}) => {
  return (
    <div className={`border-2 rounded-lg ${color}`}>
      {/* 标题 */}
      <div className={`p-4 rounded-t-lg ${headerColor}`}>
        <div className="flex items-center">
          <Icon className={`w-5 h-5 mr-2 ${iconColor}`} />
          <div>
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm opacity-80">{description}</p>
          </div>
        </div>
      </div>
      
      {/* 内容区域 */}
      <div className="p-4">
        {items.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">
            暂无{title.split(' ')[0]}项目
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="bg-white rounded-md p-3 border border-gray-200">
                <p className="text-sm text-gray-900 mb-2">{item.text}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <span className="text-xs text-gray-500">权重:</span>
                      <div className="flex space-x-1">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <div
                            key={level}
                            className={clsx(
                              'w-2 h-2 rounded-full',
                              level <= item.weight ? 'bg-blue-500' : 'bg-gray-200'
                            )}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="text-xs text-gray-500">影响:</span>
                      <div className="flex space-x-1">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <div
                            key={level}
                            className={clsx(
                              'w-2 h-2 rounded-full',
                              level <= item.impact ? 'bg-green-500' : 'bg-gray-200'
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-600">
                    得分: {(item.weight * item.impact).toFixed(1)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// SWOT分析总结组件
interface SWOTSummaryProps {
  data: SWOTData;
}

const SWOTSummary: React.FC<SWOTSummaryProps> = ({ data }) => {
  const calculateScore = (items: SWOTItem[]) => {
    if (items.length === 0) return 0;
    const total = items.reduce((sum, item) => sum + (item.weight * item.impact), 0);
    return total / items.length;
  };
  
  const strengthsScore = calculateScore(data.strengths);
  const weaknessesScore = calculateScore(data.weaknesses);
  const opportunitiesScore = calculateScore(data.opportunities);
  const threatsScore = calculateScore(data.threats);
  
  const internalScore = strengthsScore - weaknessesScore;
  const externalScore = opportunitiesScore - threatsScore;
  
  const getRecommendation = () => {
    if (internalScore > 0 && externalScore > 0) {
      return {
        strategy: 'SO策略 (增长型)',
        description: '利用内部优势抓住外部机会，积极扩张和发展',
        color: 'text-green-600',
        bgColor: 'bg-green-50',
      };
    } else if (internalScore > 0 && externalScore < 0) {
      return {
        strategy: 'ST策略 (多元化)',
        description: '利用内部优势应对外部威胁，寻求多元化发展',
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
      };
    } else if (internalScore < 0 && externalScore > 0) {
      return {
        strategy: 'WO策略 (扭转型)',
        description: '克服内部劣势，抓住外部机会，寻求扭转',
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
      };
    } else {
      return {
        strategy: 'WT策略 (防御型)',
        description: '减少内部劣势，规避外部威胁，采取防御策略',
        color: 'text-red-600',
        bgColor: 'bg-red-50',
      };
    }
  };
  
  const recommendation = getRecommendation();
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        分析总结
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">
            {strengthsScore.toFixed(1)}
          </div>
          <div className="text-sm text-green-700">优势得分</div>
        </div>
        
        <div className="text-center p-4 bg-red-50 rounded-lg">
          <div className="text-2xl font-bold text-red-600">
            {weaknessesScore.toFixed(1)}
          </div>
          <div className="text-sm text-red-700">劣势得分</div>
        </div>
        
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">
            {opportunitiesScore.toFixed(1)}
          </div>
          <div className="text-sm text-blue-700">机会得分</div>
        </div>
        
        <div className="text-center p-4 bg-yellow-50 rounded-lg">
          <div className="text-2xl font-bold text-yellow-600">
            {threatsScore.toFixed(1)}
          </div>
          <div className="text-sm text-yellow-700">威胁得分</div>
        </div>
      </div>
      
      <div className={`p-4 rounded-lg ${recommendation.bgColor}`}>
        <h3 className={`font-semibold ${recommendation.color} mb-2`}>
          推荐策略: {recommendation.strategy}
        </h3>
        <p className={`text-sm ${recommendation.color}`}>
          {recommendation.description}
        </p>
      </div>
    </div>
  );
};