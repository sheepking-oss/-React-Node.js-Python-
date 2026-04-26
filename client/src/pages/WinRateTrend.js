import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Select, DatePicker, Table, Tag, Statistic, Divider, Space, Spin, message, Tabs } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import { heroApi, analysisApi } from '../services/api';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { TabPane } = Tabs;

const WinRateTrend = () => {
  const [selectedHero, setSelectedHero] = useState('all');
  const [timeRange, setTimeRange] = useState('30');
  const [heroes, setHeroes] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [patchData, setPatchData] = useState([]);
  const [roleTrend, setRoleTrend] = useState([]);
  const [popularCompositions, setPopularCompositions] = useState([]);
  const [loading, setLoading] = useState(false);

  // 模拟英雄数据
  const mockHeroes = [
    { id: 'all', name: '全部英雄' },
    { id: 'hero_1', name: '英雄A' },
    { id: 'hero_2', name: '英雄B' },
    { id: 'hero_3', name: '英雄C' },
    { id: 'hero_4', name: '英雄D' },
    { id: 'hero_5', name: '英雄E' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        setHeroes(mockHeroes);
        
        // 生成趋势数据
        const days = parseInt(timeRange);
        const trend = [];
        const date = new Date();
        
        for (let i = days - 1; i >= 0; i--) {
          const d = new Date(date);
          d.setDate(d.getDate() - i);
          trend.push({
            date: `${d.getMonth() + 1}/${d.getDate()}`,
            heroA: 48 + Math.random() * 12,
            heroB: 45 + Math.random() * 15,
            heroC: 50 + Math.random() * 8,
            heroD: 47 + Math.random() * 10,
            all: 50 + Math.random() * 5,
          });
        }
        setTrendData(trend);
        
        // 版本数据
        setPatchData([
          { version: '13.1', heroA: 52.3, heroB: 48.5, heroC: 51.2, heroD: 49.8 },
          { version: '13.2', heroA: 53.1, heroB: 47.8, heroC: 50.5, heroD: 50.2 },
          { version: '13.3', heroA: 51.8, heroB: 49.2, heroC: 52.1, heroD: 48.5 },
          { version: '13.4', heroA: 50.5, heroB: 50.1, heroC: 53.2, heroD: 47.8 },
          { version: '13.5', heroA: 49.2, heroB: 51.5, heroC: 52.8, heroD: 48.2 },
        ]);
        
        // 位置趋势
        setRoleTrend([
          { date: '1/1', 法师: 51.2, 刺客: 49.8, 射手: 50.5, 坦克: 48.9, 战士: 49.5, 辅助: 50.1 },
          { date: '1/5', 法师: 50.8, 刺客: 50.2, 射手: 51.1, 坦克: 49.2, 战士: 49.8, 辅助: 48.9 },
          { date: '1/10', 法师: 51.5, 刺客: 48.9, 射手: 50.8, 坦克: 50.1, 战士: 48.7, 辅助: 50.5 },
          { date: '1/15', 法师: 52.1, 刺客: 49.5, 射手: 49.8, 坦克: 49.5, 战士: 50.2, 辅助: 48.8 },
          { date: '1/20', 法师: 50.9, 刺客: 50.8, 射手: 51.2, 坦克: 48.8, 战士: 49.1, 辅助: 50.2 },
          { date: '1/25', 法师: 51.8, 刺客: 49.2, 射手: 50.5, 坦克: 49.8, 战士: 48.5, 辅助: 50.1 },
        ]);
        
        // 热门阵容
        setPopularCompositions([
          { id: 1, name: '团战阵容', games: 1523, winRate: 54.2, trend: '+2.3' },
          { id: 2, name: '全球流', games: 896, winRate: 51.8, trend: '+1.2' },
          { id: 3, name: '四保一', games: 678, winRate: 48.5, trend: '-0.8' },
          { id: 4, name: 'poke流', games: 567, winRate: 52.5, trend: '+1.8' },
          { id: 5, name: '分推阵容', games: 432, winRate: 50.8, trend: '+0.5' },
        ]);
        
      } catch (error) {
        message.error('获取数据失败');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [selectedHero, timeRange]);

  const columns = [
    {
      title: '阵容类型',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <span style={{ fontWeight: 'bold' }}>{text}</span>,
    },
    {
      title: '出场次数',
      dataIndex: 'games',
      key: 'games',
      render: (value) => value.toLocaleString(),
    },
    {
      title: '胜率',
      dataIndex: 'winRate',
      key: 'winRate',
      render: (value) => (
        <span style={{ color: value >= 50 ? '#52c41a' : '#ff4d4f' }}>
          {value}%
        </span>
      ),
    },
    {
      title: '趋势',
      dataIndex: 'trend',
      key: 'trend',
      render: (value) => (
        <Tag color={value.startsWith('+') ? 'green' : 'red'}>
          {value}%
        </Tag>
      ),
    },
  ];

  return (
    <div>
      {/* 筛选区域 */}
      <Card className="game-card" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col>
            <span style={{ fontWeight: 'bold', marginRight: 8 }}>英雄：</span>
            <Select
              value={selectedHero}
              onChange={setSelectedHero}
              style={{ width: 180 }}
            >
              {heroes.map(hero => (
                <Option key={hero.id} value={hero.id}>{hero.name}</Option>
              ))}
            </Select>
          </Col>
          <Col>
            <span style={{ fontWeight: 'bold', marginRight: 8 }}>时间范围：</span>
            <Select
              value={timeRange}
              onChange={setTimeRange}
              style={{ width: 150 }}
            >
              <Option value="7">近7天</Option>
              <Option value="14">近14天</Option>
              <Option value="30">近30天</Option>
              <Option value="90">近90天</Option>
            </Select>
          </Col>
          <Col>
            <span style={{ fontWeight: 'bold', marginRight: 8 }}>自定义：</span>
            <RangePicker />
          </Col>
        </Row>
      </Card>

      <Spin spinning={loading}>
        {/* 概览统计 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={12} sm={6}>
            <Card className="game-card">
              <Statistic
                title="当前胜率"
                value={52.3}
                suffix="%"
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card className="game-card">
              <Statistic
                title="环比变化"
                value={+1.5}
                suffix="%"
                valueStyle={{ color: '#52c41a' }}
                prefix="↑"
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card className="game-card">
              <Statistic
                title="最高胜率"
                value={55.8}
                suffix="%"
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card className="game-card">
              <Statistic
                title="最低胜率"
                value={46.2}
                suffix="%"
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>

        {/* 趋势图表 */}
        <Tabs defaultActiveKey="1">
          <TabPane tab="胜率趋势" key="1">
            <Card className="game-card">
              <div style={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[40, 60]} />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="heroA" stroke="#1890ff" fill="#1890ff" fillOpacity={0.3} name="英雄A" />
                    <Area type="monotone" dataKey="heroB" stroke="#52c41a" fill="#52c41a" fillOpacity={0.3} name="英雄B" />
                    <Area type="monotone" dataKey="heroC" stroke="#722ed1" fill="#722ed1" fillOpacity={0.3} name="英雄C" />
                    <Area type="monotone" dataKey="heroD" stroke="#fa8c16" fill="#fa8c16" fillOpacity={0.3} name="英雄D" />
                    <Area type="monotone" dataKey="all" stroke="#ff4d4f" fill="#ff4d4f" fillOpacity={0.1} strokeWidth={2} strokeDasharray="5 5" name="平均胜率" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </TabPane>

          <TabPane tab="版本变化" key="2">
            <Card className="game-card" title="按版本查看数据变化">
              <div style={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={patchData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="version" />
                    <YAxis domain={[40, 60]} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="heroA" fill="#1890ff" name="英雄A" />
                    <Bar dataKey="heroB" fill="#52c41a" name="英雄B" />
                    <Bar dataKey="heroC" fill="#722ed1" name="英雄C" />
                    <Bar dataKey="heroD" fill="#fa8c16" name="英雄D" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </TabPane>

          <TabPane tab="位置趋势" key="3">
            <Card className="game-card">
              <div style={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={roleTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[45, 55]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="法师" stroke="#1890ff" strokeWidth={2} />
                    <Line type="monotone" dataKey="刺客" stroke="#ff4d4f" strokeWidth={2} />
                    <Line type="monotone" dataKey="射手" stroke="#52c41a" strokeWidth={2} />
                    <Line type="monotone" dataKey="坦克" stroke="#722ed1" strokeWidth={2} />
                    <Line type="monotone" dataKey="战士" stroke="#fa8c16" strokeWidth={2} />
                    <Line type="monotone" dataKey="辅助" stroke="#13c2c2" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </TabPane>

          <TabPane tab="热门阵容" key="4">
            <Card className="game-card" title="热门阵容变化趋势 (近7天)">
              <Table
                columns={columns}
                dataSource={popularCompositions}
                rowKey="id"
                pagination={false}
              />
            </Card>
          </TabPane>
        </Tabs>
      </Spin>
    </div>
  );
};

export default WinRateTrend;
