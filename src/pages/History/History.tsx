import React, { useState, useMemo } from 'react';
import { Search, Filter, Calendar, Clock, Trash2, Eye, Download, Star, Archive, MoreVertical } from 'lucide-react';
import { clsx } from 'clsx';

interface HistoryProject {
  id: string;
  name: string;
  type: 'decision-tree' | 'pros-cons' | 'brainstorm' | 'ai-analysis';
  description: string;
  status: 'draft' | 'completed' | 'archived';
  createdAt: string;
  updatedAt: string;
  tags: string[];
  isFavorite: boolean;
  size: number; // 项目大小（KB）
  author: string;
}

const PROJECT_TYPES = {
  'decision-tree': { name: '决策树分析', color: 'bg-blue-100 text-blue-800', icon: '🌳' },
  'pros-cons': { name: '优缺点分析', color: 'bg-green-100 text-green-800', icon: '⚖️' },
  'brainstorm': { name: '头脑风暴', color: 'bg-purple-100 text-purple-800', icon: '💡' },
  'ai-analysis': { name: 'AI智能分析', color: 'bg-orange-100 text-orange-800', icon: '🤖' }
};

const STATUS_CONFIG = {
  draft: { name: '草稿', color: 'bg-gray-100 text-gray-800' },
  completed: { name: '已完成', color: 'bg-green-100 text-green-800' },
  archived: { name: '已归档', color: 'bg-yellow-100 text-yellow-800' }
};

// 模拟历史数据
const MOCK_HISTORY: HistoryProject[] = [
  {
    id: '1',
    name: '产品功能优先级决策',
    type: 'decision-tree',
    description: '分析新产品功能的开发优先级，考虑用户需求、技术难度和商业价值',
    status: 'completed',
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T14:20:00Z',
    tags: ['产品', '优先级', '功能'],
    isFavorite: true,
    size: 156,
    author: '张三'
  },
  {
    id: '2',
    name: '是否更换办公地点',
    type: 'pros-cons',
    description: '评估公司搬迁到新办公楼的利弊，包括成本、员工通勤、设施等因素',
    status: 'completed',
    createdAt: '2024-01-12T09:15:00Z',
    updatedAt: '2024-01-14T16:45:00Z',
    tags: ['办公', '搬迁', '成本'],
    isFavorite: false,
    size: 89,
    author: '李四'
  },
  {
    id: '3',
    name: '营销策略头脑风暴',
    type: 'brainstorm',
    description: '为新产品上市制定创新的营销策略和推广方案',
    status: 'draft',
    createdAt: '2024-01-10T14:20:00Z',
    updatedAt: '2024-01-11T11:30:00Z',
    tags: ['营销', '策略', '推广'],
    isFavorite: true,
    size: 234,
    author: '王五'
  },
  {
    id: '4',
    name: '技术架构选型分析',
    type: 'ai-analysis',
    description: '使用AI分析不同技术架构方案的优劣势和适用场景',
    status: 'completed',
    createdAt: '2024-01-08T16:00:00Z',
    updatedAt: '2024-01-09T10:15:00Z',
    tags: ['技术', '架构', 'AI'],
    isFavorite: false,
    size: 312,
    author: '赵六'
  },
  {
    id: '5',
    name: '员工培训计划决策',
    type: 'decision-tree',
    description: '制定年度员工培训计划，平衡预算、需求和效果',
    status: 'archived',
    createdAt: '2023-12-20T13:45:00Z',
    updatedAt: '2023-12-22T09:30:00Z',
    tags: ['培训', '员工', '预算'],
    isFavorite: false,
    size: 178,
    author: '孙七'
  }
];

export const History: React.FC = () => {
  const [projects, setProjects] = useState<HistoryProject[]>(MOCK_HISTORY);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'createdAt' | 'updatedAt' | 'size'>('updatedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);

  // 过滤和排序项目
  const filteredAndSortedProjects = useMemo(() => {
    let filtered = projects.filter(project => {
      const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           project.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesType = selectedType === 'all' || project.type === selectedType;
      const matchesStatus = selectedStatus === 'all' || project.status === selectedStatus;
      
      return matchesSearch && matchesType && matchesStatus;
    });

    // 排序
    filtered.sort((a, b) => {
      let aValue: any = a[sortBy];
      let bValue: any = b[sortBy];
      
      if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [projects, searchTerm, selectedType, selectedStatus, sortBy, sortOrder]);

  // 切换收藏状态
  const toggleFavorite = (id: string) => {
    setProjects(prev => prev.map(project => 
      project.id === id ? { ...project, isFavorite: !project.isFavorite } : project
    ));
  };

  // 删除项目
  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(project => project.id !== id));
    setSelectedProjects(prev => prev.filter(projectId => projectId !== id));
  };

  // 批量删除
  const deleteBatch = () => {
    setProjects(prev => prev.filter(project => !selectedProjects.includes(project.id)));
    setSelectedProjects([]);
  };

  // 归档项目
  const archiveProject = (id: string) => {
    setProjects(prev => prev.map(project => 
      project.id === id ? { ...project, status: 'archived' as const } : project
    ));
  };

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '昨天';
    if (diffDays < 7) return `${diffDays}天前`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)}周前`;
    if (diffDays < 365) return `${Math.ceil(diffDays / 30)}个月前`;
    return `${Math.ceil(diffDays / 365)}年前`;
  };

  // 格式化文件大小
  const formatSize = (sizeKB: number) => {
    if (sizeKB < 1024) return `${sizeKB} KB`;
    return `${(sizeKB / 1024).toFixed(1)} MB`;
  };

  // 渲染项目卡片
  const renderProjectCard = (project: HistoryProject) => {
    const typeConfig = PROJECT_TYPES[project.type];
    const statusConfig = STATUS_CONFIG[project.status];
    
    return (
      <div key={project.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selectedProjects.includes(project.id)}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedProjects(prev => [...prev, project.id]);
                } else {
                  setSelectedProjects(prev => prev.filter(id => id !== project.id));
                }
              }}
              className="rounded"
            />
            <span className="text-lg">{typeConfig.icon}</span>
            <h3 className="font-semibold text-gray-900 dark:text-white">{project.name}</h3>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleFavorite(project.id)}
              className={clsx(
                'p-1 rounded transition-colors',
                project.isFavorite ? 'text-yellow-500' : 'text-gray-400 hover:text-yellow-500'
              )}
            >
              <Star className={clsx('w-4 h-4', project.isFavorite && 'fill-current')} />
            </button>
            
            <div className="relative group">
              <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                <MoreVertical className="w-4 h-4" />
              </button>
              <div className="absolute right-0 top-6 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                <button className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2">
                  <Eye className="w-3 h-3" /> 查看
                </button>
                <button className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2">
                  <Download className="w-3 h-3" /> 导出
                </button>
                <button 
                  onClick={() => archiveProject(project.id)}
                  className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2"
                >
                  <Archive className="w-3 h-3" /> 归档
                </button>
                <button 
                  onClick={() => deleteProject(project.id)}
                  className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2 text-red-600"
                >
                  <Trash2 className="w-3 h-3" /> 删除
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
          {project.description}
        </p>
        
        <div className="flex items-center gap-2 mb-3">
          <span className={clsx('px-2 py-1 rounded-full text-xs font-medium', typeConfig.color)}>
            {typeConfig.name}
          </span>
          <span className={clsx('px-2 py-1 rounded-full text-xs font-medium', statusConfig.color)}>
            {statusConfig.name}
          </span>
        </div>
        
        <div className="flex flex-wrap gap-1 mb-3">
          {project.tags.map(tag => (
            <span key={tag} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded">
              #{tag}
            </span>
          ))}
        </div>
        
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDate(project.updatedAt)}
            </span>
            <span>{formatSize(project.size)}</span>
            <span>by {project.author}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">历史记录</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              查看和管理你的所有决策分析项目
            </p>
          </div>
          
          {selectedProjects.length > 0 && (
            <div className="flex gap-2">
              <button 
                onClick={deleteBatch}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 className="w-4 h-4 mr-2 inline" />
                删除选中 ({selectedProjects.length})
              </button>
            </div>
          )}
        </div>

        {/* 搜索和过滤 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索项目名称、描述或标签..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="all">所有类型</option>
            {Object.entries(PROJECT_TYPES).map(([key, config]) => (
              <option key={key} value={key}>{config.name}</option>
            ))}
          </select>
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="all">所有状态</option>
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <option key={key} value={key}>{config.name}</option>
            ))}
          </select>
          
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field as any);
              setSortOrder(order as any);
            }}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="updatedAt-desc">最近更新</option>
            <option value="createdAt-desc">最近创建</option>
            <option value="name-asc">名称 A-Z</option>
            <option value="name-desc">名称 Z-A</option>
            <option value="size-desc">大小（大到小）</option>
            <option value="size-asc">大小（小到大）</option>
          </select>
        </div>
      </div>

      {/* 统计信息 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mr-3">
              <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">总项目数</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{projects.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mr-3">
              <Eye className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">已完成</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {projects.filter(p => p.status === 'completed').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center mr-3">
              <Star className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">收藏项目</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {projects.filter(p => p.isFavorite).length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center mr-3">
              <Filter className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">筛选结果</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {filteredAndSortedProjects.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 项目列表 */}
      <div>
        {filteredAndSortedProjects.length > 0 ? (
          <div className="space-y-4">
            {filteredAndSortedProjects.map(renderProjectCard)}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {searchTerm || selectedType !== 'all' || selectedStatus !== 'all' ? '没有找到匹配的项目' : '还没有历史项目'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {searchTerm || selectedType !== 'all' || selectedStatus !== 'all' ? 
                '尝试调整搜索条件或过滤器' : 
                '开始创建你的第一个决策分析项目'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;