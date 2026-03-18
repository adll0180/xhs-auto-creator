import { Heart, Star, MessageCircle, Share2, Bookmark } from "lucide-react";
import { formatNumber } from "../../utils/format";

interface XHSPreviewProps {
  title: string;
  content: string;
  author?: {
    name: string;
    avatar?: string;
  };
  images?: string[];
  likes?: number;
  collects?: number;
  comments?: number;
  tags?: string[];
  publishTime?: string;
}

export function XHSPreview({
  title,
  content,
  author = { name: "你的昵称" },
  images = [],
  likes = 0,
  collects = 0,
  comments = 0,
  tags = [],
  publishTime = "刚刚",
}: XHSPreviewProps) {
  // 将内容按行分割
  const contentLines = content.split("\n").filter((line) => line.trim());

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden max-w-md mx-auto">
      {/* 手机状态栏模拟 */}
      <div className="bg-black text-white px-4 py-2 flex items-center justify-between text-xs">
        <span>9:41</span>
        <div className="flex items-center gap-1">
          <span>5G</span>
          <span className="bg-white text-black px-1 rounded text-[10px]">100</span>
        </div>
      </div>

      {/* 作者信息 */}
      <div className="px-4 py-3 flex items-center gap-3 border-b border-gray-100">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#ff2442] to-[#ff6b7a] flex items-center justify-center text-white font-bold">
          {author.name.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="font-semibold text-sm">{author.name}</div>
          <div className="text-xs text-gray-400">{publishTime}</div>
        </div>
        <button className="px-4 py-1.5 bg-[#ff2442] text-white text-sm rounded-full">
          关注
        </button>
      </div>

      {/* 图片区域 */}
      {images.length > 0 && (
        <div className="relative">
          <div className="aspect-square bg-gray-100 flex items-center justify-center">
            {images[0] ? (
              <img
                src={images[0]}
                alt="cover"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-gray-300 text-center">
                <div className="text-4xl mb-2">🖼️</div>
                <div className="text-sm">图片预览</div>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
              1/{images.length}
            </div>
          )}
        </div>
      )}

      {/* 标题 */}
      <div className="px-4 py-3">
        <h3 className="font-bold text-lg leading-snug">{title}</h3>
      </div>

      {/* 内容 */}
      <div className="px-4 pb-3">
        <div className="text-sm text-gray-800 leading-relaxed space-y-2">
          {contentLines.length > 0 ? (
            contentLines.map((line, index) => (
              <p key={index}>
                {line.includes("#") ? (
                  <>
                    {line.split("#").map((part, i) =>
                      i === 0 ? (
                        part
                      ) : (
                        <span key={i} className="text-[#ff2442]">
                          #{part}
                        </span>
                      )
                    )}
                  </>
                ) : (
                  line
                )}
              </p>
            ))
          ) : (
            <p className="text-gray-400 italic">暂无内容...</p>
          )}
        </div>

        {/* 标签 */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {tags.map((tag) => (
              <span key={tag} className="text-[#ff2442] text-sm">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 互动按钮 */}
      <div className="px-4 py-3 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button className="flex items-center gap-1 text-gray-600">
              <Heart className="w-5 h-5" />
              <span className="text-sm">{formatNumber(likes)}</span>
            </button>
            <button className="flex items-center gap-1 text-gray-600">
              <Star className="w-5 h-5" />
              <span className="text-sm">{formatNumber(collects)}</span>
            </button>
            <button className="flex items-center gap-1 text-gray-600">
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm">{formatNumber(comments)}</span>
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button className="text-gray-600">
              <Share2 className="w-5 h-5" />
            </button>
            <button className="text-gray-600">
              <Bookmark className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* 底部输入框模拟 */}
      <div className="px-4 py-2 bg-gray-50 flex items-center gap-2">
        <div className="flex-1 bg-white rounded-full px-4 py-2 text-sm text-gray-400">
          说点什么...
        </div>
        <button className="text-[#ff2442] text-sm font-medium">发送</button>
      </div>
    </div>
  );
}

interface XHSPreviewCardProps {
  title: string;
  cover?: string;
  author: string;
  likes: number;
}

export function XHSPreviewCard({ title, cover, author, likes }: XHSPreviewCardProps) {
  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer">
      {/* 封面图 */}
      <div className="aspect-[3/4] bg-gray-100 relative">
        {cover ? (
          <img src={cover} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <div className="text-center">
              <div className="text-3xl mb-1">🖼️</div>
              <div className="text-xs">无封面</div>
            </div>
          </div>
        )}
      </div>

      {/* 内容 */}
      <div className="p-3">
        <h4 className="font-medium text-sm line-clamp-2 mb-2">{title}</h4>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-xs">
              {author.charAt(0)}
            </div>
            <span className="text-xs text-gray-500 truncate max-w-[80px]">
              {author}
            </span>
          </div>
          <div className="flex items-center gap-1 text-gray-400">
            <Heart className="w-3 h-3" />
            <span className="text-xs">{formatNumber(likes)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
