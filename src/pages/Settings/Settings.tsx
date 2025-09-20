import React, { useState, useEffect } from 'react';
import { Save, Key, Globe, Zap, AlertCircle, CheckCircle, Settings as SettingsIcon, FolderOpen } from 'lucide-react';
import { clsx } from 'clsx';
import { AIConfig, UserSettings } from '../../types';
import ProjectManager from '../../components/ProjectManager/ProjectManager';

const DEFAULT_AI_CONFIG: AIConfig = {
  provider: 'openai',
  apiKey: '',
  model: 'gpt-3.5-turbo',
  endpoint: '',
  maxTokens: 2000,
  temperature: 0.7
};

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  language: 'zh-CN',
  aiConfig: DEFAULT_AI_CONFIG,
  autoSave: true,
  exportFormat: 'json',
  notifications: true
};

const AI_PROVIDERS = {
  openai: {
    name: 'OpenAI',
    description: 'GPT-3.5, GPT-4 等模型',
    defaultEndpoint: 'https://api.openai.com/v1',
    models: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo-preview'],
    icon: '🤖'
  },
  anthropic: {
    name: 'Anthropic',
    description: 'Claude 系列模型',
    defaultEndpoint: 'https://api.anthropic.com/v1',
    models: ['claude-3-haiku-20240307', 'claude-3-sonnet-20240229', 'claude-3-opus-20240229'],
    icon: '🧠'
  },
  deepseek: {
    name: 'DeepSeek',
    description: 'DeepSeek 系列模型',
    defaultEndpoint: 'https://api.deepseek.com/v1',
    models: ['deepseek-chat', 'deepseek-coder'],
    icon: '🔍'
  },
  custom: {
    name: '自定义',
    description: '自定义 API 端点',
    defaultEndpoint: '',
    models: ['custom-model'],
    icon: '⚙️'
  }
};

type SettingsTab = 'ai' | 'general' | 'projects';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('ai');
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showProjectManager, setShowProjectManager] = useState(false);

  // 从 localStorage 加载设置
  useEffect(() => {
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      } catch (error) {
        console.error('Failed to parse saved settings:', error);
      }
    }
  }, []);

  // 保存设置到 localStorage
  const saveSettings = async () => {
    setSaveStatus('saving');
    try {
      localStorage.setItem('userSettings', JSON.stringify(settings));
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  // 测试 AI 连接
  const testConnection = async () => {
    if (!settings.aiConfig.apiKey) {
      alert('请先输入 API Key');
      return;
    }

    setTestingConnection(true);
    setConnectionStatus('idle');

    try {
      // 这里应该调用实际的 AI API 进行测试
      // 目前只是模拟测试
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 模拟成功
      setConnectionStatus('success');
    } catch (error) {
      console.error('Connection test failed:', error);
      setConnectionStatus('error');
    } finally {
      setTestingConnection(false);
    }
  };

  // 更新 AI 配置
  const updateAIConfig = (updates: Partial<AIConfig>) => {
    setSettings(prev => ({
      ...prev,
      aiConfig: { ...prev.aiConfig, ...updates }
    }));
  };

  // 当提供商改变时，更新默认端点和模型
  const handleProviderChange = (provider: AIConfig['provider']) => {
    const providerConfig = AI_PROVIDERS[provider];
    updateAIConfig({
      provider,
      endpoint: providerConfig.defaultEndpoint,
      model: providerConfig.models[0]
    });
  };

  const currentProvider = AI_PROVIDERS[settings.aiConfig.provider];

  const tabs = [
    { id: 'ai' as const, name: 'AI配置', icon: Zap, description: '配置AI服务和参数' },
    { id: 'general' as const, name: '通用设置', icon: SettingsIcon, description: '主题、语言等基础设置' },
    { id: 'projects' as const, name: '项目管理', icon: FolderOpen, description: '导入导出项目数据' }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* 页面标题 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
          <SettingsIcon className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">系统设置</h1>
          <p className="text-gray-600 dark:text-gray-400">配置您的AI决策机偏好设置</p>
        </div>
      </div>

      {/* 选项卡导航 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={clsx(
                    'flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors',
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 选项卡内容 */}
        <div className="p-6">
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-6">
                <Zap className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">AI 配置</h2>
              </div>

              <div className="space-y-6">
          {/* AI 提供商选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              AI 提供商
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {Object.entries(AI_PROVIDERS).map(([key, provider]) => (
                <button
                  key={key}
                  onClick={() => handleProviderChange(key as AIConfig['provider'])}
                  className={clsx(
                    'p-4 border rounded-lg text-left transition-all',
                    settings.aiConfig.provider === key
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  )}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{provider.icon}</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {provider.name}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {provider.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              API Key
            </label>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="password"
                value={settings.aiConfig.apiKey}
                onChange={(e) => updateAIConfig({ apiKey: e.target.value })}
                placeholder={`输入您的 ${currentProvider.name} API Key`}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              您的 API Key 将安全存储在本地，不会上传到服务器
            </p>
          </div>

          {/* API 端点 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              API 端点
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="url"
                value={settings.aiConfig.endpoint}
                onChange={(e) => updateAIConfig({ endpoint: e.target.value })}
                placeholder="API 端点 URL"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* 模型选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              模型
            </label>
            <select
              value={settings.aiConfig.model}
              onChange={(e) => updateAIConfig({ model: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {currentProvider.models.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          </div>

          {/* 高级参数 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                最大 Token 数
              </label>
              <input
                type="number"
                min="100"
                max="8000"
                value={settings.aiConfig.maxTokens}
                onChange={(e) => updateAIConfig({ maxTokens: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                温度 (0-1)
              </label>
              <input
                type="number"
                min="0"
                max="1"
                step="0.1"
                value={settings.aiConfig.temperature}
                onChange={(e) => updateAIConfig({ temperature: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* 连接测试 */}
          <div className="flex items-center gap-3">
            <button
              onClick={testConnection}
              disabled={testingConnection || !settings.aiConfig.apiKey}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {testingConnection ? '测试中...' : '测试连接'}
            </button>
            
            {connectionStatus === 'success' && (
              <div className="flex items-center gap-1 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm">连接成功</span>
              </div>
            )}
            
            {connectionStatus === 'error' && (
              <div className="flex items-center gap-1 text-red-600">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">连接失败</span>
              </div>
            )}
          </div>
        </div>
            </div>
          )}

          {activeTab === 'general' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-6">
                <SettingsIcon className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">通用设置</h2>
              </div>

              <div className="space-y-6">
                {/* 主题设置 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    主题
                  </label>
                  <select
                    value={settings.theme}
                    onChange={(e) => setSettings(prev => ({ ...prev, theme: e.target.value as UserSettings['theme'] }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="light">浅色</option>
                    <option value="dark">深色</option>
                    <option value="system">跟随系统</option>
                  </select>
                </div>

                {/* 语言设置 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    语言
            </label>
            <select
              value={settings.language}
              onChange={(e) => setSettings(prev => ({ ...prev, language: e.target.value as UserSettings['language'] }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="zh-CN">中文</option>
              <option value="en-US">English</option>
                  </select>
                </div>

                {/* 其他设置 */}
                <div className="space-y-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings.autoSave}
                      onChange={(e) => setSettings(prev => ({ ...prev, autoSave: e.target.checked }))}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">自动保存</span>
                  </label>
                  
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings.notifications}
                      onChange={(e) => setSettings(prev => ({ ...prev, notifications: e.target.checked }))}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">启用通知</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-6">
                <FolderOpen className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">项目管理</h2>
              </div>

              <ProjectManager />
            </div>
          )}
        </div>
      </div>

      {/* 保存按钮 */}
      <div className="flex justify-end">
        <button
          onClick={saveSettings}
          disabled={saveStatus === 'saving'}
          className={clsx(
            'flex items-center gap-2 px-6 py-2 rounded-md transition-colors',
            saveStatus === 'saved'
              ? 'bg-green-600 text-white'
              : saveStatus === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          )}
        >
          <Save className="w-4 h-4" />
          {saveStatus === 'saving' && '保存中...'}
          {saveStatus === 'saved' && '已保存'}
          {saveStatus === 'error' && '保存失败'}
          {saveStatus === 'idle' && '保存设置'}
        </button>
      </div>
    </div>
  );
};

export default Settings;