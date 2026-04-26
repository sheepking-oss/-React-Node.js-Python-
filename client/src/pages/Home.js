import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, List, Tag, Button, Space } from 'antd';
import { TrophyOutlined, FireOutlined, TeamOutlined, NewsOutlined } from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { newsApi, rankingApi, tournamentApi } from '../services/api';

const Home = () => {
  const [hotNews, setHotNews] = useState([]);
  const [heroRanking, setHeroRanking] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 模拟数据，实际开发中调用API
        // const [newsRes, heroRes, matchesRes] = await Promise.all([
        //   newsApi.getHotNews(),
        //   rankingApi.getHeroRanking(),
        //   tournamentApi.getTournamentList('upcoming')
        // ]);
        
        // 模拟数据
        setHotNews([
          { id: 1, title: 'LPL春季赛总决赛即将打响', category: '赛事', time: '2小时前' },
          { id: 2, title: '新版本更新：多名英雄平衡性调整', category: '版本', time: '5小时前' },
          { id: 3, title: '顶尖选手转会传闻汇总', category: '转会', time: '1天前' },
          { id: 4, title: '新英雄技能详解与玩法攻略', category: '攻略', time: '2天前' },
        ]);
        
        setHeroRanking([
          { id: 1, name: '英雄A', winRate: 54.2, pickRate: 28.5, banRate: 15.3 },
          { id: 2, name: '英雄B', winRate: 52.8, pickRate: 32.1, banRate: 12.8 },
          { id: 3, name: '英雄C', winRate: 51.5, pickRate: 25.6, banRate: 18.2 },
          { id: 4, name: '英雄D', winRate: 50.8, pickRate: 40.2, banRate: 8.5 },
          { id: 5, name: '英雄E', winRate: 49.5, pickRate: 22.3, banRate: 22.1 },
        ]);
        
        setUpcomingMatches([
          { id: 1, team1: '战队A', team2: '战队B', time: '今天 19:00', tournament: 'LPL春季赛' },
          { id: 2, team1: '战队C', team2: '战队D', time: '明天 17:00', tournament: 'LCK季后赛' },
          { id: 3, team1: '战队E', team2: '战队F', time: '后天 19:00', tournament: '全球总决赛预选赛' },
        ]);
        
        // 模拟胜率趋势数据
        const days = 14;
        const trend = [];
        for (let i = days - 1; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          trend.push({
            date: `${date.getMonth() + 1}/${date.getDate()}`,
            winRate: 48 + Math.random() * 8,
            pickRate: 20 + Math.random() * 10,
          });
        }
        setTrendData(trend);
        
      } catch (error) {
        console.error('获取首页数据失败:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  return (
    <div>
      {/* 统计概览 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="game-card">
            <Statistic
              title="今日活跃玩家"
              value={1245678}
              prefix={<FireOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="game-card">
            <Statistic
              title="进行中比赛"
              value={23}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="game-card">
            <Statistic
              title="今日新闻"
              value={156}
              prefix={<NewsOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="game-card">
            <Statistic
              title="活跃战队"
              value={48}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 主要内容区域 */}
      <Row gutter={[16, 16]}>
        {/* 胜率趋势图 */}
        <Col xs={24} lg={14}>
          <Card 
            title="热门英雄胜率趋势 (近14天)" 
            className="game-card"
            extra={<Button type="link" href="/win-rate-trend">查看更多</Button>}
          >
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[40, 60]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="winRate" stroke="#1890ff" strokeWidth={2} name="胜率%" />
                  <Line type="monotone" dataKey="pickRate" stroke="#52c41a" strokeWidth={2} name="选取率%" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        {/* 即将开始的比赛 */}
        <Col xs={24} lg={10}>
          <Card 
            title="即将开始的比赛" 
            className="game-card"
            extra={<Button type="link" href="/tournament">查看赛程</Button>}
          >
            <List
              dataSource={upcomingMatches}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <Space>
                        <Tag color="blue">{item.tournament}</Tag>
                        <span style={{ fontWeight: 'bold' }}>
                          {item.team1} vs {item.team2}
                        </span>
                      </Space>
                    }
                    description={item.time}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* 下方内容区域 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* 热门英雄榜单 */}
        <Col xs={24} lg={10}>
          <Card 
            title="热门英雄榜单" 
            className="game-card"
            extra={<Button type="link" href="/ranking">完整榜单</Button>}
          >
            <List
              dataSource={heroRanking}
              renderItem={(item, index) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <div style={{ 
                        width: 30, 
                        height: 30, 
                        borderRadius: '50%', 
                        background: index < 3 ? '#1890ff' : '#f0f0f0',
                        color: index < 3 ? '#fff' : '#666',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold'
                      }}>
                        {index + 1}
                      </div>
                    }
                    title={
                      <Space>
                        <span style={{ fontWeight: 'bold' }}>{item.name}</span>
                        <Tag color="green">胜率 {item.winRate}%</Tag>
                      </Space>
                    }
                    description={`选取率: ${item.pickRate}% | 禁用率: ${item.banRate}%`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 热门新闻 */}
        <Col xs={24} lg={14}>
          <Card 
            title="热门新闻" 
            className="game-card"
            extra={<Button type="link" href="/news">更多新闻</Button>}
          >
            <List
              dataSource={hotNews}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <Space>
                        <Tag color="orange">{item.category}</Tag>
                        <span>{item.title}</span>
                      </Space>
                    }
                    description={item.time}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Home;
