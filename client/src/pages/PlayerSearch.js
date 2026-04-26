import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input, Select, Button, Card, List, Avatar, Tag, Statistic, Row, Col, Space, Divider, Table, Spin, message } from 'antd';
import { SearchOutlined, UserOutlined, TrophyOutlined, FireOutlined, StarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { playerApi, authApi } from '../services/api';

const { Search } = Input;
const { Option } = Select;

const PlayerSearch = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');
  const [region, setRegion] = useState('cn');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [playerDetail, setPlayerDetail] = useState(null);
  const [playerMatches, setPlayerMatches] = useState([]);
  const [heroPool, setHeroPool] = useState([]);
  const [winRateTrend, setWinRateTrend] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  // 地区选项
  const regionOptions = [
    { value: 'cn', label: '中国大陆' },
    { value: 'kr', label: '韩国' },
    { value: 'na', label: '北美' },
    { value: 'eu', label: '欧洲' },
  ];

  // 英雄池图表颜色
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  // 模拟搜索玩家
  const handleSearch = async () => {
    if (!searchValue.trim()) {
      message.warning('请输入玩家名称');
      return;
    }
    
    setLoading(true);
    try {
      // 实际开发中调用API
      // const result = await playerApi.searchPlayer(searchValue, region);
      
      // 模拟数据
      setTimeout(() => {
        setSearchResults([
          {
            id: 'player_1',
            name: searchValue,
            region: region,
            level: 285,
            rank: '钻石 I',
            rating: 2850,
            avatar: null,
            lastOnline: '2小时前',
          },
          {
            id: 'player_2',
            name: `${searchValue}Pro`,
            region: region,
            level: 312,
            rank: '大师',
            rating: 3200,
            avatar: null,
            lastOnline: '5天前',
          },
          {
            id: 'player_3',
            name: `${searchValue}001`,
            region: region,
            level: 156,
            rank: '铂金 IV',
            rating: 1650,
            avatar: null,
            lastOnline: '1天前',
          },
        ]);
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      message.error('搜索失败，请稍后重试');
      setLoading(false);
    }
  };

  // 选择玩家并获取详情
  const handleSelectPlayer = async (player) => {
    setSelectedPlayer(player);
    setDetailLoading(true);
    
    try {
      // 实际开发中调用API
      // const [detailRes, matchesRes, heroPoolRes, trendRes] = await Promise.all([
      //   playerApi.getPlayerDetail(player.id),
      //   playerApi.getPlayerMatches(player.id),
      //   playerApi.getPlayerHeroPool(player.id),
      //   playerApi.getPlayerWinRateTrend(player.id),
      // ]);
      
      // 模拟数据
      setTimeout(() => {
        setPlayerDetail({
          ...player,
          totalMatches: 1856,
          winRate: 52.3,
          totalWins: 971,
          totalLosses: 885,
          currentStreak: 3,
          favoriteRole: '中单',
          kda: '3.2',
          avgKills: 4.5,
          avgDeaths: 3.8,
          avgAssists: 7.6,
        });
        
        // 模拟战绩列表
        setPlayerMatches([
          {
            id: 'match_1',
            heroName: '英雄A',
            result: '胜利',
            kda: '5/2/8',
            gameTime: '23:45',
            gameMode: '排位赛',
            date: '2小时前',
            isWin: true,
          },
          {
            id: 'match_2',
            heroName: '英雄B',
            result: '胜利',
            kda: '8/3/12',
            gameTime: '28:12',
            gameMode: '排位赛',
            date: '4小时前',
            isWin: true,
          },
          {
            id: 'match_3',
            heroName: '英雄C',
            result: '失败',
            kda: '2/5/4',
            gameTime: '35:20',
            gameMode: '排位赛',
            date: '6小时前',
            isWin: false,
          },
          {
            id: 'match_4',
            heroName: '英雄A',
            result: '胜利',
            kda: '6/1/9',
            gameTime: '19:30',
            gameMode: '匹配',
            date: '昨天',
            isWin: true,
          },
          {
            id: 'match_5',
            heroName: '英雄D',
            result: '失败',
            kda: '3/4/7',
            gameTime: '41:15',
            gameMode: '排位赛',
            date: '昨天',
            isWin: false,
          },
        ]);
        
        // 模拟英雄池数据
        setHeroPool([
          { name: '英雄A', games: 156, winRate: 54.2, kda: '3.5' },
          { name: '英雄B', games: 128, winRate: 51.6, kda: '2.8' },
          { name: '英雄C', games: 95, winRate: 48.9, kda: '2.5' },
          { name: '英雄D', games: 78, winRate: 55.1, kda: '3.2' },
          { name: '英雄E', games: 65, winRate: 50.8, kda: '2.9' },
          { name: '其他', games: 45, winRate: 48.5, kda: '2.6' },
        ]);
        
        // 模拟胜率趋势数据
        const days = 14;
        const trend = [];
        for (let i = days - 1; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          trend.push({
            date: `${date.getMonth() + 1}/${date.getDate()}`,
            winRate: 45 + Math.random() * 15,
          });
        }
        setWinRateTrend(trend);
        
        setDetailLoading(false);
      }, 800);
      
    } catch (error) {
      message.error('获取玩家详情失败');
      setDetailLoading(false);
    }
  };

  // 收藏玩家
  const handleFavoritePlayer = async () => {
    try {
      // 实际开发中调用API
      // await authApi.favoritePlayer(selectedPlayer.id);
      message.success('已添加到收藏');
    } catch (error) {
      message.error('收藏失败');
    }
  };

  // 查看比赛详情
  const handleViewMatch = (matchId) => {
    navigate(`/match-detail/${matchId}`);
  };

  // 战绩表格列
  const matchColumns = [
    {
      title: '英雄',
      dataIndex: 'heroName',
      key: 'heroName',
      render: (text) => <span style={{ fontWeight: 'bold' }}>{text}</span>,
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      render: (text, record) => (
        <Tag color={record.isWin ? 'green' : 'red'}>{text}</Tag>
      ),
    },
    {
      title: 'KDA',
      dataIndex: 'kda',
      key: 'kda',
    },
    {
      title: '游戏时长',
      dataIndex: 'gameTime',
      key: 'gameTime',
    },
    {
      title: '模式',
      dataIndex: 'gameMode',
      key: 'gameMode',
    },
    {
      title: '时间',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button type="link" onClick={() => handleViewMatch(record.id)} size="small">
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <div>
      {/* 搜索区域 */}
      <Card className="game-card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, maxWidth: 800, margin: '0 auto' }}>
          <Select
            value={region}
            onChange={setRegion}
            style={{ width: 150 }}
            size="large"
          >
            {regionOptions.map(opt => (
              <Option key={opt.value} value={opt.value}>{opt.label}</Option>
            ))}
          </Select>
          <Search
            placeholder="输入玩家名称进行搜索..."
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onSearch={handleSearch}
            style={{ flex: 1 }}
          />
        </div>
      </Card>

      {/* 搜索结果区域 */}
      {searchResults.length > 0 && !selectedPlayer && (
        <Card title="搜索结果" className="game-card">
          <Spin spinning={loading}>
            <List
              dataSource={searchResults}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Button 
                      type="primary" 
                      onClick={() => handleSelectPlayer(item)}
                    >
                      查看详情
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={<Avatar size={64} icon={<UserOutlined />} />}
                    title={
                      <Space>
                        <span style={{ fontSize: 18, fontWeight: 'bold' }}>{item.name}</span>
                        <Tag color="blue">{item.region.toUpperCase()}</Tag>
                        <Tag color="gold">{item.rank}</Tag>
                      </Space>
                    }
                    description={
                      <Space>
                        <span>等级: {item.level}</span>
                        <span>段位分: {item.rating}</span>
                        <span>最后在线: {item.lastOnline}</span>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Spin>
        </Card>
      )}

      {/* 玩家详情区域 */}
      {selectedPlayer && (
        <Spin spinning={detailLoading}>
          {/* 玩家概览 */}
          <Card 
            className="game-card" 
            style={{ marginBottom: 24 }}
            extra={
              <Space>
                <Button icon={<StarOutlined />} onClick={handleFavoritePlayer}>
                  收藏
                </Button>
                <Button onClick={() => {
                  setSelectedPlayer(null);
                  setPlayerDetail(null);
                }}>
                  返回搜索
                </Button>
              </Space>
            }
          >
            <Row gutter={[32, 16]} align="middle">
              <Col>
                <Avatar size={100} icon={<UserOutlined />} />
              </Col>
              <Col flex="auto">
                <Row gutter={[16, 8}>
                  <Col>
                    <div style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 8 }}>
                      {selectedPlayer.name}
                      <Tag color="blue" style={{ marginLeft: 8 }}>
                        {selectedPlayer.rank}
                      </Tag>
                    </div>
                    <Space>
                      <Tag>等级: {selectedPlayer.level}</Tag>
                      <Tag>段位分: {selectedPlayer.rating}</Tag>
                      <Tag>主位置: {playerDetail?.favoriteRole}</Tag>
                    </Space>
                  </Col>
                </Row>
              </Col>
            </Row>

            <Divider />

            <Row gutter={[32, 16]}>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="总场次" 
                  value={playerDetail?.totalMatches || 0}
                  prefix={<ClockCircleOutlined />}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="胜率" 
                  value={playerDetail?.winRate || 0}
                  suffix="%"
                  valueStyle={{ color: playerDetail?.winRate >= 50 ? '#52c41a' : '#ff4d4f' }}
                  prefix={<TrophyOutlined />}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="胜场" 
                  value={playerDetail?.totalWins || 0}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="场均KDA" 
                  value={playerDetail?.kda || 0}
                  prefix={<FireOutlined />}
                />
              </Col>
            </Row>

            <Divider />

            <Row gutter={[32, 16]}>
              <Col xs={8}>
                <div className="stat-number">{playerDetail?.avgKills}</div>
                <div className="stat-label">场均击杀</div>
              </Col>
              <Col xs={8}>
                <div className="stat-number">{playerDetail?.avgDeaths}</div>
                <div className="stat-label">场均死亡</div>
              </Col>
              <Col xs={8}>
                <div className="stat-number">{playerDetail?.avgAssists}</div>
                <div className="stat-label">场均助攻</div>
              </Col>
            </Row>
          </Card>

          {/* 英雄池和胜率趋势 */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} lg={12}>
              <Card title="英雄池分析" className="game-card">
                <div style={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={heroPool}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="games"
                      >
                        {heroPool.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <Divider />
                <List
                  dataSource={heroPool}
                  size="small"
                  renderItem={(item) => (
                    <List.Item>
                      <Space>
                        <span style={{ fontWeight: 'bold', width: 80 }}>{item.name}</span>
                        <span style={{ color: item.winRate >= 50 ? '#52c41a' : '#ff4d4f' }}>
                          胜率: {item.winRate}%
                        </span>
                        <span>场次: {item.games}</span>
                        <span>KDA: {item.kda}</span>
                      </Space>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card title="胜率趋势 (近14天)" className="game-card">
                <div style={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={winRateTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip formatter={(value) => [`${value}%`, '胜率']} />
                      <Bar dataKey="winRate" fill="#1890ff" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </Col>
          </Row>

          {/* 最近战绩 */}
          <Card title="最近战绩" className="game-card">
            <Table
              columns={matchColumns}
              dataSource={playerMatches}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => `共 ${total} 条记录`,
              }}
            />
          </Card>
        </Spin>
      )}
    </div>
  );
};

export default PlayerSearch;
