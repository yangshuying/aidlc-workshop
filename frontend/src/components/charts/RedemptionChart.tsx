import React, { useEffect, useState } from 'react';
import { Card, Select, Spin } from 'antd';
import { reportService } from '../../services/reportService';
import type { RedemptionData } from '../../types';

const { Option } = Select;

const RedemptionChart: React.FC = () => {
  const [data, setData] = useState<RedemptionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const chartData = await reportService.getRedemptionData(period);
        setData(chartData);
      } catch (error) {
        console.error('Failed to fetch redemption data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [period]);

  return (
    <Card 
      title="兑换趋势"
      extra={
        <Select value={period} onChange={setPeriod} style={{ width: 120 }}>
          <Option value="week">本周</Option>
          <Option value="month">本月</Option>
          <Option value="year">本年</Option>
        </Select>
      }
    >
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spin size="large" />
        </div>
      ) : (
        <div className="h-64">
          <div className="grid grid-cols-7 gap-2 h-full">
            {data.map((item, index) => (
              <div key={index} className="flex flex-col items-center">
                <div 
                  className="bg-blue-500 w-8 rounded-t"
                  style={{ 
                    height: `${(item.count / Math.max(...data.map(d => d.count))) * 200}px`,
                    minHeight: '4px'
                  }}
                />
                <span className="text-xs mt-2">{item.label}</span>
                <span className="text-xs text-gray-500">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};

export default RedemptionChart;
