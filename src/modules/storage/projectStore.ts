import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DecisionProject, ProjectStats, SearchFilters } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface ProjectStore {
  projects: DecisionProject[];
  currentProject: DecisionProject | null;
  
  // 项目管理
  createProject: (project: Omit<DecisionProject, 'id' | 'createdAt' | 'updatedAt'>) => DecisionProject;
  updateProject: (id: string, updates: Partial<DecisionProject>) => void;
  deleteProject: (id: string) => void;
  getProject: (id: string) => DecisionProject | undefined;
  setCurrentProject: (project: DecisionProject | null) => void;
  
  // 搜索和过滤
  searchProjects: (filters: SearchFilters) => DecisionProject[];
  getProjectsByType: (type: 'decision' | 'brainstorm') => DecisionProject[];
  getProjectsByMethod: (method: string) => DecisionProject[];
  getProjectsByStatus: (status: string) => DecisionProject[];
  
  // 统计
  getProjectStats: () => ProjectStats;
  
  // 导入导出
  exportProjects: () => string;
  importProjects: (data: string) => void;
  
  // 项目文件夹管理
  exportProjectToFolder: (projectId: string) => Promise<{ files: { [filename: string]: string }, manifest: any }>;
  exportAllProjectsToFolder: () => Promise<{ files: { [filename: string]: string }, manifest: any }>;
  importProjectFromFolder: (files: { [filename: string]: string }) => Promise<void>;
  
  // 清理
  clearAll: () => void;
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      projects: [],
      currentProject: null,
      
      createProject: (projectData) => {
        const project: DecisionProject = {
          ...projectData,
          id: uuidv4(),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        
        set((state) => ({
          projects: [project, ...state.projects],
          currentProject: project,
        }));
        
        return project;
      },
      
      updateProject: (id, updates) => {
        set((state) => ({
          projects: state.projects.map((project) =>
            project.id === id
              ? { ...project, ...updates, updatedAt: new Date() }
              : project
          ),
          currentProject:
            state.currentProject?.id === id
              ? { ...state.currentProject, ...updates, updatedAt: new Date() }
              : state.currentProject,
        }));
      },
      
      deleteProject: (id) => {
        set((state) => ({
          projects: state.projects.filter((project) => project.id !== id),
          currentProject:
            state.currentProject?.id === id ? null : state.currentProject,
        }));
      },
      
      getProject: (id) => {
        return get().projects.find((project) => project.id === id);
      },
      
      setCurrentProject: (project) => {
        set({ currentProject: project });
      },
      
      searchProjects: (filters) => {
        const { projects } = get();
        
        return projects.filter((project) => {
          // 文本搜索
          if (filters.query) {
            const query = filters.query.toLowerCase();
            const searchText = (
              project.title +
              ' ' +
              project.description +
              ' ' +
              project.tags.join(' ')
            ).toLowerCase();
            
            if (!searchText.includes(query)) {
              return false;
            }
          }
          
          // 类型过滤
          if (filters.type && project.type !== filters.type) {
            return false;
          }
          
          // 方法过滤
          if (filters.method && project.method !== filters.method) {
            return false;
          }
          
          // 状态过滤
          if (filters.status && project.status !== filters.status) {
            return false;
          }
          
          // 优先级过滤
          if (filters.priority && project.priority !== filters.priority) {
            return false;
          }
          
          // 标签过滤
          if (filters.tags && filters.tags.length > 0) {
            const hasMatchingTag = filters.tags.some((tag) =>
              project.tags.includes(tag)
            );
            if (!hasMatchingTag) {
              return false;
            }
          }
          
          // 日期范围过滤
          if (filters.dateRange) {
            const projectDate = new Date(project.createdAt);
            if (
              projectDate < filters.dateRange.start ||
              projectDate > filters.dateRange.end
            ) {
              return false;
            }
          }
          
          return true;
        });
      },
      
      getProjectsByType: (type) => {
        return get().projects.filter((project) => project.type === type);
      },
      
      getProjectsByMethod: (method) => {
        return get().projects.filter((project) => project.method === method);
      },
      
      getProjectsByStatus: (status) => {
        return get().projects.filter((project) => project.status === status);
      },
      
      getProjectStats: () => {
        const { projects } = get();
        
        const stats: ProjectStats = {
          total: projects.length,
          byType: {},
          byMethod: {},
          byStatus: {},
          recentActivity: 0,
        };
        
        // 统计各种分类
        projects.forEach((project) => {
          // 按类型统计
          stats.byType[project.type] = (stats.byType[project.type] || 0) + 1;
          
          // 按方法统计
          stats.byMethod[project.method] = (stats.byMethod[project.method] || 0) + 1;
          
          // 按状态统计
          stats.byStatus[project.status] = (stats.byStatus[project.status] || 0) + 1;
          
          // 最近7天的活动
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          if (new Date(project.updatedAt) > weekAgo) {
            stats.recentActivity++;
          }
        });
        
        return stats;
      },
      
      exportProjects: () => {
        const { projects } = get();
        return JSON.stringify({
          version: '1.0',
          exportDate: new Date().toISOString(),
          projects,
        }, null, 2);
      },
      
      importProjects: (data) => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.projects && Array.isArray(parsed.projects)) {
            set((state) => ({
              projects: [...parsed.projects, ...state.projects],
            }));
          }
        } catch (error) {
          console.error('导入项目数据失败:', error);
          throw new Error('无效的项目数据格式');
        }
      },
      
      clearAll: () => {
        set({
          projects: [],
          currentProject: null,
        });
      },
      
      // 导出单个项目到文件夹结构
      exportProjectToFolder: async (projectId) => {
        const project = get().getProject(projectId);
        if (!project) {
          throw new Error('项目不存在');
        }
        
        const files: { [filename: string]: string } = {};
        
        // 项目基本信息
        files['project.json'] = JSON.stringify({
          id: project.id,
          name: project.name,
          description: project.description,
          type: project.type,
          method: project.method,
          status: project.status,
          tags: project.tags,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt
        }, null, 2);
        
        // 项目数据
        if (project.data) {
          files['data.json'] = JSON.stringify(project.data, null, 2);
        }
        
        // AI分析结果
        if (project.aiAnalysis) {
          files['ai-analysis.json'] = JSON.stringify(project.aiAnalysis, null, 2);
        }
        
        // 附件和笔记
        if (project.attachments && project.attachments.length > 0) {
          files['attachments.json'] = JSON.stringify(project.attachments, null, 2);
        }
        
        if (project.notes) {
          files['notes.md'] = project.notes;
        }
        
        // 生成清单文件
        const manifest = {
          version: '1.0',
          projectId: project.id,
          projectName: project.name,
          exportDate: new Date().toISOString(),
          files: Object.keys(files),
          checksum: Date.now().toString(36) // 简单的校验和
        };
        
        files['manifest.json'] = JSON.stringify(manifest, null, 2);
        
        return { files, manifest };
      },
      
      // 导出所有项目到文件夹结构
      exportAllProjectsToFolder: async () => {
        const { projects } = get();
        const files: { [filename: string]: string } = {};
        
        // 导出每个项目到子文件夹
        for (const project of projects) {
          const projectExport = await get().exportProjectToFolder(project.id);
          
          // 将项目文件放入以项目ID命名的子文件夹
          Object.entries(projectExport.files).forEach(([filename, content]) => {
            files[`projects/${project.id}/${filename}`] = content;
          });
        }
        
        // 导出用户设置
        try {
          const userSettings = localStorage.getItem('userSettings');
          if (userSettings) {
            files['settings.json'] = userSettings;
          }
        } catch (error) {
          console.warn('无法导出用户设置:', error);
        }
        
        // 生成总清单
        const manifest = {
          version: '1.0',
          type: 'full-export',
          exportDate: new Date().toISOString(),
          projectCount: projects.length,
          projects: projects.map(p => ({
            id: p.id,
            name: p.name,
            type: p.type,
            status: p.status
          })),
          files: Object.keys(files)
        };
        
        files['manifest.json'] = JSON.stringify(manifest, null, 2);
        
        return { files, manifest };
      },
      
      // 从文件夹导入项目
      importProjectFromFolder: async (files) => {
        try {
          // 检查清单文件
          const manifestContent = files['manifest.json'];
          if (!manifestContent) {
            throw new Error('缺少清单文件 manifest.json');
          }
          
          const manifest = JSON.parse(manifestContent);
          
          if (manifest.type === 'full-export') {
            // 导入完整导出
            const projectIds = manifest.projects?.map((p: any) => p.id) || [];
            
            for (const projectId of projectIds) {
              const projectFile = files[`projects/${projectId}/project.json`];
              if (projectFile) {
                const projectInfo = JSON.parse(projectFile);
                
                // 构建完整项目对象
                const project: DecisionProject = {
                  ...projectInfo,
                  data: files[`projects/${projectId}/data.json`] 
                    ? JSON.parse(files[`projects/${projectId}/data.json`]) 
                    : undefined,
                  aiAnalysis: files[`projects/${projectId}/ai-analysis.json`] 
                    ? JSON.parse(files[`projects/${projectId}/ai-analysis.json`]) 
                    : undefined,
                  attachments: files[`projects/${projectId}/attachments.json`] 
                    ? JSON.parse(files[`projects/${projectId}/attachments.json`]) 
                    : undefined,
                  notes: files[`projects/${projectId}/notes.md`] || undefined
                };
                
                // 检查项目是否已存在
                const existingProject = get().getProject(project.id);
                if (existingProject) {
                  // 更新现有项目
                  get().updateProject(project.id, project);
                } else {
                  // 添加新项目
                  set((state) => ({
                    projects: [project, ...state.projects]
                  }));
                }
              }
            }
            
            // 导入设置
            if (files['settings.json']) {
              try {
                localStorage.setItem('userSettings', files['settings.json']);
              } catch (error) {
                console.warn('无法导入用户设置:', error);
              }
            }
          } else {
            // 导入单个项目
            const projectFile = files['project.json'];
            if (!projectFile) {
              throw new Error('缺少项目文件 project.json');
            }
            
            const projectInfo = JSON.parse(projectFile);
            const project: DecisionProject = {
              ...projectInfo,
              data: files['data.json'] ? JSON.parse(files['data.json']) : undefined,
              aiAnalysis: files['ai-analysis.json'] ? JSON.parse(files['ai-analysis.json']) : undefined,
              attachments: files['attachments.json'] ? JSON.parse(files['attachments.json']) : undefined,
              notes: files['notes.md'] || undefined
            };
            
            // 生成新ID避免冲突
            project.id = uuidv4();
            project.createdAt = new Date();
            project.updatedAt = new Date();
            
            set((state) => ({
              projects: [project, ...state.projects],
              currentProject: project
            }));
          }
        } catch (error) {
          console.error('导入项目失败:', error);
          throw new Error(`导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
      },
    }),
    {
      name: 'project-storage',
      version: 1,
      // 迁移函数，用于处理数据结构变更
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          // 从版本0迁移到版本1的逻辑
          return persistedState;
        }
        return persistedState;
      },
    }
  )
);

// 便捷的Hook，用于特定操作
export const useCurrentProject = () => {
  const { currentProject, setCurrentProject } = useProjectStore();
  return { currentProject, setCurrentProject };
};

export const useProjectActions = () => {
  const { createProject, updateProject, deleteProject } = useProjectStore();
  return { createProject, updateProject, deleteProject };
};

export const useProjectSearch = () => {
  const { searchProjects, getProjectsByType, getProjectsByMethod, getProjectsByStatus } = useProjectStore();
  return { searchProjects, getProjectsByType, getProjectsByMethod, getProjectsByStatus };
};