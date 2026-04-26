import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Table, Tag, Avatar, Statistic, Divider, Button, Space, Spin, message, Tabs, Descriptions, List } from 'antd';
import { ArrowLeftOutlined, TrophyOutlined, ClockCircleOutlined, UserOutlined, FireOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { matchApi } from '../services/api';

const { TabPane } = Tabs;

const MatchDetail = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [matchDetail, setMatchDetail] = useState(null);
  const [matchStats, setMatchStats] = useState(null);
  const [teamBlue, setTeamBlue] = useState([]);
  const [teamRed, setTeamRed] = useState([]);
  const [timeline, setTimeline] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 模拟比赛详情
        setMatchDetail({
          id: matchId,
          gameMode: '排位赛',
          gameTime: '28:45',
          date: '2024-04-15 19:30',
          result: '胜利',
          winner: 'blue',
          map: '召唤师峡谷',
          patchVersion: '13.5',
        });

        // 蓝队数据
        setTeamBlue([
          {
            position: '上单',
            playerName: '玩家A',
            heroName: '英雄A',
            level: 16,
            kills: 5,
            deaths: 2,
            assists: 8,
            kda: '6.5',
            gold: 15800,
            cs: 245,
            damage: 28500,
            damageShare: 25.3,
            items: ['物品1', '物品2', '物品3', '物品4', '物品5', '物品6'],
            spells: ['召唤师技能1', '召唤师技能2'],
            isWin: true,
          },
          {
            position: '打野',
            playerName: '玩家B',
            heroName: '英雄B',
            level: 15,
            kills: 3,
            deaths: 3,
            assists: 12,
            kda: '5.0',
            gold: 13200,
            cs: 185,
            damage: 18500,
            damageShare: 16.5,
            items: ['物品1', '物品2', '物品3', '物品4', '物品5'],
            spells: ['召唤师技能1', '召唤师技能2'],
            isWin: true,
          },
          {
            position: '中单',
            playerName: '玩家C',
            heroName: '英雄C',
            level: 17,
            kills: 8,
            deaths: 1,
            assists: 6,
            kda: '14.0',
            gold: 18500,
            cs: 278,
            damage: 35200,
            damageShare: 31.2,
            items: ['物品1', '物品2', '物品3', '物品4', '物品5', '物品6'],
            spells: ['召唤师技能1', '召唤师技能2'],
            isWin: true,
          },
          {
            position: 'ADC',
            playerName: '玩家D',
            heroName: '英雄D',
            level: 16,
            kills: 6,
            deaths: 2,
            assists: 5,
            kda: '5.5',
            gold: 16200,
            cs: 295,
            damage: 24500,
            damageShare: 21.7,
            items: ['物品1', '物品2', '物品3', '物品4', '物品5', '物品6'],
            spells: ['召唤师技能1', '召唤师技能2'],
            isWin: true,
          },
          {
            position: '辅助',
            playerName: '玩家E',
            heroName: '英雄E',
            level: 14,
            kills: 1,
            deaths: 4,
            assists: 18,
            kda: '4.75',
            gold: 10500,
            cs: 45,
            damage: 6800,
            damageShare: 6.0,
            items: ['物品1', '物品2', '物品3', '物品4'],
            spells: ['召唤师技能1', '召唤师技能2'],
            isWin: true,
          },
        ]);

        // 红队数据
        setTeamRed([
          {
            position: '上单',
            playerName: '玩家F',
            heroName: '英雄F',
            level: 15,
            kills: 3,
            deaths: 4,
            assists: 5,
            kda: '2.0',
            gold: 12500,
            cs: 215,
            damage: 22500,
            damageShare: 22.3,
            items: ['物品1', '物品2', '物品3', '物品4', '物品5'],
            spells: ['召唤师技能1', '召唤师技能2'],
            isWin: false,
          },
          {
            position: '打野',
            playerName: '玩家G',
            heroName: '英雄G',
            level: 14,
            kills: 2,
            deaths: 5,
            assists: 8,
            kda: '2.0',
            gold: 10800,
            cs: 156,
            damage: 16200,
            damageShare: 16.0,
            items: ['物品1', '物品2', '物品3', '物品4'],
            spells: ['召唤师技能1', '召唤师技能2'],
            isWin: false,
          },
          {
            position: '中单',
            playerName: '玩家H',
            heroName: '英雄H',
            level: 16,
            kills: 5,
            deaths: 3,
            assists: 6,
            kda: '3.67',
            gold: 14800,
            cs: 256,
            damage: 28500,
            damageShare: 28.2,
            items: ['物品1', '物品2', '物品3', '物品4', '物品5', '物品6'],
            spells: ['召唤师技能1', '召唤师技能2'],
            isWin: false,
          },
          {
            position: 'ADC',
            playerName: '玩家I',
            heroName: '英雄I',
            level: 15,
            kills: 4,
            deaths: 4,
            assists: 4,
            kda: '2.0',
            gold: 13500,
            cs: 268,
            damage: 22800,
            damageShare: 22.5,
            items: ['物品1', '物品2', '物品3', '物品4', '物品5'],
            spells: ['召唤师技能1', '召唤师技能2'],
            isWin: false,
          },
          {
            position: '辅助',
            playerName: '玩家J',
            heroName: '英雄J',
            level: 13,
            kills: 1,
            deaths: 5,
            assists: 12,
            kda: '2.6',
            gold: 8500,
            cs: 32,
            damage: 6200,
            damageShare: 6.1,
            items: ['物品1', '物品2', '物品3'],
            spells: ['召唤师技能1', '召唤师技能2'],
            isWin: false,
          },
        ]);

        // 比赛统计
        setMatchStats({
          blue: {
            totalKills: 23,
            totalDeaths: 12,
            totalAssists: 49,
            totalGold: 74200,
            totalDamage: 113500,
            dragonKills: 3,
            baronKills: 1,
            towerKills: 8,
            firstBlood: true,
            firstTower: true,
            firstDragon: true,
            firstBaron: false,
          },
          red: {
            totalKills: 15,
            totalDeaths: 21,
            totalAssists: 35,
            totalGold: 60100,
            totalDamage: 96200,
            dragonKills: 1,
            baronKills: 0,
            towerKills: 3,
            firstBlood: false,
            firstTower: false,
            firstDragon: false,
            firstBaron: false,
          },
        });

        // 时间线
        setTimeline([
          { time: '2:30', event: '一血', team: 'blue', player: '玩家C' },
          { time: '5:15', event: '第一条小龙', team: 'blue', detail: '火龙' },
          { time: '8:45', event: '一塔', team: 'blue', lane: '中路' },
          { time: '12:30', event: '第二条小龙', team: 'blue', detail: '水龙' },
          { time: '15:20', event: '团战', team: 'blue', kills: 3 },
          { time: '18:45', event: '第三条小龙', team: 'red', detail: '土龙' },
          { time: '22:15', event: '大龙', team: 'blue' },
          { time: '25:30', event: '团战', team: 'blue', kills: 4 },
          { time: '28:45', event: '游戏结束', team: 'blue', result: '胜利' },
        ]);
        
      } catch (error) {
        message.error('获取比赛详情失败');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [matchId]);

  // 玩家数据列
  const playerColumns = (teamColor) => [
    {
      title: '位置',
      dataIndex: 'position',
      key: 'position',
      width: 80,
      render: (text) => <Tag color={teamColor === 'blue' ? 'blue' : 'red'}>{text}</Tag>,
    },
    {
      title: '英雄',
      key: 'hero',
      render: (_, record) => (
        <Space>
          <Avatar style={{ backgroundColor: teamColor === 'blue' ? '#1890ff' : '#ff4d4f' }}>
            {record.heroName[0]}
          </Avatar>
          <div>
            <div style={{ fontWeight: 'bold' }}>{record.heroName}</div>
            <div style={{ fontSize: 12, color: '#666' }}>Lv.{record.level}</div>
          </div>
        </Space>
      ),
    },
    {
      title: '玩家',
      dataIndex: 'playerName',
      key: 'playerName',
      render: (text, record) => (
        <Space>
          <UserOutlined />
          <span style={{ color: record.isWin ? '#52c41a' : '#ff4d4f', fontWeight: 'bold' }}>
            {text}
          </span>
        </Space>
      ),
    },
    {
      title: 'K/D/A',
      key: 'kda',
      render: (_, record) => (
        <div>
          <Space>
            <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{record.kills}</span>
            <span>/</span>
            <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>{record.deaths}</span>
            <span>/</span>
            <span style={{ color: '#1890ff', fontWeight: 'bold' }}>{record.assists}</span>
          </Space>
          <div style={{ fontSize: 12, color: '#666' }}>KDA: {record.kda}</div>
        </div>
      ),
    },
    {
      title: '经济',
      dataIndex: 'gold',
      key: 'gold',
      render: (value) => value.toLocaleString(),
    },
    {
      title: '补刀',
      dataIndex: 'cs',
      key: 'cs',
    },
    {
      title: '伤害',
      dataIndex: 'damage',
      key: 'damage',
      render: (value) => value.toLocaleString(),
    },
    {
      title: '伤害占比',
      dataIndex: 'damageShare',
      key: 'damageShare',
      render: (value) => (
        <div>
          <div className="win-rate-bar" style={{ '--win-rate': `${value}%` }}>
            <span className="win-rate-text">{value}%</span>
          </div>
        </div>
      ),
    },
    {
      title: '装备',
      dataIndex: 'items',
      key: 'items',
      render: (items) => (
        <Space size={2}>
          {items.map((item, idx) => (
            <Tag key={idx} size="small">{item}</Tag>
          ))}
        </Space>
      ),
    },
  ];

  // 伤害对比图表数据
  const damageChartData = [
    ...teamBlue.map(p => ({
      name: p.heroName,
      伤害: p.damage / 1000,
      团队: '蓝队',
    })),
    ...teamRed.map(p => ({
      name: p.heroName,
      伤害: p.damage / 1000,
      团队: '红队',
    })),
  ];

  // 雷达图数据
  const radarData = [
    { attribute: '击杀', blue: matchStats?.blue?.totalKills || 0, red: matchStats?.red?.totalKills || 0 },
    { attribute: '助攻', blue: matchStats?.blue?.totalAssists || 0, red: matchStats?.red?.totalAssists || 0 },
    { attribute: '经济', blue: (matchStats?.blue?.totalGold || 0) / 1000, red: (matchStats?.red?.totalGold || 0) / 1000 },
    { attribute: '伤害', blue: (matchStats?.blue?.totalDamage || 0) / 10000, red: (matchStats?.red?.totalDamage || 0) / 10000 },
    { attribute: '小龙', blue: matchStats?.blue?.dragonKills || 0, red: matchStats?.red?.dragonKills || 0 },
    { attribute: '防御塔', blue: matchStats?.blue?.towerKills || 0, red: matchStats?.red?.towerKills || 0 },
  ];

  return (
    <div>
      {/* 返回按钮 */}
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}
      >
        返回
      </Button>

      <Spin spinning={loading}>
        {/* 比赛概览 */}
        {matchDetail && (
          <Card className="game-card" style={{ marginBottom: 24 }}>
            <Row gutter={[32, 16]} align="middle">
              <Col xs={24} md={8} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: matchDetail.winner === 'blue' ? '#1890ff' : '#666' }}>
                  蓝队
                </div>
                <Tag color={matchDetail.winner === 'blue' ? 'green' : 'default'}>
                  {matchDetail.winner === 'blue' ? '胜利' : '失败'}
                </Tag>
                {matchStats && (
                  <div style={{ marginTop: 16 }}>
                    <div style={{ fontSize: 20, fontWeight: 'bold' }}>
                      <span style={{ color: '#52c41a' }}>{matchStats.blue.totalKills}</span>
                      <span style={{ margin: '0 8px' }}>/</span>
                      <span style={{ color: '#ff4d4f' }}>{matchStats.blue.totalDeaths}</span>
                      <span style={{ margin: '0 8px' }}>/</span>
                      <span style={{ color: '#1890ff' }}>{matchStats.blue.totalAssists}</span>
                    </div>
                  </div>
                )}
              </Col>

              <Col xs={24} md={8} style={{ textAlign: 'center' }}>
                <div>
                  <TrophyOutlined style={{ fontSize: 48, color: '#fa8c16', marginBottom: 8 }} />
                </div>
                <div style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 8 }}>
                  <Tag color={matchDetail.result === '胜利' ? 'green' : 'red'}>
                    {matchDetail.result}
                  </Tag>
                </div>
                <Space direction="vertical">
                  <Tag color="blue">{matchDetail.gameMode}</Tag>
                  <span><ClockCircleOutlined /> {matchDetail.gameTime}</span>
                  <span>{matchDetail.date}</span>
                  <Tag>版本: {matchDetail.patchVersion}</Tag>
                </Space>
              </Col>

              <Col xs={24} md={8} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: matchDetail.winner === 'red' ? '#ff4d4f' : '#666' }}>
                  红队
                </div>
                <Tag color={matchDetail.winner === 'red' ? 'green' : 'default'}>
                  {matchDetail.winner === 'red' ? '胜利' : '失败'}
                </Tag>
                {matchStats && (
                  <div style={{ marginTop: 16 }}>
                    <div style={{ fontSize: 20, fontWeight: 'bold' }}>
                      <span style={{ color: '#52c41a' }}>{matchStats.red.totalKills}</span>
                      <span style={{ margin: '0 8px' }}>/</span>
                      <span style={{ color: '#ff4d4f' }}>{matchStats.red.totalDeaths}</span>
                      <span style={{ margin: '0 8px' }}>/</span>
                      <span style={{ color: '#1890ff' }}>{matchStats.red.totalAssists}</span>
                    </div>
                  </div>
                )}
              </Col>
            </Row>

            <Divider />

            {/* 团队统计 */}
            {matchStats && (
              <Row gutter={[32, 16]}>
                <Col xs={12} md={4}>
                  <Statistic
                    title="小龙控制"
                    value={matchStats.blue.dragonKills}
                    suffix={`/ ${matchStats.blue.dragonKills + matchStats.red.dragonKills}`}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Col>
                <Col xs={12} md={4}>
                  <Statistic
                    title="大龙控制"
                    value={matchStats.blue.baronKills}
                    suffix={`/ ${matchStats.blue.baronKills + matchStats.red.baronKills}`}
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Col>
                <Col xs={12} md={4}>
                  <Statistic
                    title="防御塔"
                    value={matchStats.blue.towerKills}
                    suffix={`/ ${matchStats.blue.towerKills + matchStats.red.towerKills}`}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                </Col>
                <Col xs={12} md={4}>
                  <Statistic
                    title="总经济"
                    value={(matchStats.blue.totalGold / 1000).toFixed(1)}
                    suffix="k"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Col>
                <Col xs={12} md={4}>
                  <Statistic
                    title="总伤害"
                    value={(matchStats.blue.totalDamage / 1000).toFixed(1)}
                    suffix="k"
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                </Col>
                <Col xs={12} md={4}>
                  <Statistic
                    title="一血"
                    value={matchStats.blue.firstBlood ? '蓝队' : '红队'}
                    valueStyle={{ color: matchStats.blue.firstBlood ? '#1890ff' : '#ff4d4f' }}
                  />
                </Col>
              </Row>
            )}
          </Card>
        )}

        {/* 详细标签页 */}
        <Tabs defaultActiveKey="scoreboard">
          <TabPane tab="记分板" key="scoreboard">
            {/* 蓝队 */}
            <Card 
              title={<Tag color="blue">蓝队</Tag>} 
              className="game-card" 
              style={{ marginBottom: 16 }}
            >
              <Table
                columns={playerColumns('blue')}
                dataSource={teamBlue}
                rowKey="playerName"
                pagination={false}
                scroll={{ x: 1200 }}
              />
            </Card>

            {/* 红队 */}
            <Card 
              title={<Tag color="red">红队</Tag>} 
              className="game-card"
            >
              <Table
                columns={playerColumns('red')}
                dataSource={teamRed}
                rowKey="playerName"
                pagination={false}
                scroll={{ x: 1200 }}
              />
            </Card>
          </TabPane>

          <TabPane tab="数据对比" key="stats">
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={12}>
                <Card title="伤害输出对比" className="game-card">
                  <div style={{ height: 350 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={damageChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis label={{ value: '伤害 (k)', angle: -90, position: 'insideLeft' }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="伤害" fill={(entry) => entry.团队 === '蓝队' ? '#1890ff' : '#ff4d4f'} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </Col>

              <Col xs={24} lg={12}>
                <Card title="团队数据雷达图" className="game-card">
                  <div style={{ height: 350 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="attribute" />
                        <PolarRadiusAxis />
                        <Radar name="蓝队" dataKey="blue" stroke="#1890ff" fill="#1890ff" fillOpacity={0.3} />
                        <Radar name="红队" dataKey="red" stroke="#ff4d4f" fill="#ff4d4f" fillOpacity={0.3} />
                        <Legend />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </Col>
            </Row>
          </TabPane>

          <TabPane tab="时间线" key="timeline">
            <Card title="比赛时间线" className="game-card">
              <List
                dataSource={timeline}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <div style={{
                          width: 60,
                          textAlign: 'center',
                          fontWeight: 'bold',
                          color: item.team === 'blue' ? '#1890ff' : '#ff4d4f'
                        }}>
                          {item.time}
                        </div>
                      }
                      title={
                        <Space>
                          <Tag color={item.team === 'blue' ? 'blue' : 'red'}>
                            {item.team === 'blue' ? '蓝队' : '红队'}
                          </Tag>
                          <span style={{ fontWeight: 'bold', fontSize: 16 }}>{item.event}</span>
                          {item.player && <span>玩家: {item.player}</span>}
                        </Space>
                      }
                      description={
                        <Space>
                          {item.detail && <span>详情: {item.detail}</span>}
                          {item.lane && <span>线路: {item.lane}</span>}
                          {item.kills && <span>击杀: {item.kills}</span>}
                          {item.result && (
                            <Tag color={item.result === '胜利' ? 'green' : 'red'}>
                              {item.result}
                            </Tag>
                          )}
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          </TabPane>
        </Tabs>
      </Spin>
    </div>
  );
};

export default MatchDetail;
