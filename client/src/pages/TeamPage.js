import React, { useState, useEffect } from 'react';
import { Row, Col, Card, List, Table, Tag, Statistic, Avatar, Divider, Button, Space, Spin, message, Tabs, Descriptions } from 'antd';
import { TeamOutlined, TrophyOutlined, UserOutlined, FireOutlined, StarOutlined, CalendarOutlined } from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { teamApi } from '../services/api';

const { TabPane } = Tabs;

const TeamPage = () => {
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [teamDetail, setTeamDetail] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamMatches, setTeamMatches] = useState([]);
  const [teamStats, setTeamStats] = useState(null);
  const [performanceTrend, setPerformanceTrend] = useState([]);
  const [loading, setLoading] = useState(false);

  // 模拟战队数据
  const mockTeams = [
    { id: 'team_1', name: 'BLG', fullName: 'Bilibili Gaming', region: 'CN', logo: null, rank: 1 },
    { id: 'team_2', name: 'JDG', fullName: 'JD Gaming', region: 'CN', logo: null, rank: 2 },
    { id: 'team_3', name: 'LNG', fullName: 'LNG Esports', region: 'CN', logo: null, rank: 3 },
    { id: 'team_4', name: 'WBG', fullName: 'Weibo Gaming', region: 'CN', logo: null, rank: 4 },
    { id: 'team_5', name: 'T1', fullName: 'T1 Esports', region: 'KR', logo: null, rank: 5 },
    { id: 'team_6', name: 'GEN', fullName: 'Gen.G Esports', region: 'KR', logo: null, rank: 6 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        setTeams(mockTeams);
      } catch (error) {
        message.error('获取战队列表失败');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const handleSelectTeam = async (team) => {
    setSelectedTeam(team);
    setLoading(true);
    
    try {
      // 模拟数据
      setTeamDetail({
        ...team,
        founded: '2017年',
        coach: '教练A',
        manager: '经理A',
        totalWins: 156,
        totalLosses: 87,
        winRate: 64.2,
        currentStreak: '5连胜',
        tournamentRank: 1,
        rating: 3250,
      });
      
      // 队员数据
      setTeamMembers([
        { id: 1, name: '选手A', role: '上单', realName: '张三', age: 20, nationality: '中国', kda: '3.2', games: 120 },
        { id: 2, name: '选手B', role: '打野', realName: '李四', age: 21, nationality: '中国', kda: '2.8', games: 118 },
        { id: 3, name: '选手C', role: '中单', realName: '王五', age: 22, nationality: '中国', kda: '3.5', games: 125 },
        { id: 4, name: '选手D', role: 'ADC', realName: '赵六', age: 19, nationality: '中国', kda: '4.1', games: 115 },
        { id: 5, name: '选手E', role: '辅助', realName: '钱七', age: 21, nationality: '中国', kda: '3.8', games: 122 },
        { id: 6, name: '选手F', role: '替补', realName: '孙八', age: 20, nationality: '韩国', kda: '2.5', games: 35 },
      ]);
      
      // 近期比赛
      setTeamMatches([
        { id: 1, opponent: 'JDG', result: '胜利', score: '2:1', date: '今天', tournament: 'LPL春季赛' },
        { id: 2, opponent: 'WBG', result: '胜利', score: '2:0', date: '昨天', tournament: 'LPL春季赛' },
        { id: 3, opponent: 'LNG', result: '胜利', score: '2:1', date: '前天', tournament: 'LPL春季赛' },
        { id: 4, opponent: 'TES', result: '失败', score: '1:2', date: '3天前', tournament: 'LPL春季赛' },
        { id: 5, opponent: 'RNG', result: '胜利', score: '2:0', date: '4天前', tournament: 'LPL春季赛' },
      ]);
      
      // 统计数据
      setTeamStats({
        avgGameTime: '28:45',
        avgKills: 15.8,
        avgDeaths: 8.2,
        avgAssists: 32.5,
        firstBloodRate: 62.3,
        dragonControl: 68.5,
        baronControl: 65.2,
        goldDiff: 1250,
      });
      
      // 表现趋势
      const days = 10;
      const trend = [];
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        trend.push({
          date: `${date.getMonth() + 1}/${date.getDate()}`,
          wins: Math.floor(Math.random() * 3) + 1,
          losses: Math.floor(Math.random() * 2),
          winRate: 45 + Math.random() * 20,
        });
      }
      setPerformanceTrend(trend);
      
    } catch (error) {
      message.error('获取战队详情失败');
    } finally {
      setLoading(false);
    }
  };

  const memberColumns = [
    {
      title: '选手',
      key: 'player',
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 'bold' }}>{record.name}</div>
            <div style={{ fontSize: 12, color: '#666' }}>{record.realName}</div>
          </div>
        </Space>
      ),
    },
    {
      title: '位置',
      dataIndex: 'role',
      key: 'role',
      render: (role) => <Tag color="blue">{role}</Tag>,
    },
    {
      title: '国籍',
      dataIndex: 'nationality',
      key: 'nationality',
    },
    {
      title: '年龄',
      dataIndex: 'age',
      key: 'age',
    },
    {
      title: '出场数',
      dataIndex: 'games',
      key: 'games',
    },
    {
      title: 'KDA',
      dataIndex: 'kda',
      key: 'kda',
      render: (kda) => <span style={{ fontWeight: 'bold', color: '#1890ff' }}>{kda}</span>,
    },
  ];

  const matchColumns = [
    {
      title: '对手',
      dataIndex: 'opponent',
      key: 'opponent',
      render: (text) => <span style={{ fontWeight: 'bold' }}>{text}</span>,
    },
    {
      title: '比分',
      dataIndex: 'score',
      key: 'score',
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      render: (text) => (
        <Tag color={text === '胜利' ? 'green' : 'red'}>{text}</Tag>
      ),
    },
    {
      title: '赛事',
      dataIndex: 'tournament',
      key: 'tournament',
    },
    {
      title: '时间',
      dataIndex: 'date',
      key: 'date',
    },
  ];

  return (
    <div>
      {/* 战队列表 */}
      {!selectedTeam && (
        <Card title="热门战队" className="game-card">
          <Spin spinning={loading}>
            <List
              grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 3, xl: 3, xxl: 3 }}
              dataSource={teams}
              renderItem={(item) => (
                <List.Item>
                  <Card
                    hoverable
                    className="game-card"
                    onClick={() => handleSelectTeam(item)}
                  >
                    <div style={{ textAlign: 'center' }}>
                      <Avatar size={80} icon={<TeamOutlined />} style={{ marginBottom: 16 }} />
                      <div style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>
                        {item.name}
                      </div>
                      <div style={{ color: '#666', marginBottom: 8 }}>
                        {item.fullName}
                      </div>
                      <Space>
                        <Tag color="blue">{item.region}</Tag>
                        <Tag color="gold">排名 #{item.rank}</Tag>
                      </Space>
                    </div>
                  </Card>
                </List.Item>
              )}
            />
          </Spin>
        </Card>
      )}

      {/* 战队详情 */}
      {selectedTeam && (
        <Spin spinning={loading}>
          {/* 返回按钮和战队概览 */}
          <Card 
            className="game-card" 
            style={{ marginBottom: 24 }}
            extra={
              <Button onClick={() => setSelectedTeam(null)}>
                返回列表
              </Button>
            }
          >
            <Row gutter={[32, 16]} align="middle">
              <Col>
                <Avatar size={100} icon={<TeamOutlined />} />
              </Col>
              <Col flex="auto">
                <div style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 8 }}>
                  {teamDetail?.name}
                  <Tag color="blue" style={{ marginLeft: 16, fontSize: 14 }}>
                    {teamDetail?.region}
                  </Tag>
                </div>
                <div style={{ fontSize: 16, color: '#666', marginBottom: 16 }}>
                  {teamDetail?.fullName}
                </div>
                <Space>
                  <Tag>成立于 {teamDetail?.founded}</Tag>
                  <Tag>教练: {teamDetail?.coach}</Tag>
                  <Tag>当前排名: #{teamDetail?.tournamentRank}</Tag>
                  <Tag color={teamDetail?.currentStreak?.includes('连胜') ? 'green' : 'red'}>
                    {teamDetail?.currentStreak}
                  </Tag>
                </Space>
              </Col>
            </Row>

            <Divider />

            <Row gutter={[32, 16]}>
              <Col xs={12} sm={6}>
                <Statistic
                  title="总胜场"
                  value={teamDetail?.totalWins || 0}
                  valueStyle={{ color: '#52c41a' }}
                  prefix={<TrophyOutlined />}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic
                  title="总负场"
                  value={teamDetail?.totalLosses || 0}
                  valueStyle={{ color: '#ff4d4f' }}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic
                  title="胜率"
                  value={teamDetail?.winRate || 0}
                  suffix="%"
                  valueStyle={{ color: teamDetail?.winRate >= 50 ? '#52c41a' : '#ff4d4f' }}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic
                  title="战队评分"
                  value={teamDetail?.rating || 0}
                  prefix={<StarOutlined />}
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Col>
            </Row>
          </Card>

          {/* 战队详情标签页 */}
          <Tabs defaultActiveKey="members">
            <TabPane tab="队员名单" key="members">
              <Card className="game-card">
                <Table
                  columns={memberColumns}
                  dataSource={teamMembers}
                  rowKey="id"
                  pagination={false}
                />
              </Card>
            </TabPane>

            <TabPane tab="近期战绩" key="matches">
              <Card className="game-card">
                <Table
                  columns={matchColumns}
                  dataSource={teamMatches}
                  rowKey="id"
                  pagination={{
                    pageSize: 10,
                    showTotal: (total) => `共 ${total} 场比赛`,
                  }}
                />
              </Card>
            </TabPane>

            <TabPane tab="数据统计" key="stats">
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                  <Card title="基础数据" className="game-card">
                    {teamStats && (
                      <Descriptions column={2} bordered>
                        <Descriptions.Item label="场均比赛时长">{teamStats.avgGameTime}</Descriptions.Item>
                        <Descriptions.Item label="场均击杀">{teamStats.avgKills}</Descriptions.Item>
                        <Descriptions.Item label="场均死亡">{teamStats.avgDeaths}</Descriptions.Item>
                        <Descriptions.Item label="场均助攻">{teamStats.avgAssists}</Descriptions.Item>
                        <Descriptions.Item label="一血率">{teamStats.firstBloodRate}%</Descriptions.Item>
                        <Descriptions.Item label="场均经济差">{teamStats.goldDiff.toLocaleString()}</Descriptions.Item>
                      </Descriptions>
                    )}
                  </Card>
                </Col>
                <Col xs={24} lg={12}>
                  <Card title="资源控制率" className="game-card">
                    {teamStats && (
                      <Descriptions column={1} bordered>
                        <Descriptions.Item label="小龙控制率">
                          <div className="win-rate-bar" style={{ '--win-rate': `${teamStats.dragonControl}%` }}>
                            <span className="win-rate-text">{teamStats.dragonControl}%</span>
                          </div>
                        </Descriptions.Item>
                        <Descriptions.Item label="大龙控制率">
                          <div className="win-rate-bar" style={{ '--win-rate': `${teamStats.baronControl}%` }}>
                            <span className="win-rate-text">{teamStats.baronControl}%</span>
                          </div>
                        </Descriptions.Item>
                      </Descriptions>
                    )}
                  </Card>
                </Col>
              </Row>
            </TabPane>

            <TabPane tab="表现趋势" key="trend">
              <Card className="game-card" title="近期表现趋势">
                <div style={{ height: 400 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performanceTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" domain={[0, 100]} />
                      <Tooltip />
                      <Legend />
                      <Bar yAxisId="left" dataKey="wins" fill="#52c41a" name="胜场" />
                      <Bar yAxisId="left" dataKey="losses" fill="#ff4d4f" name="负场" />
                      <Line yAxisId="right" type="monotone" dataKey="winRate" stroke="#1890ff" strokeWidth={2} name="胜率%" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </TabPane>
          </Tabs>
        </Spin>
      )}
    </div>
  );
};

export default TeamPage;
