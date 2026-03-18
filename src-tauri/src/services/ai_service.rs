use serde::{Deserialize, Serialize};
use reqwest::Client;

#[derive(Clone)]
pub struct AIService {
    client: Client,
    provider: String,
    api_key: String,
}

#[derive(Serialize)]
struct QwenRequest {
    model: String,
    messages: Vec<Message>,
}

#[derive(Serialize, Deserialize)]
struct Message {
    role: String,
    content: String,
}

#[derive(Deserialize)]
struct QwenResponse {
    output: Option<QwenOutput>,
    choices: Option<Vec<Choice>>,
}

#[derive(Deserialize)]
struct QwenOutput {
    text: String,
}

#[derive(Deserialize)]
struct Choice {
    message: Message,
}

impl AIService {
    pub fn new(provider: String, api_key: String) -> Self {
        Self {
            client: Client::new(),
            provider,
            api_key,
        }
    }

    /// 分析笔记爆点
    pub async fn analyze_note(&self, content: &str) -> anyhow::Result<NoteAnalysis> {
        let prompt = format!(
            r#"请分析以下小红书笔记的爆点要素，以JSON格式返回：

笔记内容：
{}

请分析并返回以下字段：
{{
  "title_formula": "标题公式（如：数字+痛点+解决方案）",
  "content_structure": "内容结构",
  "hook_points": ["钩子1", "钩子2"],
  "visual_style": "视觉风格",
  "emotional_triggers": ["情绪触发点1", "情绪触发点2"]
}}"#,
            content
        );

        let response = self.call_api(&prompt).await?;
        let analysis: NoteAnalysis = serde_json::from_str(&response)?;
        Ok(analysis)
    }

    /// 生成笔记
    pub async fn generate_note(
        &self,
        template: &str,
        keywords: &[String],
        industry: &str,
    ) -> anyhow::Result<GeneratedNote> {
        let prompt = format!(
            r#"基于以下模板和关键词，生成一篇小红书笔记：

模板结构：
{}

热搜关键词：{}
行业：{}

请生成标题、正文内容、推荐标签，以JSON格式返回：
{{
  "title": "笔记标题",
  "content": "笔记正文（包含emoji）",
  "tags": ["标签1", "标签2", "标签3"]
}}"#,
            template,
            keywords.join(", "),
            industry
        );

        let response = self.call_api(&prompt).await?;
        let note: GeneratedNote = serde_json::from_str(&response)?;
        Ok(note)
    }

    /// 分析评论痛点
    pub async fn analyze_reviews(&self, reviews: &[String]) -> anyhow::Result<ReviewAnalysis> {
        let reviews_text = reviews.join("\n");
        let prompt = format!(
            r#"请分析以下用户评论，提取痛点并转化为卖点，以JSON格式返回：

评论内容：
{}

请分析并返回：
{{
  "pain_points": [{{"keyword": "痛点词", "count": 提及次数}}],
  "selling_points": ["转化后的卖点1", "卖点2"],
  "generated_note": "基于痛点转化的带货笔记文案"
}}"#,
            reviews_text
        );

        let response = self.call_api(&prompt).await?;
        let analysis: ReviewAnalysis = serde_json::from_str(&response)?;
        Ok(analysis)
    }

    /// 调用AI API
    async fn call_api(&self, prompt: &str) -> anyhow::Result<String> {
        match self.provider.as_str() {
            "qwen" => self.call_qwen(prompt).await,
            "wenxin" => self.call_wenxin(prompt).await,
            "zhipu" => self.call_zhipu(prompt).await,
            "openai" => self.call_openai(prompt).await,
            _ => anyhow::bail!("不支持的AI服务提供商"),
        }
    }

    async fn call_qwen(&self, prompt: &str) -> anyhow::Result<String> {
        // 通义千问API调用 - 使用 OpenAI 兼容模式
        #[derive(Serialize)]
        struct OpenAICompatibleRequest {
            model: String,
            messages: Vec<Message>,
        }

        let request = OpenAICompatibleRequest {
            model: "qwen-turbo".to_string(),
            messages: vec![Message {
                role: "user".to_string(),
                content: prompt.to_string(),
            }],
        };

        let response = self.client
            .post("https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions")
            .header("Authorization", format!("Bearer {}", self.api_key))
            .json(&request)
            .send()
            .await?;

        let status = response.status();
        let text = response.text().await?;

        if !status.is_success() {
            anyhow::bail!("API 请求失败: {} - {}", status, text);
        }

        // 解析 OpenAI 兼容格式的响应
        let result: serde_json::Value = serde_json::from_str(&text)?;
        let content = result
            .get("choices")
            .and_then(|c| c.as_array())
            .and_then(|arr| arr.get(0))
            .and_then(|c| c.get("message"))
            .and_then(|m| m.get("content"))
            .and_then(|c| c.as_str())
            .unwrap_or("");

        Ok(content.to_string())
    }

    async fn call_wenxin(&self, _prompt: &str) -> anyhow::Result<String> {
        // TODO: 实现文心一言API调用
        anyhow::bail!("文心一言API暂未实现")
    }

    async fn call_zhipu(&self, _prompt: &str) -> anyhow::Result<String> {
        // TODO: 实现智谱API调用
        anyhow::bail!("智谱API暂未实现")
    }

    async fn call_openai(&self, _prompt: &str) -> anyhow::Result<String> {
        // TODO: 实现OpenAI API调用
        anyhow::bail!("OpenAI API暂未实现")
    }
}

#[derive(Deserialize)]
pub struct NoteAnalysis {
    pub title_formula: String,
    pub content_structure: String,
    pub hook_points: Vec<String>,
    pub visual_style: String,
    pub emotional_triggers: Vec<String>,
}

#[derive(Deserialize)]
pub struct GeneratedNote {
    pub title: String,
    pub content: String,
    pub tags: Vec<String>,
}

#[derive(Deserialize)]
pub struct ReviewAnalysis {
    pub pain_points: Vec<PainPoint>,
    pub selling_points: Vec<String>,
    pub generated_note: String,
}

#[derive(Deserialize)]
pub struct PainPoint {
    pub keyword: String,
    pub count: i32,
}
