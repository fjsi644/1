'use client';

import { memo, useEffect, useState, useCallback } from 'react';

/**
 * 随机动漫背景组件 - 会话级缓存
 * 使用 loliapi.com 提供的随机动漫图片API
 * 背景在同一会话中保持一致，页面切换不会重新随机
 * 优化：背景100%清晰可见，加载完成后平滑淡入
 */
const RandomBackground = memo(() => {
  const [bgUrl, setBgUrl] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const STORAGE_KEY = 'anime_bg_url';
  const STORAGE_TIMESTAMP_KEY = 'anime_bg_timestamp';
  const CACHE_DURATION = 1000 * 60 * 30; // 30分钟缓存

  const fetchBackground = useCallback(async () => {
    try {
      setIsLoaded(false);
      setHasError(false);

      // 检查 sessionStorage 缓存
      const cachedUrl = sessionStorage.getItem(STORAGE_KEY);
      const cachedTimestamp = sessionStorage.getItem(STORAGE_TIMESTAMP_KEY);

      if (cachedUrl && cachedTimestamp) {
        const age = Date.now() - parseInt(cachedTimestamp, 10);
        if (age < CACHE_DURATION) {
          // 预加载缓存的图片
          const img = new Image();
          img.onload = () => {
            setBgUrl(cachedUrl);
            // 使用 requestAnimationFrame 确保浏览器准备好渲染
            requestAnimationFrame(() => {
              setIsLoaded(true);
            });
          };
          img.onerror = () => {
            // 缓存的图片失效，重新获取
            sessionStorage.removeItem(STORAGE_KEY);
            sessionStorage.removeItem(STORAGE_TIMESTAMP_KEY);
            fetchBackground();
          };
          img.src = cachedUrl;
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
        // 使用 requestAnimationFrame 确保浏览器准备好渲染
        requestAnimationFrame(() => {
          setIsLoaded(true);
        });
      };

      img.onerror = () => {
        setHasError(true);
      };

      img.src = apiUrl;

    } catch (error) {
      console.error('Failed to load background:', error);
      setHasError(true);
    }
  }, []);

  useEffect(() => {
    fetchBackground();
  }, [fetchBackground]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      {/* 加载中或出错时显示渐变背景 */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50/30 to-pink-50/30 transition-opacity duration-500"
        style={{
          opacity: (!isLoaded || hasError) ? 1 : 0
        }}
      />

      {/* 动漫背景图片 - 100%清晰可见，无遮罩 */}
      {bgUrl && !hasError && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat will-change-opacity"
          style={{
            backgroundImage: `url(${bgUrl})`,
            opacity: isLoaded ? 1 : 0,
            transition: 'opacity 800ms cubic-bezier(0.4, 0, 0.2, 1)',
            transform: 'translateZ(0)'
          }}
        />
      )}
    </div>
  );
});

RandomBackground.displayName = 'RandomBackground';

export default RandomBackground;
