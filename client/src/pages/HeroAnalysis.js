import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Select, Table, Tag, Statistic, Divider, Button, Space, Spin, message } from 'antd';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, LineChart, Line } from 'recharts';
import { heroApi, analysisApi } from '../services/api';

const { Option } = Select;

const HeroAnalysis = () => {
  const [selectedHero, setSelectedHero] = useState('hero_1');
  const [heroes, setHeroes] = useState([]);
  const [heroStats, setHeroStats] = useState(null);
  const [winRateTrend, setWinRateTrend] = useState([]);
  const [counterHeroes, setCounterHeroes] = useState([]);
  const [synergyHeroes, setSynergyHeroes] = useState([]);
  const [roleStats, setRoleStats] = useState([]);
  const [loading, setLoading] = useState(false);

  // 模拟英雄数据
  const mockHeroes = [
    { id: 'hero_1', name: '英雄A', role: '法师', subRole: '辅助' },
    { id: 'hero_2', name: '英雄B', role: '刺客', subRole: '战士' },
    { id: 'hero_3', name: '英雄C', role: '射手', subRole: '法师' },
    { id: 'hero_4', name: '英雄D', role: '坦克', subRole: '战士' },
    { id: 'hero_5', name: '英雄E', role: '战士', subRole: '坦克' },
    { id: 'hero_6', name: '英雄F', role: '辅助', subRole: '法师' },
  ];

  // 雷达图数据
  const radarData = [
    { attribute: '伤害', value: 85, fullMark: 100 },
    { attribute: '生存', value: 45, fullMark: 100 },
    { attribute: '控制', value: 60, fullMark: 100 },
    { attribute: '机动性', value: 70, fullMark: 100 },
    { attribute: '难度', value: 80, fullMark: 100 },
    { attribute: '团队贡献', value: 55, fullMark: 100 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 实际开发中调用API
        // const [heroesRes, statsRes, trendRes] = await Promise.all([
        //   heroApi.getAllHeroes(),
        //   heroApi.getHeroStats(selectedHero),
        //   heroApi.getHeroWinRateTrend(selectedHero),
        // ]);
        
        // 模拟数据
        setHeroes(mockHeroes);
        
        setHeroStats({
          name: '英雄A',
          role: '法师',
          winRate: 52.3,
          pickRate: 28.5,
          banRate: 15.2,
          kda: '3.2',
          avgGold: 12500,
          avgDamage: 28500,
          avgHeal: 5200,
        });
        
        // 胜率趋势数据
        const days = 30;
        const trend = [];
        for (let i = days - 1; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          trend.push({
            date: `${date.getMonth() + 1}/${date.getDate()}`,
            winRate: 48 + Math.random() * 10,
            pickRate: 20 + Math.random() * 15,
          });
        }
        setWinRateTrend(trend);
        
        // 克制英雄
        setCounterHeroes([
          { name: '英雄X', advantage: 8.5, winRateDiff: 5.2 },
          { name: '英雄Y', advantage: 6.2, winRateDiff: 3.8 },
          { name: '英雄Z', advantage: 5.8, winRateDiff: 3.1 },
        ]);
        
        // 配合英雄
        setSynergyHeroes([
          { name: '英雄P', synergy: 12.5, winRate: 58.3 },
          { name: '英雄Q', synergy: 10.2, winRate: 56.8 },
          { name: '英雄R', synergy: 8.8, winRate: 55.2 },
        ]);
        
        // 位置统计
        setRoleStats([
          { role: '中单', winRate: 54.2, pickRate: 65.8 },
          { role: '辅助', winRate: 48.5, pickRate: 25.6 },
          { role: '打野', winRate: 45.2, pickRate: 8.6 },
        ]);
        
      } catch (error) {
        message.error('获取英雄数据失败');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [selectedHero]);

  const columns = [
    {
      title: '英雄',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <span style={{ fontWeight: 'bold' }}>{text}</span>,
    },
    {
      title: '优势/配合度',
      dataIndex: 'advantage',
      key: 'advantage',
      render: (value, record) => (
        <span style={{ color: value > 0 ? '#52c41a' : '#ff4d4f' }}>
          {value > 0 ? `+${value}` : value}%
        </span>
      ),
    },
    {
      title: '胜率差异',
      dataIndex: 'winRateDiff',
      key: 'winRateDiff',
      render: (value, record) => (
        <span style={{ color: value > 0 ? '#52c41a' : '#ff4d4f' }}>
          {value > 0 ? `+${value}` : value}%
        </span>
      ),
    },
  ];

  const synergyColumns = [
    {
      title: '英雄',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <span style={{ fontWeight: 'bold' }}>{text}</span>,
    },
    {
      title: '配合度',
      dataIndex: 'synergy',
      key: 'synergy',
      render: (value) => <Tag color="green">{value}%</Tag>,
    },
    {
      title: '组合胜率',
      dataIndex: 'winRate',
      key: 'winRate',
      render: (value) => <span style={{ color: '#1890ff', fontWeight: 'bold' }}>{value}%</span>,
    },
  ];

  return (
    <div>
      {/* 英雄选择器 */}
      <Card className="game-card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 16, fontWeight: 'bold' }}>选择英雄：</span>
          <Select
            value={selectedHero}
            onChange={setSelectedHero}
            style={{ width: 200 }}
            size="large"
          >
            {heroes.map(hero => (
              <Option key={hero.id} value={hero.id}>
                <Space>
                  <span>{hero.name}</span>
                  <Tag color="blue">{hero.role}</Tag>
                </Space>
              </Option>
            ))}
          </Select>
        </div>
      </Card>

      <Spin spinning={loading}>
        {/* 概览统计 */}
        {heroStats && (
          <Card className="game-card" style={{ marginBottom: 24 }}>
            <Row gutter={[32, 16]}>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="胜率" 
                  value={heroStats.winRate}
                  suffix="%"
                  valueStyle={{ color: heroStats.winRate >= 50 ? '#52c41a' : '#ff4d4f' }}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="选取率" 
                  value={heroStats.pickRate}
                  suffix="%"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="禁用率" 
                  value={heroStats.banRate}
                  suffix="%"
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="场均KDA" 
                  value={heroStats.kda}
                  valueStyle={{ color: '#722ed1' }}
                />
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={[32, 16]}>
              <Col xs={8}>
                <div className="stat-number">{heroStats.avgGold.toLocaleString()}</div>
                <div className="stat-label">场均经济</div>
              </Col>
              <Col xs={8}>
                <div className="stat-number">{heroStats.avgDamage.toLocaleString()}</div>
                <div className="stat-label">场均伤害</div>
              </Col>
              <Col xs={8}>
                <div className="stat-number">{heroStats.avgHeal.toLocaleString()}</div>
                <div className="stat-label">场均治疗</div>
              </Col>
            </Row>
          </Card>
        )}

        {/* 图表区域 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} lg={12}>
            <Card title="属性雷达图" className="game-card">
              <div style={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="attribute" />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} />
                    <Radar name={heroStats?.name || '英雄'} dataKey="value" stroke="#1890ff" fill="#1890ff" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="胜率&选取率趋势 (近30天)" className="game-card">
              <div style={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={winRateTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis yAxisId="left" domain={[40, 60]} />
                    <YAxis yAxisId="right" orientation="right" domain={[10, 50]} />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="winRate" stroke="#52c41a" strokeWidth={2} name="胜率%" />
                    <Line yAxisId="right" type="monotone" dataKey="pickRate" stroke="#1890ff" strokeWidth={2} name="选取率%" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Col>
        </Row>

        {/* 克制与配合 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} lg={12}>
            <Card title="克制关系" className="game-card" extra={<Tag color="green">对线优势</Tag>}>
              <Table
                columns={columns}
                dataSource={counterHeroes}
                rowKey="name"
                pagination={false}
                size="small"
              />
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="最佳搭档" className="game-card" extra={<Tag color="blue">阵容配合</Tag>}>
              <Table
                columns={synergyColumns}
                dataSource={synergyHeroes}
                rowKey="name"
                pagination={false}
                size="small"
              />
            </Card>
          </Col>
        </Row>

        {/* 位置统计 */}
        <Card title="各位置表现" className="game-card">
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="role" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="winRate" fill="#52c41a" name="胜率%" />
                <Bar dataKey="pickRate" fill="#1890ff" name="选取率%" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </Spin>
    </div>
  );
};

export default HeroAnalysis;
