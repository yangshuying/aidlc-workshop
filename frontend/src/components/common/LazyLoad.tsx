import React, { Suspense } from 'react';
import { Spin } from 'antd';

interface LazyLoadProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const LazyLoad: React.FC<LazyLoadProps> = ({ 
  children, 
  fallback = (
    <div className="flex justify-center items-center h-64">
      <Spin size="large" />
    </div>
  )
}) => {
  return (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  );
};

export default LazyLoad;
