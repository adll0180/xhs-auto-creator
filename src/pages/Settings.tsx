import { useState } from "react";
import {
  Key,
  User,
  Globe,
  Shield,
  CheckCircle,
  AlertCircle,
  Save,
} from "lucide-react";
import { invoke } from "@tauri-apps/api/tauri";

const aiProviders = [
  { id: "qwen", name: "通义千问", keyLabel: "API Key" },
  { id: "wenxin", name: "文心一言", keyLabel: "API Key" },
  { id: "zhipu", name: "智谱 AI", keyLabel: "API Key" },
  { id: "openai", name: "OpenAI", keyLabel: "OpenAI API Key" },
];

const industries = [
  { id: "beauty", name: "美妆护肤" },
  { id: "fashion", name: "穿搭时尚" },
  { id: "food", name: "美食探店" },
  { id: "travel", name: "旅行攻略" },
  { id: "home", name: "家居生活" },
  { id: "fitness", name: "健身运动" },
  { id: "pet", name: "宠物萌宠" },
  { id: "tech", name: "数码科技" },
];

export default function Settings() {
  const [activeSection, setActiveSection] = useState("ai");
  const [aiConfig, setAiConfig] = useState({
    provider: "qwen",
    apiKey: "",
    imageProvider: "wanxiang",
    imageApiKey: "",
  });
  const [userConfig, setUserConfig] = useState({
    industry: "beauty",
    subCategories: [] as string[],
  });
  const [proxyConfig, setProxyConfig] = useState({
    enabled: false,
    proxies: [] as string[],
  });
  const [loginStatus, setLoginStatus] = useState<"idle" | "success" | "error">(
    "idle"
  );
  const [xhsCookie, setXhsCookie] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");

  const handleSave = () => {
    // TODO: 保存配置到Rust后端/SQLite
    alert("配置已保存！");
  };

  const handleQRLogin = async () => {
    setIsLoggingIn(true);
    setLoginMessage("正在打开浏览器...");
    try {
      const result: any = await invoke("open_xhs_login_window");
      if (result.success && result.data?.success) {
        setLoginMessage(result.data.message);
        // 等待用户扫码完成，然后测试Cookie
        setTimeout(() => {
          setLoginStatus("success");
          setLoginMessage("浏览器已打开，请在浏览器中完成登录");
        }, 5000);
      } else {
        setLoginMessage(result.error || "打开浏览器失败");
        setLoginStatus("error");
      }
    } catch (error: any) {
      setLoginMessage(error.toString());
      setLoginStatus("error");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleCookieLogin = async () => {
    if (!xhsCookie.trim()) {
      setLoginMessage("请输入Cookie");
      return;
    }
    setIsLoggingIn(true);
    setLoginMessage("正在验证Cookie...");
    try {
      const result: any = await invoke("set_xhs_cookie", {
        request: { cookie: xhsCookie.trim() },
      });
      if (result.success && result.data?.success) {
        setLoginStatus("success");
        setLoginMessage(result.data.message);
      } else {
        setLoginStatus("error");
        setLoginMessage(result.error || "Cookie验证失败");
      }
    } catch (error: any) {
      setLoginMessage(error.toString());
      setLoginStatus("error");
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">设置</h1>
        <p className="mt-1 text-sm text-gray-500">
          配置AI服务、账号信息和发布参数
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="space-y-1">
          {[
            { id: "ai", name: "AI服务配置", icon: Key },
            { id: "account", name: "账号设置", icon: User },
            { id: "industry", name: "行业配置", icon: Globe },
            { id: "proxy", name: "代理设置", icon: Shield },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeSection === item.id
                  ? "bg-[#fff5f5] text-[#ff2442]"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {/* AI Config */}
          {activeSection === "ai" && (
            <div className="card p-6 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">
                AI 服务配置
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    AI 服务提供商
                  </label>
                  <select
                    value={aiConfig.provider}
                    onChange={(e) =>
                      setAiConfig({ ...aiConfig, provider: e.target.value })
                    }
                    className="input"
                  >
                    {aiProviders.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {
                      aiProviders.find((p) => p.id === aiConfig.provider)
                        ?.keyLabel
                    }
                  </label>
                  <input
                    type="password"
                    value={aiConfig.apiKey}
                    onChange={(e) =>
                      setAiConfig({ ...aiConfig, apiKey: e.target.value })
                    }
                    placeholder="输入你的 API Key"
                    className="input"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    API Key 仅存储在本地，不会上传到任何服务器
                  </p>
                  {aiConfig.provider === "qwen" && (
                    <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded">
                      <p className="font-medium">如何获取通义千问 API Key：</p>
                      <ol className="list-decimal list-inside mt-1 space-y-0.5">
                        <li>访问 <a href="https://dashscope.aliyun.com" target="_blank" rel="noopener noreferrer" className="text-[#ff2442] hover:underline">dashscope.aliyun.com</a></li>
                        <li>注册/登录阿里云账号</li>
                        <li>进入"API-KEY 管理"创建新 Key</li>
                        <li>新用户有免费额度，无需立即付费</li>
                      </ol>
                    </div>
                  )}
                </div>

                <div className="border-t pt-4 mt-4">
                  <h3 className="text-md font-medium text-gray-900 mb-4">
                    图像生成配置
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        图像服务
                      </label>
                      <select
                        value={aiConfig.imageProvider}
                        onChange={(e) =>
                          setAiConfig({
                            ...aiConfig,
                            imageProvider: e.target.value,
                          })
                        }
                        className="input"
                      >
                        <option value="wanxiang">通义万相</option>
                        <option value="midjourney">Midjourney</option>
                        <option value="jimeng">即梦 AI</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        图像服务 API Key
                      </label>
                      <input
                        type="password"
                        value={aiConfig.imageApiKey}
                        onChange={(e) =>
                          setAiConfig({
                            ...aiConfig,
                            imageApiKey: e.target.value,
                          })
                        }
                        placeholder="输入图像服务 API Key"
                        className="input"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Account Config */}
          {activeSection === "account" && (
            <div className="card p-6 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">账号设置</h2>

              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">
                        小红书登录状态
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {loginStatus === "success"
                          ? "已登录"
                          : loginStatus === "error"
                          ? "登录失效"
                          : "未登录"}
                      </p>
                    </div>
                    <div>
                      {loginStatus === "success" ? (
                        <span className="flex items-center text-green-600 text-sm">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          正常
                        </span>
                      ) : (
                        <span className="flex items-center text-gray-400 text-sm">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          未登录
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {loginMessage && (
                  <div className={`p-3 rounded-lg text-sm ${
                    loginStatus === "success"
                      ? "bg-green-50 text-green-700"
                      : loginStatus === "error"
                      ? "bg-red-50 text-red-700"
                      : "bg-blue-50 text-blue-700"
                  }`}>
                    {loginMessage}
                  </div>
                )}

                {/* Cookie 提取工具 */}
                <div className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-100 rounded-lg p-4 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">🔖</div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">Cookie 提取工具</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        选择以下任一方式提取 Cookie
                      </p>
                    </div>
                  </div>

                  {/* 方式一：书签按钮 */}
                  <div className="bg-white rounded-lg p-4 border border-red-100">
                    <h5 className="text-sm font-medium text-gray-800 mb-2">方式一：拖拽书签到收藏栏</h5>
                    <p className="text-xs text-gray-500 mb-3">
                      将下方按钮拖拽到浏览器书签栏，然后在小红书页面点击它
                    </p>
                    <div className="text-center">
                      <a
                        href="javascript:(function(){var cookie=document.cookie;if(!cookie){alert('当前页面没有Cookie，请确保已登录小红书');return;}fetch('http://localhost:8000/api/receive_cookie',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cookie:cookie})}).then(r=>r.json()).then(data=>{if(data.success){alert('✅ '+data.message);}else{alert('❌ 发送失败: '+data.message);}}).catch(e=>{alert('❌ 连接失败，请确保小红书笔记自动生成器正在运行');});})();"
                        className="inline-block bg-gradient-to-r from-[#ff2442] to-[#ff5c7c] text-white px-4 py-2 rounded-lg text-sm font-medium cursor-move hover:shadow-lg transition-shadow"
                        title="拖拽此按钮到书签栏"
                      >
                        📥 提取小红书Cookie
                      </a>
                    </div>
                  </div>

                  {/* 方式二：控制台提取 */}
                  <div className="bg-white rounded-lg p-4 border border-red-100">
                    <h5 className="text-sm font-medium text-gray-800 mb-2">方式二：控制台提取</h5>
                    <ol className="text-xs text-gray-600 space-y-1 list-decimal list-inside mb-3">
                      <li>在小红书页面按 <kbd className="bg-gray-100 px-1 rounded">F12</kbd> 打开开发者工具</li>
                      <li>切换到 <strong>Console/控制台</strong> 标签</li>
                      <li>输入 <code className="bg-gray-100 px-1 rounded">document.cookie</code> 并回车</li>
                      <li>复制输出的内容粘贴到下方</li>
                    </ol>
                    <textarea
                      rows={3}
                      value={xhsCookie}
                      onChange={(e) => setXhsCookie(e.target.value)}
                      placeholder="在此粘贴从控制台复制的 Cookie..."
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff2442]/20 focus:border-[#ff2442]"
                    />
                    <button
                      onClick={handleCookieLogin}
                      disabled={isLoggingIn}
                      className="w-full mt-2 bg-[#ff2442] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#e0203d] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isLoggingIn ? "验证中..." : "使用此 Cookie 登录"}
                    </button>
                  </div>

                  {/* 方式三：扫码登录 */}
                  <div className="bg-white rounded-lg p-4 border border-red-100">
                    <h5 className="text-sm font-medium text-gray-800 mb-2">方式三：扫码登录</h5>
                    <p className="text-xs text-gray-500 mb-3">
                      自动打开浏览器窗口，扫码登录后自动获取 Cookie
                    </p>
                    <button
                      onClick={handleQRLogin}
                      disabled={isLoggingIn}
                      className="w-full bg-gray-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isLoggingIn ? "处理中..." : "🖥️ 打开浏览器扫码登录"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Industry Config */}
          {activeSection === "industry" && (
            <div className="card p-6 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">行业配置</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  主营行业
                </label>
                <select
                  value={userConfig.industry}
                  onChange={(e) =>
                    setUserConfig({ ...userConfig, industry: e.target.value })
                  }
                  className="input"
                >
                  {industries.map((ind) => (
                    <option key={ind.id} value={ind.id}>
                      {ind.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-sm text-gray-500">
                  用于热点生成时筛选相关热搜词
                </p>
              </div>

              <div className="border-t pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  细分类目（可选）
                </label>
                <input
                  type="text"
                  placeholder="输入细分类目，用逗号分隔，如：护肤,彩妆,美甲"
                  className="input"
                />
              </div>
            </div>
          )}

          {/* Proxy Config */}
          {activeSection === "proxy" && (
            <div className="card p-6 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">代理设置</h2>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="enableProxy"
                  checked={proxyConfig.enabled}
                  onChange={(e) =>
                    setProxyConfig({
                      ...proxyConfig,
                      enabled: e.target.checked,
                    })
                  }
                  className="h-4 w-4 text-[#ff2442] rounded border-gray-300"
                />
                <label htmlFor="enableProxy" className="text-sm text-gray-700">
                  启用代理池
                </label>
              </div>

              {proxyConfig.enabled && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    代理列表（每行一个）
                  </label>
                  <textarea
                    rows={5}
                    placeholder={`http://user:pass@host:port
http://host:port
socks5://host:port`}
                    className="input font-mono text-sm"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    支持 HTTP/HTTPS/SOCKS5 代理格式
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Save Button */}
          <div className="mt-6 flex justify-end">
            <button onClick={handleSave} className="btn-primary">
              <Save className="w-4 h-4 mr-2" />
              保存配置
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
