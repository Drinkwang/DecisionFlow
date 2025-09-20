import React, { useState } from 'react';
import { Plus, Trash2, Save, TrendingUp, TrendingDown, Scale, Star } from 'lucide-react';
import { clsx } from 'clsx';

interface ProsConsItem {
  id: string;
  text: string;
  weight: number; // 1-5
  impact: number; // 1-5
}

interface ProsConsProject {
  id: string;
  name: string;
  description: string;
  question: string;
  pros: ProsConsItem[];
  cons: ProsConsItem[];
  createdAt: string;
  updatedAt: string;
}

export const ProsConsAnalysis: React.FC = () => {
  const [project, setProject] = useState<ProsConsProject>({
    id: 'pc-' + Date.now(),
    name: '新优缺点分析',
    description: '',
    question: '',
    pros: [],
    cons: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  const [newProText, setNewProText] = useState('');
  const [newConText, setNewConText] = useState('');

  // 添加优点
  const addPro = () => {
    if (!newProText.trim()) return;
    
    const newPro: ProsConsItem = {
      id: 'pro-' + Date.now(),
      text: newProText.trim(),
      weight: 3,
      impact: 3
    };
    
    setProject(prev => ({
      ...prev,
      pros: [...prev.pros, newPro],
      updatedAt: new Date().toISOString()
    }));
    
    setNewProText('');
  };

  // 添加缺点
  const addCon = () => {
    if (!newConText.trim()) return;
    
    const newCon: ProsConsItem = {
      id: 'con-' + Date.now(),
      text: newConText.trim(),
      weight: 3,
      impact: 3
    };
    
    setProject(prev => ({
      ...prev,
      cons: [...prev.cons, newCon],
      updatedAt: new Date().toISOString()
    }));
    
    setNewConText('');
  };

  // 删除项目
  const removeItem = (id: string, type: 'pros' | 'cons') => {
    setProject(prev => ({
      ...prev,
      [type]: prev[type].filter(item => item.id !== id),
      updatedAt: new Date().toISOString()
    }));
  };

  // 更新项目
  const updateItem = (id: string, type: 'pros' | 'cons', updates: Partial<ProsConsItem>) => {
    setProject(prev => ({
      ...prev,
      [type]: prev[type].map(item => 
        item.id === id ? { ...item, ...updates } : item
      ),
      updatedAt: new Date().toISOString()
    }));
  };

  // 计算总分
  const calculateScore = (items: ProsConsItem[]) => {
    return items.reduce((sum, item) => sum + (item.weight * item.impact), 0);
  };

  const prosScore = calculateScore(project.pros);
  const consScore = calculateScore(project.cons);
  const totalScore = prosScore - consScore;

  // 渲染评分星星
  const renderStars = (value: number, onChange: (value: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onClick={() => onChange(star)}
            className={clsx(
              'w-4 h-4 transition-colors',
              star <= value ? 'text-yellow-400' : 'text-gray-300'
            )}
          >
            <Star className="w-full h-full fill-current" />
          </button>
        ))}
      </div>
    );
  };

  // 渲染项目列表
  const renderItems = (items: ProsConsItem[], type: 'pros' | 'cons') => {
    const isPositive = type === 'pros';
    const bgColor = isPositive ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20';
    const borderColor = isPositive ? 'border-green-200 dark:border-green-800' : 'border-red-200 dark:border-red-800';
    
    return (
      <div className="space-y-3">
        {items.map(item => (
          <div key={item.id} className={clsx('p-4 rounded-lg border', bgColor, borderColor)}>
            <div className="flex items-start justify-between mb-3">
              <textarea
                value={item.text}
                onChange={(e) => updateItem(item.id, type, { text: e.target.value })}
                className="flex-1 bg-transparent border-none resize-none text-sm focus:outline-none focus:ring-0"
                rows={2}
                placeholder={isPositive ? '输入优点...' : '输入缺点...'}
              />
              <button
                onClick={() => removeItem(item.id, type)}
                className="ml-2 text-red-500 hover:text-red-700 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-gray-600 dark:text-gray-400 mb-1">重要性</label>
                {renderStars(item.weight, (value) => updateItem(item.id, type, { weight: value }))}
              </div>
              <div>
                <label className="block text-gray-600 dark:text-gray-400 mb-1">影响程度</label>
                {renderStars(item.impact, (value) => updateItem(item.id, type, { impact: value }))}
              </div>
            </div>
            
            <div className="mt-2 text-right">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                得分: {item.weight * item.impact}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">优缺点分析</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              系统性地分析决策的正面和负面因素
            </p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
              <Save className="w-4 h-4 mr-2 inline" />
              保存项目
            </button>
          </div>
        </div>

        {/* 项目信息 */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                项目名称
              </label>
              <input
                type="text"
                value={project.name}
                onChange={(e) => setProject(prev => ({ ...prev, name: e.target.value }))}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                项目描述
              </label>
              <input
                type="text"
                value={project.description}
                onChange={(e) => setProject(prev => ({ ...prev, description: e.target.value }))}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="简要描述这个决策..."
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              决策问题
            </label>
            <textarea
              value={project.question}
              onChange={(e) => setProject(prev => ({ ...prev, question: e.target.value }))}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              rows={2}
              placeholder="详细描述需要决策的问题..."
            />
          </div>
        </div>
      </div>

      {/* 分析结果概览 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          分析结果
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center mb-2">
              <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
              <h3 className="font-medium text-green-900 dark:text-green-100">优点总分</h3>
            </div>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {prosScore}
            </p>
          </div>
          
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <div className="flex items-center mb-2">
              <TrendingDown className="w-5 h-5 text-red-600 mr-2" />
              <h3 className="font-medium text-red-900 dark:text-red-100">缺点总分</h3>
            </div>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {consScore}
            </p>
          </div>
          
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center mb-2">
              <Scale className="w-5 h-5 text-blue-600 mr-2" />
              <h3 className="font-medium text-blue-900 dark:text-blue-100">净得分</h3>
            </div>
            <p className={clsx(
              'text-2xl font-bold',
              totalScore > 0 ? 'text-green-600 dark:text-green-400' : 
              totalScore < 0 ? 'text-red-600 dark:text-red-400' : 
              'text-gray-600 dark:text-gray-400'
            )}>
              {totalScore > 0 ? '+' : ''}{totalScore}
            </p>
          </div>
          
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <h3 className="font-medium text-purple-900 dark:text-purple-100 mb-2">建议</h3>
            <p className="text-sm text-purple-700 dark:text-purple-300">
              {totalScore > 10 ? '强烈推荐' : 
               totalScore > 0 ? '建议采纳' : 
               totalScore > -10 ? '需要慎重考虑' : '不建议采纳'}
            </p>
          </div>
        </div>
      </div>

      {/* 优缺点分析 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 优点 */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
              优点 ({project.pros.length})
            </h2>
          </div>
          
          {/* 添加优点 */}
          <div className="mb-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={newProText}
                onChange={(e) => setNewProText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addPro();
                  }
                }}
                className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="添加一个优点..."
              />
              <button
                onClick={addPro}
                className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {/* 优点列表 */}
          {project.pros.length > 0 ? (
            renderItems(project.pros, 'pros')
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>还没有添加优点</p>
              <p className="text-sm">点击上方输入框添加第一个优点</p>
            </div>
          )}
        </div>

        {/* 缺点 */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <TrendingDown className="w-5 h-5 text-red-600 mr-2" />
              缺点 ({project.cons.length})
            </h2>
          </div>
          
          {/* 添加缺点 */}
          <div className="mb-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={newConText}
                onChange={(e) => setNewConText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCon();
                  }
                }}
                className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="添加一个缺点..."
              />
              <button
                onClick={addCon}
                className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {/* 缺点列表 */}
          {project.cons.length > 0 ? (
            renderItems(project.cons, 'cons')
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <TrendingDown className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>还没有添加缺点</p>
              <p className="text-sm">点击上方输入框添加第一个缺点</p>
            </div>
          )}
        </div>
      </div>

      {/* 使用说明 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          使用说明
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">评分标准</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• <strong>重要性：</strong>该因素对决策的重要程度（1-5星）</li>
              <li>• <strong>影响程度：</strong>该因素的实际影响力（1-5星）</li>
              <li>• <strong>得分计算：</strong>重要性 × 影响程度</li>
              <li>• <strong>净得分：</strong>优点总分 - 缺点总分</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">决策建议</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• <strong>净得分 &gt; 10：</strong>强烈推荐采纳</li>
              <li>• <strong>净得分 0-10：</strong>建议采纳</li>
              <li>• <strong>净得分 -10-0：</strong>需要慎重考虑</li>
              <li>• <strong>净得分 &lt; -10：</strong>不建议采纳</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};