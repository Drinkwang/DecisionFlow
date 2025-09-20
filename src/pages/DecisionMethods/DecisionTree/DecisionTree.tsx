import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Save, X, TreePine, Calculator, Target } from 'lucide-react';
import { clsx } from 'clsx';

interface DecisionNode {
  id: string;
  type: 'decision' | 'chance' | 'outcome';
  label: string;
  probability?: number;
  value?: number;
  children: DecisionNode[];
  x: number;
  y: number;
}

interface DecisionTreeProject {
  id: string;
  name: string;
  description: string;
  rootNode: DecisionNode;
  createdAt: string;
  updatedAt: string;
}

export const DecisionTree: React.FC = () => {
  const [project, setProject] = useState<DecisionTreeProject>({
    id: 'dt-' + Date.now(),
    name: '新决策树分析',
    description: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    rootNode: {
      id: 'root',
      type: 'decision',
      label: '根决策节点',
      children: [],
      x: 400,
      y: 100
    }
  });

  const [selectedNode, setSelectedNode] = useState<DecisionNode | null>(null);
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [showNodeForm, setShowNodeForm] = useState(false);
  const [newNodeType, setNewNodeType] = useState<'decision' | 'chance' | 'outcome'>('decision');

  // 添加子节点
  const addChildNode = (parentId: string, type: 'decision' | 'chance' | 'outcome') => {
    const updateNode = (node: DecisionNode): DecisionNode => {
      if (node.id === parentId) {
        const newNode: DecisionNode = {
          id: 'node-' + Date.now(),
          type,
          label: type === 'decision' ? '决策节点' : type === 'chance' ? '机会节点' : '结果节点',
          probability: type === 'chance' || type === 'outcome' ? 0.5 : undefined,
          value: type === 'outcome' ? 0 : undefined,
          children: [],
          x: node.x + (node.children.length * 150) - (node.children.length * 75),
          y: node.y + 120
        };
        return {
          ...node,
          children: [...node.children, newNode]
        };
      }
      return {
        ...node,
        children: node.children.map(updateNode)
      };
    };

    setProject(prev => ({
      ...prev,
      rootNode: updateNode(prev.rootNode),
      updatedAt: new Date().toISOString()
    }));
  };

  // 删除节点
  const deleteNode = (nodeId: string) => {
    const updateNode = (node: DecisionNode): DecisionNode => {
      return {
        ...node,
        children: node.children.filter(child => child.id !== nodeId).map(updateNode)
      };
    };

    setProject(prev => ({
      ...prev,
      rootNode: updateNode(prev.rootNode),
      updatedAt: new Date().toISOString()
    }));
    setSelectedNode(null);
  };

  // 更新节点
  const updateNode = (nodeId: string, updates: Partial<DecisionNode>) => {
    const updateNodeRecursive = (node: DecisionNode): DecisionNode => {
      if (node.id === nodeId) {
        return { ...node, ...updates };
      }
      return {
        ...node,
        children: node.children.map(updateNodeRecursive)
      };
    };

    setProject(prev => ({
      ...prev,
      rootNode: updateNodeRecursive(prev.rootNode),
      updatedAt: new Date().toISOString()
    }));
  };

  // 计算期望值
  const calculateExpectedValue = (node: DecisionNode): number => {
    if (node.type === 'outcome') {
      return node.value || 0;
    }
    
    if (node.children.length === 0) {
      return 0;
    }

    if (node.type === 'decision') {
      // 决策节点：选择最大期望值
      return Math.max(...node.children.map(calculateExpectedValue));
    } else {
      // 机会节点：加权平均
      const totalProb = node.children.reduce((sum, child) => sum + (child.probability || 0), 0);
      if (totalProb === 0) return 0;
      
      return node.children.reduce((sum, child) => {
        const prob = (child.probability || 0) / totalProb;
        return sum + prob * calculateExpectedValue(child);
      }, 0);
    }
  };

  // 渲染节点
  const renderNode = (node: DecisionNode, level: number = 0) => {
    const isSelected = selectedNode?.id === node.id;
    const expectedValue = calculateExpectedValue(node);

    return (
      <div key={node.id} className="relative">
        {/* 节点 */}
        <div
          className={clsx(
            'relative p-4 border-2 rounded-lg cursor-pointer transition-all min-w-[160px]',
            {
              'bg-blue-50 border-blue-300': node.type === 'decision',
              'bg-yellow-50 border-yellow-300': node.type === 'chance',
              'bg-green-50 border-green-300': node.type === 'outcome',
              'ring-2 ring-primary-500': isSelected
            }
          )}
          onClick={() => setSelectedNode(node)}
        >
          {/* 节点类型图标 */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              {node.type === 'decision' && <Target className="w-4 h-4 text-blue-600 mr-1" />}
              {node.type === 'chance' && <TreePine className="w-4 h-4 text-yellow-600 mr-1" />}
              {node.type === 'outcome' && <Calculator className="w-4 h-4 text-green-600 mr-1" />}
              <span className="text-xs font-medium text-gray-500 uppercase">
                {node.type === 'decision' ? '决策' : node.type === 'chance' ? '机会' : '结果'}
              </span>
            </div>
            {node.id !== 'root' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNode(node.id);
                }}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* 节点标签 */}
          {editingNode === node.id ? (
            <input
              type="text"
              value={node.label}
              onChange={(e) => updateNode(node.id, { label: e.target.value })}
              onBlur={() => setEditingNode(null)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setEditingNode(null);
              }}
              className="w-full p-1 text-sm border rounded"
              autoFocus
            />
          ) : (
            <div
              className="font-medium text-sm mb-2 cursor-text"
              onClick={(e) => {
                e.stopPropagation();
                setEditingNode(node.id);
              }}
            >
              {node.label}
            </div>
          )}

          {/* 概率和值 */}
          <div className="space-y-1 text-xs">
            {(node.type === 'chance' || node.type === 'outcome') && (
              <div className="flex items-center justify-between">
                <span>概率:</span>
                <input
                  type="number"
                  min="0"
                  max="1"
                  step="0.1"
                  value={node.probability || 0}
                  onChange={(e) => updateNode(node.id, { probability: parseFloat(e.target.value) || 0 })}
                  className="w-16 p-1 text-xs border rounded"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            )}
            {node.type === 'outcome' && (
              <div className="flex items-center justify-between">
                <span>价值:</span>
                <input
                  type="number"
                  value={node.value || 0}
                  onChange={(e) => updateNode(node.id, { value: parseFloat(e.target.value) || 0 })}
                  className="w-16 p-1 text-xs border rounded"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            )}
            <div className="flex items-center justify-between font-medium text-primary-600">
              <span>期望值:</span>
              <span>{expectedValue.toFixed(2)}</span>
            </div>
          </div>

          {/* 添加子节点按钮 */}
          {node.type !== 'outcome' && (
            <div className="mt-2 flex gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addChildNode(node.id, 'decision');
                }}
                className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
              >
                +决策
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addChildNode(node.id, 'chance');
                }}
                className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
              >
                +机会
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addChildNode(node.id, 'outcome');
                }}
                className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200"
              >
                +结果
              </button>
            </div>
          )}
        </div>

        {/* 子节点 */}
        {node.children.length > 0 && (
          <div className="mt-8 ml-8 space-y-4">
            {node.children.map(child => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">决策树分析</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              构建决策路径，计算期望值，做出最优决策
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
              placeholder="描述这个决策问题..."
            />
          </div>
        </div>
      </div>

      {/* 决策树可视化 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          决策树结构
        </h2>
        <div className="overflow-auto">
          <div className="min-w-max p-4">
            {renderNode(project.rootNode)}
          </div>
        </div>
      </div>

      {/* 分析结果 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          分析结果
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">最优期望值</h3>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {calculateExpectedValue(project.rootNode).toFixed(2)}
            </p>
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <h3 className="font-medium text-green-900 dark:text-green-100 mb-2">节点总数</h3>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {(() => {
                const countNodes = (node: DecisionNode): number => {
                  return 1 + node.children.reduce((sum, child) => sum + countNodes(child), 0);
                };
                return countNodes(project.rootNode);
              })()}
            </p>
          </div>
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <h3 className="font-medium text-purple-900 dark:text-purple-100 mb-2">决策深度</h3>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {(() => {
                const getDepth = (node: DecisionNode): number => {
                  if (node.children.length === 0) return 1;
                  return 1 + Math.max(...node.children.map(getDepth));
                };
                return getDepth(project.rootNode);
              })()}
            </p>
          </div>
        </div>

        {/* 使用说明 */}
        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <h3 className="font-medium text-gray-900 dark:text-white mb-2">使用说明</h3>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <li>• <strong>决策节点（蓝色）：</strong>需要做出选择的点，系统会自动选择期望值最高的分支</li>
            <li>• <strong>机会节点（黄色）：</strong>不确定性事件，需要设置各分支的概率</li>
            <li>• <strong>结果节点（绿色）：</strong>最终结果，需要设置具体的价值或收益</li>
            <li>• 点击节点可以编辑标签，设置概率和价值</li>
            <li>• 期望值会自动计算并显示在每个节点上</li>
          </ul>
        </div>
      </div>
    </div>
  );
};