use reqwest::Client;
use serde::{Deserialize, Serialize};

#[derive(Clone)]
pub struct ImageService {
    client: Client,
    provider: String,
    api_key: String,
}

#[derive(Serialize)]
struct WanxiangRequest {
    model: String,
    input: Input,
    parameters: Parameters,
}

#[derive(Serialize)]
struct Input {
    prompt: String,
}

#[derive(Serialize)]
struct Parameters {
    #[serde(skip_serializing_if = "Option::is_none")]
    size: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    n: Option<i32>,
}

#[derive(Deserialize)]
struct WanxiangResponse {
    output: Output,
}

#[derive(Deserialize)]
struct Output {
    task_status: String,
    #[serde(default)]
    results: Vec<ImageResult>,
    #[serde(default)]
    task_id: String,
}

#[derive(Deserialize)]
struct ImageResult {
    url: String,
}

impl ImageService {
    pub fn new(provider: String, api_key: String) -> Self {
        Self {
            client: Client::new(),
            provider,
            api_key,
        }
    }

    /// 生成图片
    pub async fn generate_image(&self, prompt: &str, style: &str) -> anyhow::Result<String> {
        let full_prompt = format!("{}，小红书风格，{}，高清", prompt, style);

        match self.provider.as_str() {
            "wanxiang" => self.call_wanxiang(&full_prompt).await,
            "midjourney" => self.call_midjourney(&full_prompt).await,
            "jimeng" => self.call_jimeng(&full_prompt).await,
            _ => anyhow::bail!("不支持的图像服务提供商"),
        }
    }

    async fn call_wanxiang(&self, prompt: &str) -> anyhow::Result<String> {
        let request = WanxiangRequest {
            model: "wanx-v1".to_string(),
            input: Input {
                prompt: prompt.to_string(),
            },
            parameters: Parameters {
                size: Some("1024*1024".to_string()),
                n: Some(1),
            },
        };

        let response = self
            .client
            .post("https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis")
            .header("Authorization", format!("Bearer {}", self.api_key))
            .header("X-DashScope-Async", "enable")
            .json(&request)
            .send()
            .await?
            .json::<WanxiangResponse>()
            .await?;

        // 异步任务，需要轮询获取结果
        if response.output.task_status == "PENDING" {
            // TODO: 实现轮询获取结果
            Ok(response.output.task_id)
        } else {
            Ok(response
                .output
                .results
                .get(0)
                .map(|r| r.url.clone())
                .unwrap_or_default())
        }
    }

    async fn call_midjourney(&self, _prompt: &str) -> anyhow::Result<String> {
        // TODO: 实现Midjourney API调用
        anyhow::bail!("Midjourney API暂未实现")
    }

    async fn call_jimeng(&self, _prompt: &str) -> anyhow::Result<String> {
        // TODO: 实现即梦AI API调用
        anyhow::bail!("即梦AI API暂未实现")
    }

    /// 检查任务状态
    pub async fn check_task_status(&self, task_id: &str) -> anyhow::Result<Option<String>> {
        if self.provider != "wanxiang" {
            return Ok(None);
        }

        let response = self
            .client
            .get(format!(
                "https://dashscope.aliyuncs.com/api/v1/tasks/{}",
                task_id
            ))
            .header("Authorization", format!("Bearer {}", self.api_key))
            .send()
            .await?
            .json::<WanxiangResponse>()
            .await?;

        if response.output.task_status == "SUCCEEDED" {
            Ok(response
                .output
                .results
                .get(0)
                .map(|r| r.url.clone()))
        } else {
            Ok(None)
        }
    }
}
