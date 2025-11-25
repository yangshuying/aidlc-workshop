import React from 'react';
import { Card, Statistic, Progress } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

interface AnalyticsCardProps {
  title: string;
  value: number;
  suffix?: string;
  prefix?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  progress?: number;
}

const AnalyticsCard: React.FC<AnalyticsCardProps> = ({
  title,
  value,
  suffix,
  prefix,
  trend,
  progress
}) => {
  return (
    <Card className="h-full">
      <Statistic
        title={title}
        value={value}
        suffix={suffix}
        prefix={prefix}
        valueStyle={{ 
          color: trend?.isPositive ? '#3f8600' : trend?.isPositive === false ? '#cf1322' : undefined 
        }}
      />
      
      {trend && (
        <div className="mt-2 flex items-center text-sm">
          {trend.isPositive ? (
            <ArrowUpOutlined className="text-green-500 mr-1" />
          ) : (
            <ArrowDownOutlined className="text-red-500 mr-1" />
          )}
          <span className={trend.isPositive ? 'text-green-500' : 'text-red-500'}>
            {Math.abs(trend.value)}%
          </span>
          <span className="text-gray-500 ml-1">vs 上月</span>
        </div>
      )}
      
      {progress !== undefined && (
        <div className="mt-3">
          <Progress 
            percent={progress} 
            size="small" 
            showInfo={false}
            strokeColor="#1890ff"
          />
        </div>
      )}
    </Card>
  );
};

export default AnalyticsCard;
