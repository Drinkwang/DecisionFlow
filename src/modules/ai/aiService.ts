import { AIConfig } from '../../types';

export interface AIResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface AIError {
  message: string;
  code?: string;
  status?: number;
}

export class AIService {
  private config: AIConfig;

  constructor(config: AIConfig) {
    this.config = config;
  }

  updateConfig(config: AIConfig) {
    this.config = config;
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await this.makeRequest({
        messages: [{ role: 'user', content: 'Hello' }],
        max_tokens: 10
      });
      return !!response.content;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }

  async generateAnalysis(prompt: string, context?: any): Promise<AIResponse> {
    const messages = [
      {
        role: 'system',
        content: '你是一个专业的决策分析助手，请根据用户提供的信息进行深入分析，并提供有价值的建议。'
      },
      {
        role: 'user',
        content: context ? `${prompt}\n\n上下文信息：${JSON.stringify(context, null, 2)}` : prompt
      }
    ];

    return this.makeRequest({
      messages,
      max_tokens: this.config.maxTokens,
      temperature: this.config.temperature
    });
  }

  async generateSWOTAnalysis(topic: string, context?: any): Promise<AIResponse> {
    const prompt = `请为"${topic}"进行SWOT分析，分别从优势(Strengths)、劣势(Weaknesses)、机会(Opportunities)、威胁(Threats)四个维度进行详细分析。请以结构化的方式输出结果。`;
    return this.generateAnalysis(prompt, context);
  }

  async generateDecisionTree(problem: string, options: string[]): Promise<AIResponse> {
    const prompt = `请为以下决策问题构建决策树："${problem}"\n\n可选方案：${options.join(', ')}\n\n请分析每个方案的优缺点、风险和预期结果，并提供决策建议。`;
    return this.generateAnalysis(prompt);
  }

  async generateBrainstormIdeas(topic: string, constraints?: string[]): Promise<AIResponse> {
    const constraintsText = constraints && constraints.length > 0 
      ? `\n\n约束条件：${constraints.join(', ')}` 
      : '';
    const prompt = `请为"${topic}"进行头脑风暴，生成创新的想法和解决方案。${constraintsText}\n\n请提供至少10个不同的想法，每个想法都要有简短的说明。`;
    return this.generateAnalysis(prompt);
  }

  private async makeRequest(requestBody: any): Promise<AIResponse> {
    if (!this.config.apiKey) {
      throw new Error('API Key 未配置');
    }

    if (!this.config.endpoint) {
      throw new Error('API 端点未配置');
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };

    // 根据不同的提供商设置认证头
    switch (this.config.provider) {
      case 'openai':
      case 'deepseek':
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        break;
      case 'anthropic':
        headers['x-api-key'] = this.config.apiKey;
        headers['anthropic-version'] = '2023-06-01';
        break;
      case 'custom':
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        break;
    }

    // 构建请求体
    const body = this.buildRequestBody(requestBody);

    try {
      const response = await fetch(this.getEndpoint(), {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API 请求失败: ${response.status} ${response.statusText}${errorData.error?.message ? ` - ${errorData.error.message}` : ''}`);
      }

      const data = await response.json();
      return this.parseResponse(data);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('网络请求失败');
    }
  }

  private buildRequestBody(requestBody: any): any {
    const { messages, max_tokens, temperature } = requestBody;

    switch (this.config.provider) {
      case 'openai':
      case 'deepseek':
        return {
          model: this.config.model,
          messages,
          max_tokens,
          temperature
        };
      case 'anthropic':
        return {
          model: this.config.model,
          max_tokens,
          temperature,
          messages
        };
      case 'custom':
        return {
          model: this.config.model,
          messages,
          max_tokens,
          temperature
        };
      default:
        throw new Error(`不支持的AI提供商: ${this.config.provider}`);
    }
  }

  private getEndpoint(): string {
    const baseUrl = this.config.endpoint;
    
    switch (this.config.provider) {
      case 'openai':
      case 'deepseek':
        return `${baseUrl}/chat/completions`;
      case 'anthropic':
        return `${baseUrl}/messages`;
      case 'custom':
        return `${baseUrl}/chat/completions`;
      default:
        throw new Error(`不支持的AI提供商: ${this.config.provider}`);
    }
  }

  private parseResponse(data: any): AIResponse {
    switch (this.config.provider) {
      case 'openai':
      case 'deepseek':
      case 'custom':
        return {
          content: data.choices?.[0]?.message?.content || '',
          usage: data.usage ? {
            promptTokens: data.usage.prompt_tokens,
            completionTokens: data.usage.completion_tokens,
            totalTokens: data.usage.total_tokens
          } : undefined
        };
      case 'anthropic':
        return {
          content: data.content?.[0]?.text || '',
          usage: data.usage ? {
            promptTokens: data.usage.input_tokens,
            completionTokens: data.usage.output_tokens,
            totalTokens: data.usage.input_tokens + data.usage.output_tokens
          } : undefined
        };
      default:
        throw new Error(`不支持的AI提供商: ${this.config.provider}`);
    }
  }
}

// 全局AI服务实例
let aiServiceInstance: AIService | null = null;

export const getAIService = (): AIService | null => {
  return aiServiceInstance;
};

export const initializeAIService = (config: AIConfig): AIService => {
  aiServiceInstance = new AIService(config);
  return aiServiceInstance;
};

export const updateAIService = (config: AIConfig): void => {
  if (aiServiceInstance) {
    aiServiceInstance.updateConfig(config);
  } else {
    initializeAIService(config);
  }
};

// 从本地存储加载配置并初始化AI服务
export const loadAIServiceFromStorage = (): AIService | null => {
  try {
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      if (settings.aiConfig) {
        return initializeAIService(settings.aiConfig);
      }
    }
  } catch (error) {
    console.error('Failed to load AI service from storage:', error);
  }
  return null;
};