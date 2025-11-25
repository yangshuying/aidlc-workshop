import React, { useState, useEffect } from 'react';
import { Card, Table, DatePicker, Button, Select, Space } from 'antd';
import { DownloadOutlined, FileExcelOutlined } from '@ant-design/icons';
import { reportService } from '../../services/reportService';
import RedemptionChart from '../../components/charts/RedemptionChart';
import type { ReportData } from '../../types';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;

const Reports: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData[]>([]);
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState<'redemptions' | 'users' | 'products'>('redemptions');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

  const columns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '用户',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '产品',
      dataIndex: 'productName',
      key: 'productName',
    },
    {
      title: '积分',
      dataIndex: 'points',
      key: 'points',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
    },
  ];

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const data = await reportService.getReportData({
        type: reportType,
        startDate: dateRange?.[0]?.format('YYYY-MM-DD'),
        endDate: dateRange?.[1]?.format('YYYY-MM-DD'),
      });
      setReportData(data);
    } catch (error) {
      console.error('Failed to fetch report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      await reportService.exportReport({
        type: reportType,
        startDate: dateRange?.[0]?.format('YYYY-MM-DD'),
        endDate: dateRange?.[1]?.format('YYYY-MM-DD'),
      });
    } catch (error) {
      console.error('Failed to export report:', error);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [reportType, dateRange]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">报告分析</h1>
      
      <div className="mb-6">
        <RedemptionChart />
      </div>

      <Card 
        title="详细报告"
        extra={
          <Space>
            <Select value={reportType} onChange={setReportType} style={{ width: 120 }}>
              <Option value="redemptions">兑换记录</Option>
              <Option value="users">用户报告</Option>
              <Option value="products">产品报告</Option>
            </Select>
            <RangePicker 
              value={dateRange}
              onChange={setDateRange}
              placeholder={['开始日期', '结束日期']}
            />
            <Button 
              type="primary" 
              icon={<FileExcelOutlined />}
              onClick={handleExport}
            >
              导出
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={reportData}
          loading={loading}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
          }}
        />
      </Card>
    </div>
  );
};

export default Reports;
