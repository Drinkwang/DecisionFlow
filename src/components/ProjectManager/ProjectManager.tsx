import React, { useState, useRef } from 'react';
import { Download, Upload, FolderOpen, FileText, AlertCircle, CheckCircle, X } from 'lucide-react';
import { useProjectStore } from '@/modules/storage/projectStore';
import JSZip from 'jszip';

interface ProjectManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

type ExportType = 'single' | 'all';
type ImportStatus = 'idle' | 'processing' | 'success' | 'error';

const ProjectManager: React.FC<ProjectManagerProps> = ({ isOpen, onClose }) => {
  const { projects, exportProjectToFolder, exportAllProjectsToFolder, importProjectFromFolder } = useProjectStore();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [exportType, setExportType] = useState<ExportType>('all');
  const [importStatus, setImportStatus] = useState<ImportStatus>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // 导出项目到ZIP文件
  const handleExport = async () => {
    try {
      setImportStatus('processing');
      setStatusMessage('正在导出项目...');

      let exportData;
      let filename;

      if (exportType === 'single' && selectedProjectId) {
        const project = projects.find(p => p.id === selectedProjectId);
        if (!project) {
          throw new Error('选择的项目不存在');
        }
        exportData = await exportProjectToFolder(selectedProjectId);
        filename = `${project.name.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')}_${new Date().toISOString().split('T')[0]}.zip`;
      } else {
        exportData = await exportAllProjectsToFolder();
        filename = `AI决策机_完整备份_${new Date().toISOString().split('T')[0]}.zip`;
      }

      // 创建ZIP文件
      const zip = new JSZip();
      Object.entries(exportData.files).forEach(([filepath, content]) => {
        zip.file(filepath, content);
      });

      // 生成并下载ZIP文件
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setImportStatus('success');
      setStatusMessage('导出成功！');
      setTimeout(() => {
        setImportStatus('idle');
        setStatusMessage('');
      }, 2000);
    } catch (error) {
      setImportStatus('error');
      setStatusMessage(`导出失败: ${error instanceof Error ? error.message : '未知错误'}`);
      setTimeout(() => {
        setImportStatus('idle');
        setStatusMessage('');
      }, 3000);
    }
  };

  // 处理文件导入
  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setImportStatus('processing');
      setStatusMessage('正在导入项目...');

      // 检查文件类型
      if (!file.name.endsWith('.zip')) {
        throw new Error('请选择ZIP格式的项目文件');
      }

      // 解压ZIP文件
      const zip = new JSZip();
      const zipContent = await zip.loadAsync(file);
      
      const files: { [filename: string]: string } = {};
      
      // 读取所有文件内容
      for (const [filepath, zipEntry] of Object.entries(zipContent.files)) {
        if (!zipEntry.dir) {
          const content = await zipEntry.async('text');
          files[filepath] = content;
        }
      }

      // 导入项目数据
      await importProjectFromFolder(files);

      setImportStatus('success');
      setStatusMessage('导入成功！');
      setTimeout(() => {
        setImportStatus('idle');
        setStatusMessage('');
        onClose();
      }, 2000);
    } catch (error) {
      setImportStatus('error');
      setStatusMessage(`导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
      setTimeout(() => {
        setImportStatus('idle');
        setStatusMessage('');
      }, 3000);
    }

    // 清空文件输入
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
            <FolderOpen className="w-5 h-5 mr-2" />
            项目管理
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 状态提示 */}
          {statusMessage && (
            <div className={`flex items-center p-4 rounded-lg ${
              importStatus === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' :
              importStatus === 'error' ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' :
              'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
            }`}>
              {importStatus === 'success' && <CheckCircle className="w-5 h-5 mr-2" />}
              {importStatus === 'error' && <AlertCircle className="w-5 h-5 mr-2" />}
              {importStatus === 'processing' && (
                <div className="w-5 h-5 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin" />
              )}
              {statusMessage}
            </div>
          )}

          {/* 导出部分 */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
              <Download className="w-5 h-5 mr-2" />
              导出项目
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="exportType"
                    value="all"
                    checked={exportType === 'all'}
                    onChange={(e) => setExportType(e.target.value as ExportType)}
                    className="mr-2"
                  />
                  <span className="text-gray-700 dark:text-gray-300">导出所有项目</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="exportType"
                    value="single"
                    checked={exportType === 'single'}
                    onChange={(e) => setExportType(e.target.value as ExportType)}
                    className="mr-2"
                  />
                  <span className="text-gray-700 dark:text-gray-300">导出单个项目</span>
                </label>
              </div>

              {exportType === 'single' && (
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">选择要导出的项目</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name} ({project.type})
                    </option>
                  ))}
                </select>
              )}

              <button
                onClick={handleExport}
                disabled={importStatus === 'processing' || (exportType === 'single' && !selectedProjectId)}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md flex items-center justify-center"
              >
                <Download className="w-4 h-4 mr-2" />
                {exportType === 'all' ? '导出所有项目' : '导出选中项目'}
              </button>
            </div>
          </div>

          {/* 分隔线 */}
          <div className="border-t border-gray-200 dark:border-gray-700" />

          {/* 导入部分 */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
              <Upload className="w-5 h-5 mr-2" />
              导入项目
            </h3>
            
            <div className="space-y-3">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                选择之前导出的ZIP文件来恢复项目数据。支持单个项目或完整备份文件。
              </p>
              
              <input
                ref={fileInputRef}
                type="file"
                accept=".zip"
                onChange={handleImport}
                className="hidden"
              />
              
              <button
                onClick={triggerFileInput}
                disabled={importStatus === 'processing'}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md flex items-center justify-center"
              >
                <FileText className="w-4 h-4 mr-2" />
                选择ZIP文件导入
              </button>
            </div>
          </div>

          {/* 说明信息 */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">使用说明</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• 导出的文件包含项目数据、AI分析结果、设置等完整信息</li>
              <li>• 导入时会自动检测文件格式并恢复相应数据</li>
              <li>• 单个项目导入时会生成新的项目ID避免冲突</li>
              <li>• 完整备份导入时会合并现有项目，相同ID的项目会被更新</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectManager;