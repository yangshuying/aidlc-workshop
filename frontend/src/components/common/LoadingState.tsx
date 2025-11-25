import React from 'react';
import { Spin, Empty } from 'antd';

interface LoadingStateProps {
  loading: boolean;
  error?: string | null;
  empty?: boolean;
  children: React.ReactNode;
  emptyText?: string;
}

const LoadingState: React.FC<LoadingStateProps> = ({
  loading,
  error,
  empty,
  children,
  emptyText = '暂无数据'
}) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="text-red-500 mb-2">加载失败</div>
          <div className="text-gray-500 text-sm">{error}</div>
        </div>
      </div>
    );
  }

  if (empty) {
    return (
      <div className="flex justify-center items-center h-64">
        <Empty description={emptyText} />
      </div>
    );
  }

  return <>{children}</>;
};

export default LoadingState;
