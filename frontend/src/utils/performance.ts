import { useCallback, useRef } from 'react';

// 防抖函数
export const useDebounce = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const timeoutRef = useRef<number>();

  return useCallback(
    ((...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => callback(...args), delay);
    }) as T,
    [callback, delay]
  );
};

// 节流函数
export const useThrottle = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const lastRun = useRef(Date.now());

  return useCallback(
    ((...args: Parameters<T>) => {
      if (Date.now() - lastRun.current >= delay) {
        callback(...args);
        lastRun.current = Date.now();
      }
    }) as T,
    [callback, delay]
  );
};

// 图片懒加载
export const useImageLazyLoad = () => {
  const imageRef = useRef<HTMLImageElement>(null);

  const loadImage = useCallback((src: string) => {
    if (imageRef.current) {
      const img = new Image();
      img.onload = () => {
        if (imageRef.current) {
          imageRef.current.src = src;
          imageRef.current.classList.add('loaded');
        }
      };
      img.src = src;
    }
  }, []);

  return { imageRef, loadImage };
};
