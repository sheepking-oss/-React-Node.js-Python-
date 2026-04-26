import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Tag, Avatar, Select, Space, Spin, message, Tabs, Statistic, Divider } from 'antd';
import { TrophyOutlined, UserOutlined, FireOutlined, TeamOutlined, TrendingUpOutlined, TrendingDownOutlined, StarOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { rankingApi } from '../services/api';

const { Option } = Select;
const { TabPane } = Tabs;

const DataRanking = () => {
  const [loading, setLoading] = useState(false);
  const [region, setRegion] = useState('global');
  const [sortBy, setSortBy] = useState('rating');
  const [playerRanking, setPlayerRanking] = useState([]);
  const [heroRanking, setHeroRanking] = useState([]);
  const [teamRanking, setTeamRanking] = useState([]);

  const regions = [
    { value: 'global', label: '全球' },
    { value: 'cn', label: '中国大陆' },
    { value: 'kr', label: '韩国' },
    { value: 'na', label: '北美' },
    { value: 'eu', label: '欧洲' },
  ];

  const sortOptions = [
    { value: 'rating', label: '段位分' },
    { value: 'winRate', label: '胜率' },
    { value: 'kda', label: 'KDA' },
    { value: 'games', label: '场次' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 玩家排名数据
        const mockPlayerRanking = Array.from({ length: 20 }, (_, i) => ({
          rank: i + 1,
          name: `高手玩家${String.fromCharCode(65 + i)}`,
          region: ['CN', 'KR', 'NA', 'EU'][Math.floor(Math.random() * 4)],
          rankTier: i < 3 ? '王者' : i < 10 ? '大师' : '钻石',
          rating: 3500 - i * 50 + Math.floor(Math.random() * 30),
          winRate: (55 + Math.random() * 15).toFixed(1),
          kda: (2.5 + Math.random() * 2).toFixed(1),
          games: 300 + Math.floor(Math.random() * 500),
          streak: Math.random() > 0.5 ? `${Math.floor(Math.random() * 5) + 1}连胜` : `${Math.floor(Math.random() * 3) + 1}连败`,
          trend: Math.random() > 0.5 ? 'up' : 'down',
          trendValue: Math.floor(Math.random() * 10),
        }));
        setPlayerRanking(mockPlayerRanking);
        
        // 英雄排名数据
        const mockHeroRanking = Array.from({ length: 15 }, (_, i) => ({
          rank: i + 1,
          name: `英雄${String.fromCharCode(65 + i)}`,
          role: ['法师', '刺客', '射手', '坦克', '战士', '辅助'][Math.floor(Math.random() * 6)],
          winRate: (45 + Math.random() * 15).toFixed(1),
          pickRate: (10 + Math.random() * 30).toFixed(1),
          banRate: (5 + Math.random() * 25).toFixed(1),
          kda: (2.0 + Math.random() * 2).toFixed(1),
          trend: Math.random() > 0.5 ? 'up' : 'down',
          trendValue: (Math.random() * 5).toFixed(1),
        }));
        setHeroRanking(mockHeroRanking);
        
        // 战队排名数据
        const mockTeamRanking = Array.from({ length: 15 }, (_, i) => ({
          rank: i + 1,
          name: `战队${String.fromCharCode(65 + i)}`,
          fullName: `Team ${String.fromCharCode(65 + i)} Esports`,
          region: ['CN', 'KR', 'NA', 'EU'][Math.floor(Math.random() * 4)],
          rating: 3200 - i * 80 + Math.floor(Math.random() * 40),
          wins: 15 - Math.floor(i / 2),
          losses: Math.floor(i / 2) + 3,
          winRate: ((15 - Math.floor(i / 2)) / (15 - Math.floor(i / 2) + Math.floor(i / 2) + 3) * 100).toFixed(1),
          streak: Math.random() > 0.5 ? `${Math.floor(Math.random() * 5) + 1}连胜` : `${Math.floor(Math.random() * 3) + 1}连败`,
        }));
        setTeamRanking(mockTeamRanking);
        
      } catch (error) {
        message.error('获取榜单数据失败');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [region, sortBy]);

  // 玩家排名列
  const playerColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank, record) => (
        <Space>
          <div style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: rank <= 3 ? '#1890ff' : '#f0f0f0',
            color: rank <= 3 ? '#fff' : '#666',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold'
          }}>
            {rank}
          </div>
          {record.trend === 'up' ? 
            <TrendingUpOutlined style={{ color: '#52c41a' }} /> : 
            <TrendingDownOutlined style={{ color: '#ff4d4f' }} />
          }
        </Space>
      ),
    },
    {
      title: '玩家',
      key: 'player',
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 'bold' }}>{record.name}</div>
            <div style={{ fontSize: 12, color: '#666' }}>
              <Tag color="blue">{record.region}</Tag>
              <Tag color="gold">{record.rankTier}</Tag>
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: '段位分',
      dataIndex: 'rating',
      key: 'rating',
      sorter: (a, b) => a.rating - b.rating,
    },
    {
      title: '胜率',
      dataIndex: 'winRate',
      key: 'winRate',
      render: (value) => (
        <span style={{ color: parseFloat(value) >= 50 ? '#52c41a' : '#ff4d4f' }}>
          {value}%
        </span>
      ),
      sorter: (a, b) => parseFloat(a.winRate) - parseFloat(b.winRate),
    },
    {
      title: 'KDA',
      dataIndex: 'kda',
      key: 'kda',
      sorter: (a, b) => parseFloat(a.kda) - parseFloat(b.kda),
    },
    {
      title: '场次',
      dataIndex: 'games',
      key: 'games',
      sorter: (a, b) => a.games - b.games,
    },
    {
      title: '状态',
      dataIndex: 'streak',
      key: 'streak',
      render: (text) => (
        <Tag color={text.includes('连胜') ? 'green' : 'red'}>
          {text}
        </Tag>
      ),
    },
  ];

  // 英雄排名列
  const heroColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank, record) => (
        <Space>
          <div style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: rank <= 3 ? '#1890ff' : '#f0f0f0',
            color: rank <= 3 ? '#fff' : '#666',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold'
          }}>
            {rank}
          </div>
          {record.trend === 'up' ? 
            <TrendingUpOutlined style={{ color: '#52c41a' }} /> : 
            <TrendingDownOutlined style={{ color: '#ff4d4f' }} />
          }
          <span style={{ fontSize: 12, color: record.trend === 'up' ? '#52c41a' : '#ff4d4f' }}>
            {record.trend === 'up' ? '+' : ''}{record.trendValue}%
          </span>
        </Space>
      ),
    },
    {
      title: '英雄',
      key: 'hero',
      render: (_, record) => (
        <Space>
          <Avatar style={{ backgroundColor: '#1890ff' }}>
            {record.name[0]}
          </Avatar>
          <div>
            <div style={{ fontWeight: 'bold' }}>{record.name}</div>
            <Tag color="blue">{record.role}</Tag>
          </div>
        </Space>
      ),
    },
    {
      title: '胜率',
      dataIndex: 'winRate',
      key: 'winRate',
      render: (value) => (
        <span style={{ 
          color: parseFloat(value) >= 50 ? '#52c41a' : '#ff4d4f',
          fontWeight: 'bold'
        }}>
          {value}%
        </span>
      ),
      sorter: (a, b) => parseFloat(a.winRate) - parseFloat(b.winRate),
    },
    {
      title: '选取率',
      dataIndex: 'pickRate',
      key: 'pickRate',
      render: (value) => `${value}%`,
      sorter: (a, b) => parseFloat(a.pickRate) - parseFloat(b.pickRate),
    },
    {
      title: '禁用率',
      dataIndex: 'banRate',
      key: 'banRate',
      render: (value) => `${value}%`,
      sorter: (a, b) => parseFloat(a.banRate) - parseFloat(b.banRate),
    },
    {
      title: 'KDA',
      dataIndex: 'kda',
      key: 'kda',
      sorter: (a, b) => parseFloat(a.kda) - parseFloat(b.kda),
    },
  ];

  // 战队排名列
  const teamColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank) => (
        <div style={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          background: rank <= 3 ? '#1890ff' : '#f0f0f0',
          color: rank <= 3 ? '#fff' : '#666',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold'
        }}>
          {rank}
        </div>
      ),
    },
    {
      title: '战队',
      key: 'team',
      render: (_, record) => (
        <Space>
          <Avatar size={40} icon={<TeamOutlined />} style={{ backgroundColor: '#722ed1' }} />
          <div>
            <div style={{ fontWeight: 'bold', fontSize: 16 }}>{record.name}</div>
            <div style={{ fontSize: 12, color: '#666' }}>{record.fullName}</div>
            <Tag color="blue">{record.region}</Tag>
          </div>
        </Space>
      ),
    },
    {
      title: '战队评分',
      dataIndex: 'rating',
      key: 'rating',
      sorter: (a, b) => a.rating - b.rating,
    },
    {
      title: '胜/负',
      key: 'record',
      render: (_, record) => (
        <Space>
          <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{record.wins}</span>
          <span style={{ color: '#999' }}>/</span>
          <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>{record.losses}</span>
        </Space>
      ),
    },
    {
      title: '胜率',
      dataIndex: 'winRate',
      key: 'winRate',
      render: (value) => (
        <span style={{ color: parseFloat(value) >= 50 ? '#52c41a' : '#ff4d4f' }}>
          {value}%
        </span>
      ),
      sorter: (a, b) => parseFloat(a.winRate) - parseFloat(b.winRate),
    },
    {
      title: '状态',
      dataIndex: 'streak',
      key: 'streak',
      render: (text) => (
        <Tag color={text.includes('连胜') ? 'green' : 'red'}>
          {text}
        </Tag>
      ),
    },
  ];

  // 图表数据
  const chartData = heroRanking.slice(0, 10).map(h => ({
    name: h.name,
    胜率: parseFloat(h.winRate),
    选取率: parseFloat(h.pickRate),
    禁用率: parseFloat(h.banRate),
  }));

  return (
    <div>
      {/* 筛选区域 */}
      <Card className="game-card" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col>
            <span style={{ fontWeight: 'bold', marginRight: 8 }}>地区：</span>
            <Select value={region} onChange={setRegion} style={{ width: 150 }}>
              {regions.map(r => (
                <Option key={r.value} value={r.value}>{r.label}</Option>
              ))}
            </Select>
          </Col>
          <Col>
            <span style={{ fontWeight: 'bold', marginRight: 8 }}>排序：</span>
            <Select value={sortBy} onChange={setSortBy} style={{ width: 150 }}>
              {sortOptions.map(s => (
                <Option key={s.value} value={s.value}>{s.label}</Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      <Spin spinning={loading}>
        {/* 榜单标签页 */}
        <Tabs defaultActiveKey="players">
          <TabPane 
            tab={<Space><UserOutlined /><span>玩家排行</span></Space>} 
            key="players"
          >
            <Card className="game-card">
              <Table
                columns={playerColumns}
                dataSource={playerRanking}
                rowKey="rank"
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (total) => `共 ${total} 名玩家`,
                }}
              />
            </Card>
          </TabPane>

          <TabPane 
            tab={<Space><StarOutlined /><span>英雄排行</span></Space>} 
            key="heroes"
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={16}>
                <Card className="game-card">
                  <Table
                    columns={heroColumns}
                    dataSource={heroRanking}
                    rowKey="rank"
                    pagination={{
                      pageSize: 10,
                      showSizeChanger: true,
                      showTotal: (total) => `共 ${total} 名英雄`,
                    }}
                  />
                </Card>
              </Col>
              <Col xs={24} lg={8}>
                <Card title="TOP10 数据对比" className="game-card">
                  <div style={{ height: 400 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" domain={[0, 100]} />
                        <YAxis dataKey="name" type="category" width={60} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="胜率" fill="#52c41a" />
                        <Bar dataKey="选取率" fill="#1890ff" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </Col>
            </Row>
          </TabPane>

          <TabPane 
            tab={<Space><TeamOutlined /><span>战队排行</span></Space>} 
            key="teams"
          >
            <Card className="game-card">
              <Table
                columns={teamColumns}
                dataSource={teamRanking}
                rowKey="rank"
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (total) => `共 ${total} 支战队`,
                }}
              />
            </Card>
          </TabPane>
        </Tabs>
      </Spin>
    </div>
  );
};

export default DataRanking;
