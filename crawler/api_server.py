"""
小红书爬虫 FastAPI 服务
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from typing import List, Optional, Dict
import asyncio
import os
import sys

# 添加当前目录到路径
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from xhs_crawler import XHSCrawler, NoteDetail, HotSearchItem, Comment

app = FastAPI(title="小红书爬虫服务", version="1.0.0")

# 配置 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 全局爬虫实例
crawler: Optional[XHSCrawler] = None


class FetchNoteRequest(BaseModel):
    url: str
    cookie: Optional[str] = None


class FetchCommentsRequest(BaseModel):
    note_id: str
    cookie: Optional[str] = None


class SetCookieRequest(BaseModel):
    cookie: str


class ApiResponse(BaseModel):
    success: bool
    data: Optional[dict] = None
    message: Optional[str] = None


@app.get("/")
async def root():
    return {"message": "小红书爬虫服务", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.get("/cookie_extractor", response_class=HTMLResponse)
async def cookie_extractor_page():
    """Cookie 提取工具页面"""
    try:
        with open(os.path.join(os.path.dirname(__file__), "cookie_extractor.html"), "r", encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        return HTMLResponse(content="<h1>页面未找到</h1>", status_code=404)


@app.post("/api/set_cookie", response_model=ApiResponse)
async def set_cookie(request: SetCookieRequest):
    """手动设置Cookie，用于已登录状态的维持"""
    global crawler
    try:
        if crawler:
            await crawler.close()

        crawler = XHSCrawler(cookie=request.cookie)
        print(f"Cookie已设置: {request.cookie[:50]}...")

        # 测试Cookie是否有效
        await crawler.init_browser(headless=True)
        await crawler.page.goto("https://www.xiaohongshu.com", wait_until="domcontentloaded")
        await asyncio.sleep(2)

        # 检查是否已登录（查找头像或用户名元素）
        logged_in_selectors = [
            '.avatar img',
            '.user-avatar',
            '[class*="avatar"]',
            '.user-name'
        ]

        is_logged_in = False
        for selector in logged_in_selectors:
            try:
                elem = await crawler.page.query_selector(selector)
                if elem and await elem.is_visible():
                    is_logged_in = True
                    print(f"检测到登录状态元素: {selector}")
                    break
            except:
                continue

        if is_logged_in:
            return ApiResponse(success=True, message="Cookie有效，已登录")
        else:
            return ApiResponse(success=True, message="Cookie已设置，但可能未登录或页面结构不同")

    except Exception as e:
        print(f"设置Cookie失败: {e}")
        return ApiResponse(success=False, message=str(e))


@app.post("/api/receive_cookie", response_model=ApiResponse)
async def receive_cookie(request: SetCookieRequest):
    """从浏览器书签脚本接收Cookie"""
    global crawler
    try:
        print(f"从浏览器接收到Cookie: {request.cookie[:100]}...")

        if crawler:
            await crawler.close()

        crawler = XHSCrawler(cookie=request.cookie)

        # 验证Cookie
        await crawler.init_browser(headless=True)
        await crawler.page.goto("https://www.xiaohongshu.com", wait_until="domcontentloaded")
        await asyncio.sleep(2)

        # 获取当前URL和页面标题
        current_url = crawler.page.url
        title = await crawler.page.title()

        print(f"Cookie验证 - URL: {current_url}, 标题: {title}")

        # 检查登录状态
        logged_in_selectors = [
            '.avatar',
            '.user-avatar',
            '[class*="avatar"]',
            '.user-name',
            '.nickname'
        ]

        is_logged_in = False
        username = None
        for selector in logged_in_selectors:
            try:
                elem = await crawler.page.query_selector(selector)
                if elem:
                    text = await elem.inner_text()
                    if text:
                        username = text.strip()
                        is_logged_in = True
                        print(f"检测到用户: {username}")
                        break
            except:
                continue

        if is_logged_in:
            return ApiResponse(
                success=True,
                message=f"Cookie自动提取成功！检测到用户: {username or '未知'}",
                data={"username": username}
            )
        else:
            return ApiResponse(
                success=True,
                message="Cookie已接收，但未检测到登录状态，请确保已登录小红书",
                data={"current_url": current_url}
            )

    except Exception as e:
        print(f"接收Cookie失败: {e}")
        import traceback
        traceback.print_exc()
        return ApiResponse(success=False, message=str(e))


@app.post("/api/test_browser", response_model=ApiResponse)
async def test_browser():
    """测试浏览器是否能正常显示"""
    global crawler
    try:
        if crawler:
            await crawler.close()

        crawler = XHSCrawler()
        await crawler.init_browser(headless=False)

        # 访问百度测试浏览器显示
        await crawler.page.goto("https://www.baidu.com", wait_until="domcontentloaded")
        await asyncio.sleep(2)

        # 截图
        await crawler.page.screenshot(path="/tmp/browser_test.png", full_page=True)

        return ApiResponse(
            success=True,
            message="浏览器测试完成，请查看弹出的窗口",
            data={"screenshot": "/tmp/browser_test.png"}
        )

    except Exception as e:
        return ApiResponse(success=False, message=str(e))


@app.post("/api/fetch_note", response_model=ApiResponse)
async def fetch_note(request: FetchNoteRequest):
    """抓取笔记详情"""
    global crawler

    try:
        if not crawler or crawler.cookie != request.cookie:
            if crawler:
                await crawler.close()
            crawler = XHSCrawler(cookie=request.cookie)

        # 使用非 headless 模式以便扫码登录
        print("正在初始化浏览器...")
        await crawler.init_browser(headless=False)
        print("浏览器已启动，请查看弹出的窗口")

        # 直接访问笔记页面
        print(f"正在访问笔记页面: {request.url}")
        await crawler.page.goto(request.url, wait_until="domcontentloaded")
        await asyncio.sleep(3)

        # 保存截图用于调试
        screenshot_path = "/tmp/xhs_note_screenshot.png"
        await crawler.page.screenshot(path=screenshot_path, full_page=True)
        print(f"页面截图已保存: {screenshot_path}")

        # 检查页面内容
        page_title = await crawler.page.title()
        current_url = crawler.page.url
        print(f"页面标题: {page_title}")
        print(f"当前URL: {current_url}")

        # 检查是否被重定向到首页（需要登录的标志）
        is_redirected_to_home = "explore" not in current_url and "xhslink" not in current_url
        if is_redirected_to_home:
            print("页面被重定向到首页，需要登录才能查看该笔记")

        # 检查是否需要登录 - 通过查找登录相关元素
        login_selectors = [
            'div.login-modal',
            'div[class*="login"]',
            'button[class*="login"]',
            '.phone-login',
            '.qr-code-login',
            'text=登录',
            'text=扫码登录',
            'canvas',  # 二维码通常是canvas元素
            'img[src*="qr"]',
            '.qrcode',
            '.qr-code'
        ]

        needs_login = False
        login_element_info = None
        for selector in login_selectors:
            try:
                elem = await crawler.page.query_selector(selector)
                if elem:
                    is_visible = await elem.is_visible()
                    if is_visible:
                        print(f"检测到登录元素: {selector}")
                        needs_login = True
                        # 尝试保存二维码截图
                        try:
                            qr_path = f"/tmp/xhs_login_{selector.replace(' ', '_').replace('[', '').replace(']', '').replace('=', '')}.png"
                            await elem.screenshot(path=qr_path)
                            print(f"登录元素截图已保存: {qr_path}")
                            login_element_info = {"selector": selector, "screenshot": qr_path}
                        except:
                            pass
                        break
            except Exception as e:
                continue

        # 如果被重定向到首页或检测到登录元素，都需要登录
        if is_redirected_to_home or needs_login:
            print("=" * 50)
            print("检测到需要登录！")
            print("请在弹出的浏览器窗口中扫码登录")
            print("等待 60 秒供您操作...")
            print("=" * 50)
            await asyncio.sleep(60)

            # 登录后再次检查URL
            current_url_after = crawler.page.url
            print(f"登录后URL: {current_url_after}")

            # 如果URL没有变化，可能是用户没有操作或登录失败
            if current_url_after == current_url and is_redirected_to_home:
                # 尝试重新访问笔记页面
                print("重新访问笔记页面...")
                await crawler.page.goto(request.url, wait_until="domcontentloaded")
                await asyncio.sleep(3)

            # 登录后再次截图
            await crawler.page.screenshot(path="/tmp/xhs_after_login.png", full_page=True)
            print("登录后截图已保存: /tmp/xhs_after_login.png")

        # 抓取笔记
        print("开始抓取笔记数据...")
        result = await crawler.fetch_note_detail(request.url)

        if result and result.title:
            print(f"抓取成功: {result.title[:50]}...")
            return ApiResponse(
                success=True,
                data={
                    "note_id": result.note_id,
                    "title": result.title,
                    "content": result.content,
                    "author": result.author,
                    "images": result.images,
                    "stats": result.stats,
                    "tags": result.tags,
                    "publish_time": result.publish_time
                }
            )
        else:
            # 检查是否需要登录
            current_url = crawler.page.url
            if "/explore/" not in current_url:
                # 尝试获取页面HTML用于调试
                try:
                    html_content = await crawler.page.content()
                    with open("/tmp/xhs_page_debug.html", "w", encoding="utf-8") as f:
                        f.write(html_content)
                    print("页面HTML已保存到 /tmp/xhs_page_debug.html 用于调试")
                except:
                    pass

                return ApiResponse(
                    success=False,
                    message="需要登录才能查看此笔记。请使用以下方法之一：\n1. 在浏览器中登录小红书后复制 Cookie\n2. 使用扫码登录功能",
                    data={
                        "requires_login": True,
                        "current_url": current_url,
                        "debug_screenshot": "/tmp/xhs_after_login.png"
                    }
                )
            return ApiResponse(success=False, message="抓取失败，页面结构可能已更改")

    except Exception as e:
        print(f"抓取笔记失败: {e}")
        import traceback
        traceback.print_exc()
        return ApiResponse(success=False, message=str(e))


@app.get("/api/hot_searches", response_model=ApiResponse)
async def get_hot_searches():
    """获取热搜榜"""
    global crawler

    try:
        if not crawler:
            crawler = XHSCrawler()

        await crawler.init_browser(headless=False)

        # 检查是否需要登录
        await crawler.page.goto("https://www.xiaohongshu.com", wait_until="domcontentloaded")
        await asyncio.sleep(2)

        # 检查是否有登录弹窗
        login_modal = await crawler.page.query_selector('div.login-modal, div[class*="login"]')
        if login_modal:
            print("检测到登录弹窗，等待用户扫码登录...")
            await asyncio.sleep(30)

        result = await crawler.fetch_hot_searches()

        return ApiResponse(
            success=True,
            data={
                "hot_searches": [
                    {
                        "rank": item.rank,
                        "keyword": item.keyword,
                        "heat_score": item.heat_score,
                        "category": item.category
                    }
                    for item in result
                ]
            }
        )

    except Exception as e:
        print(f"抓取热搜失败: {e}")
        return ApiResponse(success=False, message=str(e))


@app.post("/api/fetch_comments", response_model=ApiResponse)
async def fetch_comments(request: FetchCommentsRequest):
    """抓取评论"""
    global crawler

    try:
        if not crawler or crawler.cookie != request.cookie:
            if crawler:
                await crawler.close()
            crawler = XHSCrawler(cookie=request.cookie)

        await crawler.init_browser(headless=False)

        # 检查是否需要登录
        await crawler.page.goto("https://www.xiaohongshu.com", wait_until="domcontentloaded")
        await asyncio.sleep(2)

        # 检查是否有登录弹窗
        login_modal = await crawler.page.query_selector('div.login-modal, div[class*="login"]')
        if login_modal:
            print("检测到登录弹窗，等待用户扫码登录...")
            await asyncio.sleep(30)

        # 这里需要实现抓取评论的方法
        # 暂时返回空数据
        return ApiResponse(
            success=True,
            data={"comments": [], "total": 0}
        )

    except Exception as e:
        print(f"抓取评论失败: {e}")
        return ApiResponse(success=False, message=str(e))


@app.on_event("shutdown")
async def shutdown_event():
    """关闭时清理资源"""
    global crawler
    if crawler:
        await crawler.close()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
