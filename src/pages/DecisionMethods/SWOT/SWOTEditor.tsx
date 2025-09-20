import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjectStore } from '@/modules/storage/projectStore';
import { SWOTData } from '@/types';
import { ArrowLeft, Save } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';

// SWOT编辑器组件
export const SWOTEditor: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotifications();
  const { createProject, updateProject, getProject } = useProjectStore();
  
  const isEditing = Boolean(id);
  const existingProject = isEditing ? getProject(id!) : null;
  
  const [title, setTitle] = React.useState(existingProject?.title || '');
  const [description, setDescription] = React.useState(existingProject?.description || '');
  const [swotData, setSWOTData] = React.useState<SWOTData>(
    existingProject?.data || {
      strengths: [],
      weaknesses: [],
      opportunities: [],
      threats: [],
    }
  );
  
  const handleSave = () => {
    if (!title.trim()) {
      notify.error('请输入项目标题');
      return;
    }
    
    const projectData = {
      title: title.trim(),
      description: description.trim(),
      type: 'decision' as const,
      method: 'swot' as const,
      data: swotData,
      tags: ['SWOT', '决策分析'],
      status: 'in_progress' as const,
      priority: 'medium' as const,
    };
    
    if (isEditing && existingProject) {
      updateProject(existingProject.id, projectData);
      notify.success('项目已更新');
    } else {
      const newProject = createProject(projectData);
      notify.success('项目已创建');
      navigate(`/decision/swot/${newProject.id}`);
    }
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
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              {isEditing ? '编辑SWOT分析' : '新建SWOT分析'}
            </h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleSave}
              className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
            >
              <Save className="w-4 h-4 mr-2" />
              保存
            </button>
          </div>
        </div>
      </div>
      
      {/* 项目信息 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              项目标题 *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="请输入SWOT分析的项目标题"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              项目描述
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="描述这个SWOT分析的背景和目标"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>
      </div>
      
      {/* SWOT矩阵 */}
      <SWOTMatrix data={swotData} onChange={setSWOTData} />
    </div>
  );
};

// SWOT矩阵组件
interface SWOTMatrixProps {
  data: SWOTData;
  onChange: (data: SWOTData) => void;
}

const SWOTMatrix: React.FC<SWOTMatrixProps> = ({ data, onChange }) => {
  const addItem = (category: keyof SWOTData, text: string) => {
    if (!text.trim()) return;
    
    const newItem = {
      id: Date.now().toString(),
      text: text.trim(),
      weight: 1,
      impact: 1,
    };
    
    onChange({
      ...data,
      [category]: [...(data[category] as any[]), newItem],
    });
  };
  
  const removeItem = (category: keyof SWOTData, itemId: string) => {
    onChange({
      ...data,
      [category]: (data[category] as any[]).filter((item: any) => item.id !== itemId),
    });
  };
  
  const updateItem = (category: keyof SWOTData, itemId: string, updates: any) => {
    onChange({
      ...data,
      [category]: (data[category] as any[]).map((item: any) =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
    });
  };
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 优势 (Strengths) */}
      <SWOTQuadrant
        title="优势 (Strengths)"
        description="内部积极因素"
        color="bg-green-50 border-green-200"
        headerColor="bg-green-100 text-green-800"
        items={data.strengths}
        onAddItem={(text) => addItem('strengths', text)}
        onRemoveItem={(id) => removeItem('strengths', id)}
        onUpdateItem={(id, updates) => updateItem('strengths', id, updates)}
      />
      
      {/* 劣势 (Weaknesses) */}
      <SWOTQuadrant
        title="劣势 (Weaknesses)"
        description="内部消极因素"
        color="bg-red-50 border-red-200"
        headerColor="bg-red-100 text-red-800"
        items={data.weaknesses}
        onAddItem={(text) => addItem('weaknesses', text)}
        onRemoveItem={(id) => removeItem('weaknesses', id)}
        onUpdateItem={(id, updates) => updateItem('weaknesses', id, updates)}
      />
      
      {/* 机会 (Opportunities) */}
      <SWOTQuadrant
        title="机会 (Opportunities)"
        description="外部积极因素"
        color="bg-blue-50 border-blue-200"
        headerColor="bg-blue-100 text-blue-800"
        items={data.opportunities}
        onAddItem={(text) => addItem('opportunities', text)}
        onRemoveItem={(id) => removeItem('opportunities', id)}
        onUpdateItem={(id, updates) => updateItem('opportunities', id, updates)}
      />
      
      {/* 威胁 (Threats) */}
      <SWOTQuadrant
        title="威胁 (Threats)"
        description="外部消极因素"
        color="bg-yellow-50 border-yellow-200"
        headerColor="bg-yellow-100 text-yellow-800"
        items={data.threats}
        onAddItem={(text) => addItem('threats', text)}
        onRemoveItem={(id) => removeItem('threats', id)}
        onUpdateItem={(id, updates) => updateItem('threats', id, updates)}
      />
    </div>
  );
};

// SWOT象限组件
interface SWOTQuadrantProps {
  title: string;
  description: string;
  color: string;
  headerColor: string;
  items: any[];
  onAddItem: (text: string) => void;
  onRemoveItem: (id: string) => void;
  onUpdateItem: (id: string, updates: any) => void;
}

const SWOTQuadrant: React.FC<SWOTQuadrantProps> = ({
  title,
  description,
  color,
  headerColor,
  items,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
}) => {
  const [newItemText, setNewItemText] = React.useState('');
  
  const handleAddItem = () => {
    onAddItem(newItemText);
    setNewItemText('');
  };
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddItem();
    }
  };
  
  return (
    <div className={`border-2 rounded-lg ${color}`}>
      {/* 标题 */}
      <div className={`p-4 rounded-t-lg ${headerColor}`}>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm opacity-80">{description}</p>
      </div>
      
      {/* 内容区域 */}
      <div className="p-4 space-y-3">
        {/* 现有项目 */}
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-md p-3 border border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm text-gray-900">{item.text}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <label className="text-xs text-gray-500">权重:</label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={item.weight}
                      onChange={(e) => onUpdateItem(item.id, { weight: parseInt(e.target.value) })}
                      className="w-16"
                    />
                    <span className="text-xs text-gray-600">{item.weight}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <label className="text-xs text-gray-500">影响:</label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={item.impact}
                      onChange={(e) => onUpdateItem(item.id, { impact: parseInt(e.target.value) })}
                      className="w-16"
                    />
                    <span className="text-xs text-gray-600">{item.impact}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onRemoveItem(item.id)}
                className="text-gray-400 hover:text-red-500 ml-2"
              >
                ×
              </button>
            </div>
          </div>
        ))}
        
        {/* 添加新项目 */}
        <div className="space-y-2">
          <textarea
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={`添加${title.split(' ')[0]}...`}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            rows={2}
          />
          <button
            onClick={handleAddItem}
            disabled={!newItemText.trim()}
            className="w-full py-2 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors"
          >
            添加项目
          </button>
        </div>
      </div>
    </div>
  );
};