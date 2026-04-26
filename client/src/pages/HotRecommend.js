import React, { useState, useEffect } from 'react';
import { Row, Col, Card, List, Tag, Avatar, Button, Space, Carousel, Statistic, Spin, message, Divider } from 'antd';
import { FireOutlined, StarOutlined, EyeOutlined, LikeOutlined, TrophyOutlined, TrendingUpOutlined, TeamOutlined } from '@ant-design/icons';
import { newsApi, rankingApi, analysisApi } from '../services/api';

const HotRecommend = () => {
  const [loading, setLoading] = useState(false);
  const [recommendedNews, setRecommendedNews] = useState([]);
  const [recommendedPlayers, setRecommendedPlayers] = useState([]);
  const [recommendedHeroes, setRecommendedHeroes] = useState([]);
  const [hotMatches, setHotMatches] = useState([]);
  const [trendingTopics, setTrendingTopics] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 模拟轮播图数据
        setHotMatches([
          {
            id: 1,
            title: 'LPL春季赛总决赛：EDG vs RNG',
            description: '两支老牌劲旅的巅峰对决，谁将捧起冠军奖杯？',
            image: 'https://picsum.photos/800/400?random=1',
          },
          {
            id: 2,
            title: '新版本重大更新：多名英雄重做归来',
            description: '平衡性调整带来全新玩法，版本生态或将重塑',
            image: 'https://picsum.photos/800/400?random=2',
          },
          {
            id: 3,
            title: 'MSI参赛名单公布：全球顶尖战队集结',
            description: '各大赛区冠军齐聚一堂，谁将代表赛区荣耀？',
            image: 'https://picsum.photos/800/400?random=3',
          },
        ]);
        
        // 推荐新闻
        setRecommendedNews([
          {
            id: 1,
            title: '深度分析：当前版本强势英雄与阵容推荐',
            category: '攻略',
            reason: '基于你的英雄池推荐',
            viewCount: 12543,
            likeCount: 856,
          },
          {
            id: 2,
            title: '选手专访：顶尖中单分享上分秘诀',
            category: '采访',
            reason: '你关注的选手',
            viewCount: 8765,
            likeCount: 543,
          },
          {
            id: 3,
            title: '赛事预测：本周焦点之战数据分析',
            category: '赛事',
            reason: '你收藏的战队',
            viewCount: 15432,
            likeCount: 1023,
          },
          {
            id: 4,
            title: '版本解读：新装备对游戏节奏的影响',
            category: '版本',
            reason: '热门话题',
            viewCount: 9876,
            likeCount: 654,
          },
        ]);
        
        // 推荐玩家
        setRecommendedPlayers([
          {
            id: 1,
            name: '高手玩家A',
            region: 'CN',
            rank: '王者',
            rating: 3520,
            winRate: 62.3,
            reason: '与你位置相同，玩法相似',
            commonHeroes: ['英雄A', '英雄B', '英雄C'],
          },
          {
            id: 2,
            name: '高手玩家B',
            region: 'CN',
            rank: '王者',
            rating: 3450,
            winRate: 58.7,
            reason: '英雄池高度重合',
            commonHeroes: ['英雄A', '英雄D'],
          },
          {
            id: 3,
            name: '高手玩家C',
            region: 'KR',
            rank: '王者',
            rating: 3380,
            winRate: 60.2,
            reason: '近期热门玩家',
            commonHeroes: ['英雄E', '英雄F'],
          },
        ]);
        
        // 推荐英雄
        setRecommendedHeroes([
          {
            id: 1,
            name: '英雄A',
            role: '中单',
            winRate: 54.2,
            pickRate: 28.5,
            reason: '版本强势，适合你的玩法风格',
            synergy: 85,
          },
          {
            id: 2,
            name: '英雄B',
            role: '打野',
            winRate: 52.8,
            pickRate: 32.1,
            reason: '与你常用英雄配合度高',
            synergy: 78,
          },
          {
            id: 3,
            name: '英雄C',
            role: 'ADC',
            winRate: 51.5,
            pickRate: 25.6,
            reason: '近期胜率上升明显',
            synergy: 72,
          },
        ]);
        
        // 热门话题
        setTrendingTopics([
          { id: 1, topic: '#LPL总决赛', count: 125432, trend: 'up' },
          { id: 2, topic: '#新版本更新', count: 98765, trend: 'up' },
          { id: 3, topic: '#MSI参赛名单', count: 87654, trend: 'up' },
          { id: 4, topic: '#选手转会', count: 76543, trend: 'down' },
          { id: 5, topic: '#英雄重做', count: 65432, trend: 'up' },
        ]);
        
      } catch (error) {
        message.error('获取推荐数据失败');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  return (
    <div>
      {/* 轮播图 */}
      <Card className="game-card" style={{ marginBottom: 24 }}>
        <Carousel autoplay effect="fade">
          {hotMatches.map((item) => (
            <div key={item.id} style={{ position: 'relative' }}>
              <div
                style={{
                  height: 300,
                  background: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.7)), url(${item.image}) center/cover`,
                  borderRadius: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: 32,
                  color: 'white',
                }}
              >
                <h2 style={{ fontSize: 28, marginBottom: 8, color: 'white' }}>{item.title}</h2>
                <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.8)' }}>{item.description}</p>
              </div>
            </div>
          ))}
        </Carousel>
      </Card>

      <Spin spinning={loading}>
        {/* 数据概览 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={12} sm={6}>
            <Card className="game-card">
              <Statistic
                title="今日热点"
                value={256}
                prefix={<FireOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card className="game-card">
              <Statistic
                title="为你推荐"
                value={128}
                prefix={<StarOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card className="game-card">
              <Statistic
                title="热门话题"
                value={48}
                prefix={<TrendingUpOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card className="game-card">
              <Statistic
                title="热门比赛"
                value={12}
                prefix={<TrophyOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
        </Row>

        {/* 主要内容 */}
        <Row gutter={[16, 16]}>
          {/* 推荐内容 */}
          <Col xs={24} lg={16}>
            {/* 推荐新闻 */}
            <Card 
              title={<Space><StarOutlined /><span>为你推荐的新闻</span></Space>} 
              className="game-card" 
              style={{ marginBottom: 16 }}
            >
              <List
                dataSource={recommendedNews}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <Space key="actions">
                        <span><EyeOutlined /> {item.viewCount.toLocaleString()}</span>
                        <span><LikeOutlined /> {item.likeCount}</span>
                      </Space>
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          <Tag color="blue">{item.category}</Tag>
                          <a href="#" style={{ fontWeight: 'bold' }}>{item.title}</a>
                        </Space>
                      }
                      description={
                        <Tag color="green" icon={<StarOutlined />}>
                          {item.reason}
                        </Tag>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>

            {/* 推荐玩家 */}
            <Card 
              title={<Space><TeamOutlined /><span>推荐关注的玩家</span></Space>} 
              className="game-card"
            >
              <List
                dataSource={recommendedPlayers}
                renderItem={(item) => (
                  <List.Item
                    extra={
                      <Button type="primary" size="small">关注</Button>
                    }
                  >
                    <List.Item.Meta
                      avatar={<Avatar size={48} icon={<TeamOutlined />} />}
                      title={
                        <Space>
                          <span style={{ fontWeight: 'bold', fontSize: 16 }}>{item.name}</span>
                          <Tag color="blue">{item.region}</Tag>
                          <Tag color="gold">{item.rank}</Tag>
                        </Space>
                      }
                      description={
                        <div>
                          <Space>
                            <span>段位分: {item.rating}</span>
                            <span>胜率: {item.winRate}%</span>
                          </Space>
                          <Divider style={{ margin: '8px 0' }} />
                          <Space>
                            <Tag color="green" icon={<StarOutlined />}>{item.reason}</Tag>
                            {item.commonHeroes.map((hero, idx) => (
                              <Tag key={idx}>{hero}</Tag>
                            ))}
                          </Space>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          </Col>

          {/* 右侧边栏 */}
          <Col xs={24} lg={8}>
            {/* 推荐英雄 */}
            <Card 
              title={<Space><TrendingUpOutlined /><span>推荐英雄</span></Space>} 
              className="game-card" 
              style={{ marginBottom: 16 }}
            >
              <List
                dataSource={recommendedHeroes}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={<Avatar size={40} style={{ backgroundColor: '#1890ff' }}>
                        {item.name[0]}
                      </Avatar>}
                      title={
                        <Space>
                          <span style={{ fontWeight: 'bold' }}>{item.name}</span>
                          <Tag color="blue">{item.role}</Tag>
                        </Space>
                      }
                      description={
                        <div>
                          <Space>
                            <span style={{ color: item.winRate >= 50 ? '#52c41a' : '#ff4d4f' }}>
                              胜率: {item.winRate}%
                            </span>
                            <span>选取率: {item.pickRate}%</span>
                          </Space>
                          <div style={{ marginTop: 4, color: '#666', fontSize: 12 }}>
                            {item.reason}
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>

            {/* 热门话题 */}
            <Card 
              title={<Space><FireOutlined /><span>热门话题</span></Space>} 
              className="game-card"
            >
              <List
                dataSource={trendingTopics}
                renderItem={(item, index) => (
                  <List.Item>
                    <List.Item.Meta
                    avatar={
                      <div style={{
                        width: 24,
                        height: 24,
                        borderRadius: 4,
                        background: index < 3 ? '#ff4d4f' : '#d9d9d9',
                        color: index < 3 ? '#fff' : '#666',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: 12
                      }}>
                        {index + 1}
                      </div>
                    }
                      title={
                        <Space>
                          <a href="#" style={{ fontWeight: 'bold' }}>{item.topic}</a>
                          <Tag color={item.trend === 'up' ? 'green' : 'red'}>
                            {item.trend === 'up' ? '↑' : '↓'}
                          </Tag>
                        </Space>
                      }
                      description={
                        <span style={{ color: '#999' }}>
                          讨论: {item.count.toLocaleString()}
                        </span>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          </Col>
        </Row>
      </Spin>
    </div>
  );
};

export default HotRecommend;
