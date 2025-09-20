import React, { useState, useRef, useCallback } from 'react';
import { Plus, Trash2, Save, Lightbulb, Users, Target, Brain, Zap, Eye } from 'lucide-react';
import { clsx } from 'clsx';

interface IdeaNode {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  parentId?: string;
  children: string[];
  category?: string;
}

interface SixHatsIdea {
  id: string;
  text: string;
  hat: 'white' | 'red' | 'black' | 'yellow' | 'green' | 'blue';
  timestamp: string;
}

interface BrainstormProject {
  id: string;
  name: string;
  description: string;
  topic: string;
  mode: 'mindmap' | 'sixhats' | 'freeform';
  ideas: IdeaNode[];
  sixHatsIdeas: SixHatsIdea[];
  createdAt: string;
  updatedAt: string;
}

const SIX_HATS = {
  white: { name: '白帽', description: '客观事实和数据', color: 'bg-gray-100 text-gray-800', icon: '📊' },
  red: { name: '红帽', description: '情感和直觉', color: 'bg-red-100 text-red-800', icon: '❤️' },
  black: { name: '黑帽', description: '批判和风险', color: 'bg-gray-800 text-white', icon: '⚠️' },
  yellow: { name: '黄帽', description: '积极和乐观', color: 'bg-yellow-100 text-yellow-800', icon: '☀️' },
  green: { name: '绿帽', description: '创新和替代方案', color: 'bg-green-100 text-green-800', icon: '🌱' },
  blue: { name: '蓝帽', description: '控制和总结', color: 'bg-blue-100 text-blue-800', icon: '🧠' }
};

export const Brainstorm: React.FC = () => {
  const [project, setProject] = useState<BrainstormProject>({
    id: 'bs-' + Date.now(),
    name: '新头脑风暴',
    description: '',
    topic: '',
    mode: 'freeform',
    ideas: [],
    sixHatsIdeas: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  const [newIdeaText, setNewIdeaText] = useState('');
  const [selectedHat, setSelectedHat] = useState<keyof typeof SIX_HATS>('white');
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // 添加想法（自由模式）
  const addIdea = () => {
    if (!newIdeaText.trim()) return;

    const newIdea: IdeaNode = {
      id: 'idea-' + Date.now(),
      text: newIdeaText.trim(),
      x: Math.random() * 400 + 50,
      y: Math.random() * 300 + 50,
      color: `hsl(${Math.random() * 360}, 70%, 85%)`,
      children: []
    };

    setProject(prev => ({
      ...prev,
      ideas: [...prev.ideas, newIdea],
      updatedAt: new Date().toISOString()
    }));

    setNewIdeaText('');
  };

  // 添加六顶思考帽想法
  const addSixHatsIdea = () => {
    if (!newIdeaText.trim()) return;

    const newIdea: SixHatsIdea = {
      id: 'hat-' + Date.now(),
      text: newIdeaText.trim(),
      hat: selectedHat,
      timestamp: new Date().toISOString()
    };

    setProject(prev => ({
      ...prev,
      sixHatsIdeas: [...prev.sixHatsIdeas, newIdea],
      updatedAt: new Date().toISOString()
    }));

    setNewIdeaText('');
  };

  // 删除想法
  const removeIdea = (id: string) => {
    setProject(prev => ({
      ...prev,
      ideas: prev.ideas.filter(idea => idea.id !== id),
      updatedAt: new Date().toISOString()
    }));
  };

  // 删除六顶思考帽想法
  const removeSixHatsIdea = (id: string) => {
    setProject(prev => ({
      ...prev,
      sixHatsIdeas: prev.sixHatsIdeas.filter(idea => idea.id !== id),
      updatedAt: new Date().toISOString()
    }));
  };

  // 更新想法位置
  const updateIdeaPosition = (id: string, x: number, y: number) => {
    setProject(prev => ({
      ...prev,
      ideas: prev.ideas.map(idea => 
        idea.id === id ? { ...idea, x, y } : idea
      ),
      updatedAt: new Date().toISOString()
    }));
  };

  // 处理拖拽
  const handleMouseDown = (e: React.MouseEvent, nodeId: string) => {
    setDraggedNode(nodeId);
    e.preventDefault();
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!draggedNode || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    updateIdeaPosition(draggedNode, x - 50, y - 25);
  }, [draggedNode]);

  const handleMouseUp = () => {
    setDraggedNode(null);
  };

  // 渲染思维导图节点
  const renderMindMapNode = (idea: IdeaNode) => {
    return (
      <div
        key={idea.id}
        className="absolute cursor-move select-none"
        style={{
          left: idea.x,
          top: idea.y,
          backgroundColor: idea.color
        }}
        onMouseDown={(e) => handleMouseDown(e, idea.id)}
      >
        <div className="px-3 py-2 rounded-lg shadow-md border border-gray-200 min-w-[100px] max-w-[200px]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-800 break-words">
              {idea.text}
            </span>
            <button
              onClick={() => removeIdea(idea.id)}
              className="ml-2 text-red-500 hover:text-red-700 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // 渲染六顶思考帽想法
  const renderSixHatsIdeas = () => {
    const groupedIdeas = project.sixHatsIdeas.reduce((acc, idea) => {
      if (!acc[idea.hat]) acc[idea.hat] = [];
      acc[idea.hat].push(idea);
      return acc;
    }, {} as Record<string, SixHatsIdea[]>);

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(SIX_HATS).map(([hatKey, hatInfo]) => {
          const ideas = groupedIdeas[hatKey] || [];
          return (
            <div key={hatKey} className="bg-white dark:bg-gray-800 rounded-lg p-4 border">
              <div className={clsx('p-3 rounded-lg mb-4', hatInfo.color)}>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{hatInfo.icon}</span>
                  <div>
                    <h3 className="font-semibold">{hatInfo.name}</h3>
                    <p className="text-xs opacity-80">{hatInfo.description}</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {ideas.map(idea => (
                  <div key={idea.id} className="p-2 bg-gray-50 dark:bg-gray-700 rounded text-sm">
                    <div className="flex items-start justify-between">
                      <span className="flex-1">{idea.text}</span>
                      <button
                        onClick={() => removeSixHatsIdea(idea.id)}
                        className="ml-2 text-red-500 hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(idea.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
                {ideas.length === 0 && (
                  <div className="text-center py-4 text-gray-400 text-sm">
                    暂无{hatInfo.name}想法
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">头脑风暴</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              激发创意思维，探索多种可能性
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
                头脑风暴模式
              </label>
              <select
                value={project.mode}
                onChange={(e) => setProject(prev => ({ ...prev, mode: e.target.value as any }))}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="freeform">自由模式</option>
                <option value="sixhats">六顶思考帽</option>
                <option value="mindmap">思维导图</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              头脑风暴主题
            </label>
            <textarea
              value={project.topic}
              onChange={(e) => setProject(prev => ({ ...prev, topic: e.target.value }))}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              rows={2}
              placeholder="描述你想要头脑风暴的主题或问题..."
            />
          </div>
        </div>
      </div>

      {/* 统计信息 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center">
            <Lightbulb className="w-8 h-8 text-yellow-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">总想法数</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {project.mode === 'sixhats' ? project.sixHatsIdeas.length : project.ideas.length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center">
            <Brain className="w-8 h-8 text-purple-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">当前模式</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {project.mode === 'freeform' ? '自由模式' : 
                 project.mode === 'sixhats' ? '六顶思考帽' : '思维导图'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center">
            <Target className="w-8 h-8 text-blue-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">活跃度</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {project.mode === 'sixhats' ? 
                  (project.sixHatsIdeas.length > 10 ? '高' : project.sixHatsIdeas.length > 5 ? '中' : '低') :
                  (project.ideas.length > 10 ? '高' : project.ideas.length > 5 ? '中' : '低')
                }
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center">
            <Zap className="w-8 h-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">创意指数</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {Math.min(100, (project.mode === 'sixhats' ? project.sixHatsIdeas.length : project.ideas.length) * 10)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 添加想法区域 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          添加新想法
        </h2>
        
        {project.mode === 'sixhats' && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              选择思考帽
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SIX_HATS).map(([hatKey, hatInfo]) => (
                <button
                  key={hatKey}
                  onClick={() => setSelectedHat(hatKey as keyof typeof SIX_HATS)}
                  className={clsx(
                    'px-3 py-2 rounded-lg text-sm font-medium transition-all',
                    hatInfo.color,
                    selectedHat === hatKey ? 'ring-2 ring-primary-500' : ''
                  )}
                >
                  {hatInfo.icon} {hatInfo.name}
                </button>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex gap-2">
          <input
            type="text"
            value={newIdeaText}
            onChange={(e) => setNewIdeaText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                project.mode === 'sixhats' ? addSixHatsIdea() : addIdea();
              }
            }}
            className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder={project.mode === 'sixhats' ? 
              `从${SIX_HATS[selectedHat].name}角度思考...` : 
              '输入你的想法...'}
          />
          <button
            onClick={project.mode === 'sixhats' ? addSixHatsIdea : addIdea}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 想法展示区域 */}
      {project.mode === 'sixhats' ? (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            六顶思考帽分析
          </h2>
          {renderSixHatsIdeas()}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {project.mode === 'mindmap' ? '思维导图' : '想法画布'}
          </h2>
          
          {project.ideas.length > 0 ? (
            <div
              ref={canvasRef}
              className="relative w-full h-96 bg-gray-50 dark:bg-gray-700 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 overflow-hidden"
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {project.ideas.map(renderMindMapNode)}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <Lightbulb className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">还没有想法</p>
              <p className="text-sm">在上方输入框中添加你的第一个想法</p>
            </div>
          )}
        </div>
      )}

      {/* 使用说明 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          使用说明
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">自由模式</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• 随意记录想法和灵感</li>
              <li>• 可拖拽移动想法位置</li>
              <li>• 适合快速头脑风暴</li>
              <li>• 无结构限制，自由发挥</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">六顶思考帽</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• 从不同角度系统思考</li>
              <li>• 白帽：客观事实和数据</li>
              <li>• 红帽：情感和直觉反应</li>
              <li>• 黑帽：批判性思维和风险</li>
              <li>• 黄帽：积极乐观的观点</li>
              <li>• 绿帽：创新和替代方案</li>
              <li>• 蓝帽：控制和总结思考</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">思维导图</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• 可视化思维结构</li>
              <li>• 拖拽调整节点位置</li>
              <li>• 建立想法之间的联系</li>
              <li>• 适合复杂问题分析</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Brainstorm;