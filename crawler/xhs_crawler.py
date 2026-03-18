"""
小红书爬虫模块
使用 Playwright 模拟浏览器操作，应对小红书反爬机制
"""

import asyncio
import json
import re
from typing import List, Dict, Optional
from dataclasses import dataclass
from playwright.async_api import async_playwright, Page, Browser


@dataclass
class NoteDetail:
    """笔记详情"""
    note_id: str
    title: str
    content: str
    author: Dict[str, str]
    images: List[str]
    stats: Dict[str, int]
    tags: List[str]
    publish_time: str


@dataclass
class Comment:
    """评论"""
    comment_id: str
    content: str
    author: str
    likes: int
    is_negative: bool = False
    sub_comments: List['Comment'] = None
    create_time: str = ""


@dataclass
class HotSearchItem:
    """热搜项"""
    rank: int
    keyword: str
    heat_score: int
    category: str


class XHSCrawler:
    """小红书爬虫封装"""

    def __init__(self, cookie: Optional[str] = None, proxies: Optional[List[str]] = None):
        self.cookie = cookie
        self.proxies = proxies or []
        self.browser: Optional[Browser] = None
        self.page: Optional[Page] = None
        self.current_proxy_index = 0

    async def init_browser(self, headless: bool = True):
        """初始化浏览器"""
        playwright = await async_playwright().start()

        browser_args = {
            "headless": headless,
        }

        # 如果有代理，使用代理
        if self.proxies:
            proxy = self.proxies[self.current_proxy_index]
            browser_args["proxy"] = {"server": proxy}

        self.browser = await playwright.chromium.launch(**browser_args)

        context = await self.browser.new_context(
            viewport={"width": 1920, "height": 1080},
            user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )

        # 设置Cookie
        if self.cookie:
            await context.add_cookies(self._parse_cookie(self.cookie))

        self.page = await context.new_page()

    def _parse_cookie(self, cookie_str: str) -> List[Dict]:
        """解析Cookie字符串"""
        cookies = []
        for item in cookie_str.split(';'):
            item = item.strip()
            if '=' in item:
                name, value = item.split('=', 1)
                cookies.append({
                    "name": name,
                    "value": value,
                    "domain": ".xiaohongshu.com",
                    "path": "/"
                })
        return cookies

    async def close(self):
        """关闭浏览器"""
        if self.browser:
            await self.browser.close()

    async def fetch_note_detail(self, url: str) -> Optional[NoteDetail]:
        """
        抓取笔记详情
        支持链接格式：
        - https://www.xiaohongshu.com/explore/xxx
        - https://xhslink.com/xxx
        """
        if not self.page:
            await self.init_browser()

        try:
            print(f"正在访问: {url}")
            await self.page.goto(url, wait_until="domcontentloaded")
            await asyncio.sleep(3)  # 等待页面完全加载

            # 检查是否被重定向到首页（未登录）
            current_url = self.page.url
            if "/explore/" not in current_url and "/discovery/item/" not in current_url:
                print(f"页面被重定向到: {current_url}，可能需要登录")
                return None

            # 提取笔记ID
            note_id = self._extract_note_id(url)
            print(f"笔记ID: {note_id}")

            # 等待笔记内容加载
            try:
                await self.page.wait_for_selector('[data-v-]', timeout=5000)
            except:
                pass  # 等待超时继续尝试

            # 提取标题 - 多种选择器尝试
            title = await self._extract_text([
                'h1.title',
                '.title',
                '.note-title',
                '[class*="title"]',
                '//div[contains(@class, "title")]',
            ])
            print(f"标题: {title[:50] if title else '未找到'}...")

            # 提取正文内容
            content = await self._extract_text([
                '.desc',
                '.content',
                '.note-content',
                '.note-desc',
                '[class*="desc"]',
                '[class*="content"]',
            ])

            # 提取作者信息
            author_name = await self._extract_text([
                '.author-info .username',
                '.user-name',
                '.author-name',
                '.nickname',
                '[class*="author"]',
                '[class*="nickname"]',
            ])

            # 提取互动数据
            stats = await self._extract_stats()
            print(f"互动数据: {stats}")

            # 提取图片
            images = await self._extract_images()
            print(f"提取到 {len(images)} 张图片")

            # 提取标签
            tags = await self._extract_tags()

            return NoteDetail(
                note_id=note_id,
                title=title.strip(),
                content=content.strip(),
                author={
                    "user_id": "",
                    "nickname": author_name.strip(),
                    "avatar": ""
                },
                images=images,
                stats=stats,
                tags=tags,
                publish_time=""
            )

        except Exception as e:
            print(f"抓取笔记详情失败: {e}")
            import traceback
            traceback.print_exc()
            return None

    async def _extract_text(self, selectors: list) -> str:
        """尝试多个选择器提取文本"""
        for selector in selectors:
            try:
                if selector.startswith('//'):
                    # XPath selector
                    elem = await self.page.query_selector(f'xpath={selector}')
                else:
                    elem = await self.page.query_selector(selector)
                if elem:
                    text = await elem.inner_text()
                    if text and text.strip():
                        return text.strip()
            except Exception as e:
                continue
        return ""

    async def _extract_stats(self) -> Dict[str, int]:
        """提取互动数据"""
        stats = {"likes": 0, "collects": 0, "comments": 0, "shares": 0}

        try:
            # 尝试多种可能的选择器
            # 点赞数
            like_selectors = [
                '.like-count',
                '.count:has-text("赞")',
                '.interactions span:has-text("赞")',
                '[class*="like"]',
                'span:has-text("赞")',
                '.interaction-count:has-text("赞")',
            ]
            for selector in like_selectors:
                try:
                    elem = await self.page.query_selector(selector)
                    if elem:
                        text = await elem.inner_text()
                        if "赞" in text:
                            stats["likes"] = self._parse_count(text)
                            break
                except:
                    continue

            # 收藏数
            collect_selectors = [
                '.collect-count',
                '.count:has-text("收藏")',
                '.interactions span:has-text("收藏")',
                '[class*="collect"]',
                'span:has-text("收藏")',
            ]
            for selector in collect_selectors:
                try:
                    elem = await self.page.query_selector(selector)
                    if elem:
                        text = await elem.inner_text()
                        if "收藏" in text:
                            stats["collects"] = self._parse_count(text)
                            break
                except:
                    continue

            # 评论数
            comment_selectors = [
                '.comment-count',
                '.count:has-text("评论")',
                '.interactions span:has-text("评论")',
                '[class*="comment"]',
                'span:has-text("评论")',
            ]
            for selector in comment_selectors:
                try:
                    elem = await self.page.query_selector(selector)
                    if elem:
                        text = await elem.inner_text()
                        if "评论" in text:
                            stats["comments"] = self._parse_count(text)
                            break
                except:
                    continue

        except Exception as e:
            print(f"提取互动数据失败: {e}")

        return stats

    async def _extract_images(self) -> List[str]:
        """提取图片URL"""
        images = []
        try:
            # 尝试多种图片选择器
            img_selectors = [
                '.note-slider img',
                '.swiper-slide img',
                '.note-content img',
                '.image-wrapper img',
                '[class*="slider"] img',
                '[class*="swiper"] img',
                'img[src*="xiaohongshu.com"]',
                'img[data-src]',
            ]

            for selector in img_selectors:
                img_elems = await self.page.query_selector_all(selector)
                for img in img_elems:
                    # 尝试获取 src 或 data-src
                    src = await img.get_attribute('src')
                    if not src:
                        src = await img.get_attribute('data-src')

                    if src and 'xiaohongshu.com' in src:
                        # 去掉水印参数，获取原图
                        src = src.split('?')[0]
                        # 去重
                        if src not in images:
                            images.append(src)
        except Exception as e:
            print(f"提取图片失败: {e}")
        return images

    async def _extract_tags(self) -> List[str]:
        """提取标签"""
        tags = []
        try:
            # 尝试多种标签选择器
            tag_selectors = [
                '.tag',
                'a[href*="/search_result"]',
                '[class*="tag"]',
                '.topic-tag',
                'span:has-text("#")',
            ]

            for selector in tag_selectors:
                tag_elems = await self.page.query_selector_all(selector)
                for tag in tag_elems:
                    tag_text = await tag.inner_text()
                    if tag_text:
                        tag_text = tag_text.strip().strip('#').strip()
                        if tag_text and tag_text not in tags:
                            tags.append(tag_text)
        except Exception as e:
            print(f"提取标签失败: {e}")
        return tags

    def _extract_note_id(self, url: str) -> str:
        """从URL中提取笔记ID"""
        patterns = [
            r'/explore/(\w+)',
            r'/discovery/item/(\w+)',
        ]
        for pattern in patterns:
            match = re.search(pattern, url)
            if match:
                return match.group(1)
        return ""

    def _parse_count(self, text: str) -> int:
        """解析数量字符串"""
        text = text.strip()
        if not text or text == "赞" or text == "收藏" or text == "评论":
            return 0

        # 去除中文
        num_str = ''.join(c for c in text if c.isdigit() or c == '.' or c == '万')

        if '万' in num_str:
            num_str = num_str.replace('万', '')
            return int(float(num_str) * 10000)

        try:
            return int(float(num_str))
        except:
            return 0

    async def fetch_hot_searches(self) -> List[HotSearchItem]:
        """抓取热搜榜"""
        if not self.page:
            await self.init_browser()

        try:
            print("正在访问搜索页面获取热搜...")
            await self.page.goto("https://www.xiaohongshu.com/search_result", wait_until="networkidle")
            await asyncio.sleep(3)

            hot_items = []

            # 保存截图用于调试
            await self.page.screenshot(path="/tmp/xhs_hot_search.png", full_page=True)
            print("热搜页面截图已保存: /tmp/xhs_hot_search.png")

            # 尝试多种热搜选择器
            selectors_to_try = [
                # 新版热搜选择器
                '[data-v-] .title',
                '.search-hot-word .word',
                '.hot-word-item',
                '.trending-item',
                # 通用关键词选择
                '.search-keyword',
                'a[href*="/search_result"] span',
                # 更通用的方式
                '.hot-search-list .item',
                '.keyword-item',
            ]

            for selector in selectors_to_try:
                try:
                    print(f"尝试选择器: {selector}")
                    elems = await self.page.query_selector_all(selector)
                    print(f"找到 {len(elems)} 个元素")

                    if len(elems) >= 5:  # 找到足够的热搜词
                        for idx, elem in enumerate(elems[:50], 1):
                            try:
                                text = await elem.inner_text()
                                text = text.strip()
                                # 过滤掉空字符串和纯数字
                                if text and len(text) > 1 and not text.isdigit():
                                    hot_items.append(HotSearchItem(
                                        rank=idx,
                                        keyword=text,
                                        heat_score=0,
                                        category=""
                                    ))
                            except:
                                continue

                        if len(hot_items) >= 10:
                            break
                except Exception as e:
                    print(f"选择器 {selector} 失败: {e}")
                    continue

            # 如果从页面提取失败，尝试从页面源码提取
            if len(hot_items) < 5:
                print("尝试从页面源码提取热搜...")
                try:
                    page_content = await self.page.content()
                    # 尝试匹配热搜关键词模式
                    import re
                    # 寻找常见的热搜词模式
                    patterns = [
                        r'"keyword["\']?\s*:\s*["\']([^"\']+)["\']',
                        r'"word["\']?\s*:\s*["\']([^"\']+)["\']',
                        r'"title["\']?\s*:\s*["\']([^"\']{2,20})["\']',
                    ]
                    for pattern in patterns:
                        matches = re.findall(pattern, page_content)
                        for idx, match in enumerate(matches[:50], 1):
                            if match and len(match) > 1 and match not in [h.keyword for h in hot_items]:
                                hot_items.append(HotSearchItem(
                                    rank=len(hot_items) + 1,
                                    keyword=match,
                                    heat_score=0,
                                    category=""
                                ))
                        if len(hot_items) >= 10:
                            break
                except Exception as e:
                    print(f"从源码提取失败: {e}")

            print(f"共抓取到 {len(hot_items)} 个热搜词")
            return hot_items[:50]

        except Exception as e:
            print(f"抓取热搜失败: {e}")
            import traceback
            traceback.print_exc()
            return []

    async def fetch_comments(self, note_id: str, max_count: int = 100) -> List[Comment]:
        """抓取评论"""
        if not self.page:
            await self.init_browser()

        url = f"https://www.xiaohongshu.com/explore/{note_id}"
        comments = []

        try:
            print(f"正在访问笔记页面获取评论: {url}")
            await self.page.goto(url, wait_until="networkidle")
            await asyncio.sleep(3)

            # 保存截图用于调试
            await self.page.screenshot(path="/tmp/xhs_comments.png", full_page=True)
            print("评论页面截图已保存: /tmp/xhs_comments.png")

            # 点击评论区域展开评论
            comment_btn_selectors = [
                'text=评论',
                '.comment-count',
                '[class*="comment"]',
                '.interaction:has-text("评论")',
            ]

            for selector in comment_btn_selectors:
                try:
                    btn = await self.page.query_selector(selector)
                    if btn:
                        await btn.click()
                        print(f"点击评论按钮: {selector}")
                        await asyncio.sleep(2)
                        break
                except:
                    continue

            # 滚动加载更多评论
            print("滚动加载评论...")
            prev_count = 0
            for i in range(10):  # 最多滚动10次
                await self.page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                await asyncio.sleep(1.5)

                # 检查是否有新评论加载
                comment_elems = await self.page.query_selector_all('.comment-item, .comment, [class*="comment"]')
                current_count = len(comment_elems)
                print(f"第{i+1}次滚动，当前评论数: {current_count}")

                if current_count >= max_count or current_count == prev_count:
                    break
                prev_count = current_count

            # 提取评论 - 尝试多种选择器
            comment_selectors = [
                '.comment-item',
                '.comment',
                '.note-comment',
                '[class*="comment-item"]',
                '[class*="CommentItem"]',
                '.comment-wrapper',
            ]

            comment_elems = []
            for selector in comment_selectors:
                elems = await self.page.query_selector_all(selector)
                if len(elems) > len(comment_elems):
                    comment_elems = elems

            print(f"找到 {len(comment_elems)} 条评论")

            for idx, elem in enumerate(comment_elems[:max_count]):
                try:
                    # 提取评论内容
                    content = ""
                    content_selectors = ['.content', '.comment-content', '.text', 'p', '[class*="content"]', '[class*="text"]']
                    for sel in content_selectors:
                        content_elem = await elem.query_selector(sel)
                        if content_elem:
                            content = await content_elem.inner_text()
                            if content.strip():
                                break

                    # 提取作者
                    author = ""
                    author_selectors = ['.username', '.author', '.name', '[class*="name"]', '[class*="user"]']
                    for sel in author_selectors:
                        author_elem = await elem.query_selector(sel)
                        if author_elem:
                            author = await author_elem.inner_text()
                            if author.strip():
                                break

                    # 提取点赞数
                    likes = 0
                    likes_selectors = ['.like-count', '.count', '.likes', '[class*="like"]', '[class*="count"]']
                    for sel in likes_selectors:
                        likes_elem = await elem.query_selector(sel)
                        if likes_elem:
                            likes_text = await likes_elem.inner_text()
                            likes = self._parse_count(likes_text)
                            if likes > 0:
                                break

                    if content.strip():
                        comments.append(Comment(
                            comment_id=str(idx),
                            content=content.strip(),
                            author=author.strip() or "匿名用户",
                            likes=likes,
                            is_negative=False,
                            create_time=""
                        ))
                except Exception as e:
                    print(f"提取单条评论失败: {e}")
                    continue

            print(f"成功提取 {len(comments)} 条评论")
            return comments

        except Exception as e:
            print(f"抓取评论失败: {e}")
            import traceback
            traceback.print_exc()
            return []

    async def publish_note(self, title: str, content: str, images: List[str]) -> Optional[str]:
        """
        发布笔记
        返回发布后的笔记ID
        """
        if not self.page:
            await self.init_browser(headless=False)  # 发布时需要可视化界面

        try:
            # 进入创作者中心
            await self.page.goto("https://creator.xiaohongshu.com/publish/publish", wait_until="networkidle")
            await asyncio.sleep(3)

            # TODO: 实现发布逻辑
            # 1. 上传图片
            # 2. 填写标题
            # 3. 填写正文
            # 4. 添加标签
            # 5. 点击发布

            print("发布功能需要进一步完善...")
            return None

        except Exception as e:
            print(f"发布笔记失败: {e}")
            return None


# API 服务器（供Rust后端调用）
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(title="小红书爬虫服务")


class NoteUrlRequest(BaseModel):
    url: str
    cookie: Optional[str] = None
    proxies: Optional[List[str]] = None


class PublishRequest(BaseModel):
    title: str
    content: str
    images: List[str]
    cookie: str


@app.post("/api/fetch_note")
async def fetch_note(request: NoteUrlRequest):
    """抓取笔记详情"""
    crawler = XHSCrawler(cookie=request.cookie, proxies=request.proxies)
    try:
        result = await crawler.fetch_note_detail(request.url)
        await crawler.close()

        if result:
            return {
                "success": True,
                "data": {
                    "note_id": result.note_id,
                    "title": result.title,
                    "content": result.content,
                    "author": result.author,
                    "images": result.images,
                    "stats": result.stats,
                    "tags": result.tags,
                    "publish_time": result.publish_time
                }
            }
        else:
            raise HTTPException(status_code=400, detail="抓取失败")
    except Exception as e:
        await crawler.close()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/hot_searches")
async def get_hot_searches():
    """获取热搜榜"""
    crawler = XHSCrawler()
    try:
        result = await crawler.fetch_hot_searches()
        await crawler.close()

        return {
            "success": True,
            "data": [
                {
                    "rank": item.rank,
                    "keyword": item.keyword,
                    "heat_score": item.heat_score,
                    "category": item.category
                }
                for item in result
            ]
        }
    except Exception as e:
        await crawler.close()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/fetch_comments")
async def fetch_comments(note_id: str, max_count: int = 100):
    """抓取评论"""
    crawler = XHSCrawler()
    try:
        result = await crawler.fetch_comments(note_id, max_count)
        await crawler.close()

        return {
            "success": True,
            "data": [
                {
                    "comment_id": c.comment_id,
                    "content": c.content,
                    "author": c.author,
                    "likes": c.likes,
                    "is_negative": c.is_negative
                }
                for c in result
            ]
        }
    except Exception as e:
        await crawler.close()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/publish")
async def publish_note(request: PublishRequest):
    """发布笔记"""
    crawler = XHSCrawler(cookie=request.cookie)
    try:
        note_id = await crawler.publish_note(request.title, request.content, request.images)
        await crawler.close()

        if note_id:
            return {"success": True, "data": {"note_id": note_id}}
        else:
            raise HTTPException(status_code=400, detail="发布失败")
    except Exception as e:
        await crawler.close()
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
