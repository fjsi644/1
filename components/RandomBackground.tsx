'use client';

import { memo, useEffect, useState, useCallback } from 'react';

/**
 * 随机动漫背景组件 - 会话级缓存
 * 使用 loliapi.com 提供的随机动漫图片API
 * 背景在同一会话中保持一致，页面切换不会重新随机
 */
const RandomBackground = memo(() => {
  const [bgUrl, setBgUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const STORAGE_KEY = 'anime_bg_url';
  const STORAGE_TIMESTAMP_KEY = 'anime_bg_timestamp';
  const CACHE_DURATION = 1000 * 60 * 30; // 30分钟缓存

  const fetchBackground = useCallback(async () => {
    try {
      setIsLoading(true);
      setHasError(false);

      // 检查 sessionStorage 缓存
      const cachedUrl = sessionStorage.getItem(STORAGE_KEY);
      const cachedTimestamp = sessionStorage.getItem(STORAGE_TIMESTAMP_KEY);

      if (cachedUrl && cachedTimestamp) {
        const age = Date.now() - parseInt(cachedTimestamp, 10);
        if (age < CACHE_DURATION) {
          setBgUrl(cachedUrl);
          setIsLoading(false);
          return;
        }
      }

      // 获取新图片
      const timestamp = Date.now();
      const apiUrl = `https://loliapi.com/acg/?t=${timestamp}`;

      // 使用 Image 对象预加载，确保图片完全加载后再显示
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => {
        setBgUrl(apiUrl);
        sessionStorage.setItem(STORAGE_KEY, apiUrl);
        sessionStorage.setItem(STORAGE_TIMESTAMP_KEY, timestamp.toString());
        setIsLoading(false);
      };

      img.onerror = () => {
        setHasError(true);
        setIsLoading(false);
      };

      img.src = apiUrl;

    } catch (error) {
      console.error('Failed to load background:', error);
      setHasError(true);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBackground();
  }, [fetchBackground]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      {/* 加载中或出错时显示渐变背景 */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50 transition-opacity duration-500"
        style={{
          opacity: (isLoading || hasError || !bgUrl) ? 1 : 0
        }}
      />

      {/* 动漫背景图片 */}
      {bgUrl && !hasError && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700"
          style={{
            backgroundImage: `url(${bgUrl})`,
            opacity: isLoading ? 0 : 1
          }}
        >
          {/* 半透明遮罩层，确保文字可读性 */}
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px]" />
        </div>
      )}
    </div>
  );
});

RandomBackground.displayName = 'RandomBackground';

export default RandomBackground;
