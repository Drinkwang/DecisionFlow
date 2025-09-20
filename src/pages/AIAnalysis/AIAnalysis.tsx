import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Lightbulb, TrendingUp, AlertTriangle, Target, Zap, RefreshCw, Download, Copy, ThumbsUp, ThumbsDown, Star, Settings } from 'lucide-react';
import { clsx } from 'clsx';
import { getAIService, loadAIServiceFromStorage } from '../../modules/ai/aiService';
import { Link } from 'react-router-dom';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  analysis?: {
    suggestions: string[];
    risks: string[];
    opportunities: string[];
    confidence: number;
  };
}

interface AnalysisTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  prompt: string;
  category: 'decision' | 'risk' | 'strategy' | 'innovation';
}

const ANALYSIS_TEMPLATES: AnalysisTemplate[] = [
  {
    id: 'decision-analysis',
    name: '决策分析',
    description: '分析决策选项的利弊和最优方案',
    icon: '🎯',
    prompt: '请帮我分析以下决策问题，提供详细的利弊分析和建议：',
    category: 'decision'
  },
  {
    id: 'risk-assessment',
    name: '风险评估',
    description: '识别和评估潜在风险及应对策略',
    icon: '⚠️',
    prompt: '请对以下情况进行风险评估，识别潜在风险并提供应对建议：',
    category: 'risk'
  },
  {
    id: 'strategy-planning',
    name: '战略规划',
    description: '制定长期战略和实施路径',
    icon: '📈',
    prompt: '请帮我制定战略规划，分析市场机会和实施路径：',
    category: 'strategy'
  },
  {
    id: 'innovation-brainstorm',
    name: '创新思维',
    description: '激发创新想法和解决方案',
    icon: '💡',
    prompt: '请用创新思维帮我分析以下问题，提供创新性解决方案：',
    category: 'innovation'
  },
  {
    id: 'swot-analysis',
    name: 'SWOT分析',
    description: '分析优势、劣势、机会和威胁',
    icon: '🔍',
    prompt: '请对以下情况进行SWOT分析（优势、劣势、机会、威胁）：',
    category: 'strategy'
  },
  {
    id: 'cost-benefit',
    name: '成本效益分析',
    description: '评估投入产出比和经济效益',
    icon: '💰',
    prompt: '请进行成本效益分析，评估投入产出比和经济可行性：',
    category: 'decision'
  }
];

const CATEGORY_CONFIG = {
  decision: { name: '决策分析', color: 'bg-blue-100 text-blue-800' },
  risk: { name: '风险管理', color: 'bg-red-100 text-red-800' },
  strategy: { name: '战略规划', color: 'bg-green-100 text-green-800' },
  innovation: { name: '创新思维', color: 'bg-purple-100 text-purple-800' }
};

// AI响应处理
const getAIResponse = async (userMessage: string, template?: AnalysisTemplate): Promise<Message> => {
  const aiService = getAIService();
  
  if (!aiService) {
    throw new Error('AI服务未配置，请先在设置中配置API');
  }

  try {
    let response;
    
    // 根据模板类型选择不同的AI方法
    if (template) {
      switch (template.id) {
        case 'swot-analysis':
          response = await aiService.generateSWOTAnalysis(userMessage);
          break;
        case 'innovation-brainstorm':
          response = await aiService.generateBrainstormIdeas(userMessage);
          break;
        default:
          response = await aiService.generateAnalysis(`${template.prompt}\n\n${userMessage}`);
      }
    } else {
      response = await aiService.generateAnalysis(userMessage);
    }

    // 解析AI响应，提取结构化信息
    const analysis = parseAIAnalysis(response.content);

    return {
      id: Date.now().toString(),
      type: 'ai',
      content: response.content,
      timestamp: new Date(),
      analysis
    };
  } catch (error) {
    console.error('AI分析失败:', error);
    throw error;
  }
};

// 解析AI响应中的结构化信息
const parseAIAnalysis = (content: string) => {
  // 简单的关键词提取，实际项目中可以使用更复杂的NLP处理
  const suggestions: string[] = [];
  const risks: string[] = [];
  const opportunities: string[] = [];
  
  // 提取建议
  const suggestionMatches = content.match(/(?:建议|推荐|应该)([^。\n]*)/g);
  if (suggestionMatches) {
    suggestions.push(...suggestionMatches.slice(0, 4));
  }
  
  // 提取风险
  const riskMatches = content.match(/(?:风险|威胁|挑战)([^。\n]*)/g);
  if (riskMatches) {
    risks.push(...riskMatches.slice(0, 3));
  }
  
  // 提取机会
  const opportunityMatches = content.match(/(?:机会|优势|潜力)([^。\n]*)/g);
  if (opportunityMatches) {
    opportunities.push(...opportunityMatches.slice(0, 3));
  }
  
  // 计算置信度（基于内容长度和结构化程度）
  const confidence = Math.min(95, Math.max(60, 
    Math.floor((content.length / 50) + (suggestions.length + risks.length + opportunities.length) * 5)
  ));
  
  return {
    suggestions: suggestions.length > 0 ? suggestions : ['基于AI分析提供的专业建议'],
    risks: risks.length > 0 ? risks : ['需要关注的潜在风险'],
    opportunities: opportunities.length > 0 ? opportunities : ['可以把握的发展机会'],
    confidence
  };
};

export const AIAnalysis: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<AnalysisTemplate | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [aiConfigured, setAiConfigured] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // 初始化AI服务
  useEffect(() => {
    const aiService = loadAIServiceFromStorage();
    setAiConfigured(!!aiService);
  }, []);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 发送消息
  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputMessage;
    const currentTemplate = selectedTemplate;
    setInputMessage('');
    setIsLoading(true);

    try {
      const aiResponse = await getAIResponse(currentInput, currentTemplate || undefined);
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('AI分析失败:', error);
      let errorContent = '抱歉，AI分析服务暂时不可用，请稍后重试。';
      
      if (error instanceof Error) {
        if (error.message.includes('AI服务未配置')) {
          errorContent = 'AI服务未配置，请先在设置中配置您的API密钥。';
        } else if (error.message.includes('API Key')) {
          errorContent = 'API密钥无效，请检查设置中的配置。';
        } else {
          errorContent = `AI分析失败：${error.message}`;
        }
      }
      
      const errorMessage: Message = {
        id: Date.now().toString(),
        type: 'ai',
        content: errorContent,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // 使用模板
  const useTemplate = (template: AnalysisTemplate) => {
    setInputMessage(template.prompt);
    setSelectedTemplate(template);
    inputRef.current?.focus();
  };

  // 清空对话
  const clearChat = () => {
    setMessages([]);
    setSelectedTemplate(null);
  };

  // 复制消息
  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  // 过滤模板
  const filteredTemplates = selectedCategory === 'all' 
    ? ANALYSIS_TEMPLATES 
    : ANALYSIS_TEMPLATES.filter(t => t.category === selectedCategory);

  // 格式化时间
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* 头部 */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">AI智能分析</h1>
              <div className="flex items-center gap-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">让AI助手帮您分析决策问题</p>
                {!aiConfigured && (
                  <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-xs">未配置AI</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            {!aiConfigured && (
              <Link
                to="/settings"
                className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
              >
                <Settings className="w-4 h-4" />
                配置AI
              </Link>
            )}
            <button
              onClick={clearChat}
              className="px-3 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* AI配置状态提示 */}
        {!aiConfigured && (
          <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                  AI服务未配置
                </p>
                <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                  请先在设置中配置您的AI API（支持OpenAI、DeepSeek、Anthropic等），以使用AI智能分析功能。
                </p>
                <Link
                  to="/settings"
                  className="inline-flex items-center gap-1 mt-2 text-sm text-amber-800 dark:text-amber-200 hover:text-amber-900 dark:hover:text-amber-100 font-medium"
                >
                  立即配置 →
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* 侧边栏 - 分析模板 */}
        <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-4 overflow-y-auto">
          <div className="mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">分析模板</h3>
            
            {/* 分类过滤 */}
            <div className="mb-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              >
                <option value="all">所有分类</option>
                {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                  <option key={key} value={key}>{config.name}</option>
                ))}
              </select>
            </div>
            
            {/* 模板列表 */}
            <div className="space-y-2">
              {filteredTemplates.map(template => {
                const categoryConfig = CATEGORY_CONFIG[template.category];
                return (
                  <button
                    key={template.id}
                    onClick={() => aiConfigured && useTemplate(template)}
                    disabled={!aiConfigured}
                    className={clsx(
                      'w-full p-3 rounded-lg border text-left transition-all',
                      !aiConfigured
                        ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 cursor-not-allowed opacity-60'
                        : selectedTemplate?.id === template.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 hover:shadow-sm'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-lg">{template.icon}</span>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                          {template.name}
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                          {template.description}
                        </p>
                        <span className={clsx(
                          'inline-block px-2 py-1 rounded-full text-xs font-medium mt-2',
                          categoryConfig.color
                        )}>
                          {categoryConfig.name}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 主聊天区域 */}
        <div className="flex-1 flex flex-col">
          {/* 消息列表 */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center max-w-md">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bot className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    欢迎使用AI智能分析
                  </h3>
                  {aiConfigured ? (
                    <>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        选择左侧的分析模板开始，或直接输入您的问题
                      </p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400 rounded-full text-sm">
                          决策分析
                        </span>
                        <span className="px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400 rounded-full text-sm">
                          风险评估
                        </span>
                        <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-400 rounded-full text-sm">
                          战略规划
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        请先配置AI服务以开始使用智能分析功能
                      </p>
                      <Link
                        to="/settings"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        前往设置
                      </Link>
                    </>
                  )}
                </div>
              </div>
            ) : (
              messages.map(message => (
                <div key={message.id} className={clsx(
                  'flex gap-3',
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                )}>
                  {message.type === 'ai' && (
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  
                  <div className={clsx(
                    'max-w-3xl rounded-lg p-4',
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
                  )}>
                    <div className="flex items-start justify-between mb-2">
                      <span className={clsx(
                        'text-xs font-medium',
                        message.type === 'user'
                          ? 'text-blue-100'
                          : 'text-gray-600 dark:text-gray-400'
                      )}>
                        {message.type === 'user' ? '您' : 'AI助手'}
                      </span>
                      <div className="flex items-center gap-1 ml-2">
                        <span className={clsx(
                          'text-xs',
                          message.type === 'user'
                            ? 'text-blue-100'
                            : 'text-gray-500 dark:text-gray-400'
                        )}>
                          {formatTime(message.timestamp)}
                        </span>
                        <button
                          onClick={() => copyMessage(message.content)}
                          className={clsx(
                            'p-1 rounded transition-colors',
                            message.type === 'user'
                              ? 'hover:bg-blue-700 text-blue-100'
                              : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400'
                          )}
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    
                    <div className={clsx(
                      'whitespace-pre-wrap',
                      message.type === 'user'
                        ? 'text-white'
                        : 'text-gray-900 dark:text-white'
                    )}>
                      {message.content}
                    </div>
                    
                    {/* AI分析结果 */}
                    {message.analysis && (
                      <div className="mt-4 space-y-3">
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4 text-blue-600" />
                          <span className="font-medium text-gray-900 dark:text-white">置信度</span>
                          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${message.analysis.confidence}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {message.analysis.confidence}%
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <Lightbulb className="w-4 h-4 text-green-600" />
                              <span className="font-medium text-green-800 dark:text-green-400">建议</span>
                            </div>
                            <ul className="space-y-1">
                              {message.analysis.suggestions.map((suggestion, index) => (
                                <li key={index} className="text-sm text-green-700 dark:text-green-300">
                                  • {suggestion}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <AlertTriangle className="w-4 h-4 text-red-600" />
                              <span className="font-medium text-red-800 dark:text-red-400">风险</span>
                            </div>
                            <ul className="space-y-1">
                              {message.analysis.risks.map((risk, index) => (
                                <li key={index} className="text-sm text-red-700 dark:text-red-300">
                                  • {risk}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <TrendingUp className="w-4 h-4 text-blue-600" />
                              <span className="font-medium text-blue-800 dark:text-blue-400">机会</span>
                            </div>
                            <ul className="space-y-1">
                              {message.analysis.opportunities.map((opportunity, index) => (
                                <li key={index} className="text-sm text-blue-700 dark:text-blue-300">
                                  • {opportunity}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        
                        <div className="flex gap-2 pt-2">
                          <button className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-green-600 transition-colors">
                            <ThumbsUp className="w-3 h-3" />
                            有用
                          </button>
                          <button className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-red-600 transition-colors">
                            <ThumbsDown className="w-3 h-3" />
                            无用
                          </button>
                          <button className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-yellow-600 transition-colors">
                            <Star className="w-3 h-3" />
                            收藏
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {message.type === 'user' && (
                    <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              ))
            )}
            
            {/* 加载指示器 */}
            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">AI正在分析中...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* 输入区域 */}
          <div className="border-t border-gray-200 dark:border-gray-700 p-4">
            <div className="flex gap-3">
              <div className="flex-1">
                <textarea
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder={aiConfigured ? "输入您的问题，或选择左侧模板开始分析..." : "请先配置AI服务以使用智能分析功能"}
                  className={clsx(
                    "w-full px-4 py-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                    aiConfigured 
                      ? "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
                      : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                  )}
                  rows={3}
                  disabled={isLoading || !aiConfigured}
                />
              </div>
              <button
                onClick={sendMessage}
                disabled={!inputMessage.trim() || isLoading || !aiConfigured}
                className={clsx(
                  'px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-2',
                  inputMessage.trim() && !isLoading && aiConfigured
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                )}
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                发送
              </button>
            </div>
            
            {selectedTemplate && (
              <div className="mt-2 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span>{selectedTemplate.icon}</span>
                <span>使用模板：{selectedTemplate.name}</span>
                <button
                  onClick={() => setSelectedTemplate(null)}
                  className="text-blue-600 hover:text-blue-700 transition-colors"
                >
                  清除
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAnalysis;