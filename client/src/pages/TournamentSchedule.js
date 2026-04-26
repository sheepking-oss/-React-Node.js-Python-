import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Select, Table, Tag, Statistic, Divider, Button, Space, Spin, message, Tabs, Timeline } from 'antd';
import { TrophyOutlined, ClockCircleOutlined, TeamOutlined, FireOutlined } from '@ant-design/icons';
import { tournamentApi } from '../services/api';

const { Option } = Select;
const { TabPane } = Tabs;

const TournamentSchedule = () => {
  const [selectedTournament, setSelectedTournament] = useState('lpl_spring_2024');
  const [tournaments, setTournaments] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [standings, setStandings] = useState([]);
  const [tournamentDetail, setTournamentDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  // 模拟赛事数据
  const mockTournaments = [
    { id: 'lpl_spring_2024', name: 'LPL 2024 春季赛', region: 'CN', status: 'ongoing' },
    { id: 'lck_spring_2024', name: 'LCK 2024 春季赛', region: 'KR', status: 'ongoing' },
    { id: 'msi_2024', name: 'MSI 2024 季中冠军赛', region: 'global', status: 'upcoming' },
    { id: 'worlds_2023', name: 'S13 全球总决赛', region: 'global', status: 'finished' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        setTournaments(mockTournaments);
        
        // 赛事详情
        setTournamentDetail({
          name: 'LPL 2024 春季赛',
          startDate: '2024-01-15',
          endDate: '2024-04-20',
          totalTeams: 17,
          totalMatches: 272,
          status: '进行中',
          prizePool: '￥2,000,000',
        });
        
        // 赛程数据
        setSchedule([
          {
            id: 1,
            team1: 'EDG',
            team2: 'RNG',
            time: '今天 19:00',
            date: '2024-04-15',
            status: 'upcoming',
            score1: null,
            score2: null,
          },
          {
            id: 2,
            team1: 'BLG',
            team2: 'JDG',
            time: '今天 17:00',
            date: '2024-04-15',
            status: 'live',
            score1: 1,
            score2: 1,
          },
          {
            id: 3,
            team1: 'WE',
            team2: 'LGD',
            time: '昨天 19:00',
            date: '2024-04-14',
            status: 'finished',
            score1: 2,
            score2: 1,
          },
          {
            id: 4,
            team1: 'TES',
            team2: 'WBG',
            time: '昨天 17:00',
            date: '2024-04-14',
            status: 'finished',
            score1: 1,
            score2: 2,
          },
          {
            id: 5,
            team1: 'FPX',
            team2: 'NIP',
            time: '前天 19:00',
            date: '2024-04-13',
            status: 'finished',
            score1: 2,
            score2: 0,
          },
        ]);
        
        // 积分榜数据
        setStandings([
          { rank: 1, team: 'BLG', wins: 14, losses: 2, winRate: 87.5, scoreDiff: 25, streak: '5连胜' },
          { rank: 2, team: 'JDG', wins: 13, losses: 3, winRate: 81.3, scoreDiff: 22, streak: '3连胜' },
          { rank: 3, team: 'LNG', wins: 12, losses: 4, winRate: 75.0, scoreDiff: 18, streak: '2连胜' },
          { rank: 4, team: 'WBG', wins: 11, losses: 5, winRate: 68.8, scoreDiff: 15, streak: '1败' },
          { rank: 5, team: 'TES', wins: 10, losses: 6, winRate: 62.5, scoreDiff: 12, streak: '1败' },
          { rank: 6, team: 'BLG', wins: 9, losses: 7, winRate: 56.3, scoreDiff: 8, streak: '2连胜' },
          { rank: 7, team: 'RNG', wins: 8, losses: 8, winRate: 50.0, scoreDiff: 5, streak: '1胜' },
          { rank: 8, team: 'WE', wins: 7, losses: 9, winRate: 43.8, scoreDiff: 2, streak: '1胜' },
        ]);
        
      } catch (error) {
        message.error('获取赛事数据失败');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [selectedTournament]);

  const scheduleColumns = [
    {
      title: '比赛时间',
      dataIndex: 'time',
      key: 'time',
      render: (text, record) => (
        <Space>
          <ClockCircleOutlined />
          <span>{text}</span>
          {record.status === 'live' && <Tag color="red" icon={<FireOutlined />}>直播中</Tag>}
        </Space>
      ),
    },
    {
      title: '对阵双方',
      key: 'match',
      render: (_, record) => (
        <Space>
          <span style={{ 
            fontWeight: 'bold',
            color: record.status === 'finished' && record.score1 > record.score2 ? '#52c41a' : '#000'
          }}>
            {record.team1}
          </span>
          <Tag>{record.status === 'finished' ? `${record.score1} : ${record.score2}` : 'VS'}</Tag>
          <span style={{ 
            fontWeight: 'bold',
            color: record.status === 'finished' && record.score2 > record.score1 ? '#52c41a' : '#000'
          }}>
            {record.team2}
          </span>
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const statusMap = {
          upcoming: { color: 'blue', text: '即将开始' },
          live: { color: 'red', text: '进行中' },
          finished: { color: 'gray', text: '已结束' },
        };
        return <Tag color={statusMap[status].color}>{statusMap[status].text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          {record.status === 'live' && (
            <Button type="primary" size="small">观看直播</Button>
          )}
          {record.status === 'finished' && (
            <Button type="link" size="small">查看回放</Button>
          )}
          <Button type="link" size="small">详情</Button>
        </Space>
      ),
    },
  ];

  const standingsColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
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
      dataIndex: 'team',
      key: 'team',
      render: (text) => <span style={{ fontWeight: 'bold' }}>{text}</span>,
    },
    {
      title: '胜/负',
      key: 'record',
      render: (_, record) => (
        <span>
          <span style={{ color: '#52c41a' }}>{record.wins}</span>
          <span> / </span>
          <span style={{ color: '#ff4d4f' }}>{record.losses}</span>
        </span>
      ),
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
      title: '净胜分',
      dataIndex: 'scoreDiff',
      key: 'scoreDiff',
      render: (value) => (
        <span style={{ color: value > 0 ? '#52c41a' : value < 0 ? '#ff4d4f' : '#666' }}>
          {value > 0 ? `+${value}` : value}
        </span>
      ),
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

  return (
    <div>
      {/* 赛事选择 */}
      <Card className="game-card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 16, fontWeight: 'bold' }}>选择赛事：</span>
          <Select
            value={selectedTournament}
            onChange={setSelectedTournament}
            style={{ width: 300 }}
            size="large"
          >
            {tournaments.map(t => (
              <Option key={t.id} value={t.id}>
                <Space>
                  <span>{t.name}</span>
                  <Tag color={
                    t.status === 'ongoing' ? 'green' : 
                    t.status === 'upcoming' ? 'blue' : 'gray'
                  }>
                    {t.status === 'ongoing' ? '进行中' : 
                     t.status === 'upcoming' ? '即将开始' : '已结束'}
                  </Tag>
                </Space>
              </Option>
            ))}
          </Select>
        </div>
      </Card>

      <Spin spinning={loading}>
        {/* 赛事概览 */}
        {tournamentDetail && (
          <Card className="game-card" style={{ marginBottom: 24 }}>
            <Row gutter={[32, 16]}>
              <Col xs={12} sm={6}>
                <Statistic
                  title="参赛战队"
                  value={tournamentDetail.totalTeams}
                  prefix={<TeamOutlined />}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic
                  title="总场次"
                  value={tournamentDetail.totalMatches}
                  prefix={<TrophyOutlined />}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic
                  title="赛事状态"
                  value={tournamentDetail.status}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic
                  title="奖池"
                  value={tournamentDetail.prizePool}
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Col>
            </Row>
          </Card>
        )}

        {/* 主要内容标签页 */}
        <Tabs defaultActiveKey="schedule">
          <TabPane tab="赛程安排" key="schedule">
            <Card className="game-card">
              <Table
                columns={scheduleColumns}
                dataSource={schedule}
                rowKey="id"
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (total) => `共 ${total} 场比赛`,
                }}
              />
            </Card>
          </TabPane>

          <TabPane tab="积分榜" key="standings">
            <Card className="game-card">
              <Table
                columns={standingsColumns}
                dataSource={standings}
                rowKey="rank"
                pagination={false}
              />
            </Card>
          </TabPane>

          <TabPane tab="赛事时间线" key="timeline">
            <Card className="game-card">
              <Timeline mode="left">
                <Timeline.Item color="green">
                  <p style={{ fontWeight: 'bold' }}>2024-01-15</p>
                  <p>常规赛开始</p>
                </Timeline.Item>
                <Timeline.Item color="blue">
                  <p style={{ fontWeight: 'bold' }}>2024-03-10</p>
                  <p>常规赛结束</p>
                </Timeline.Item>
                <Timeline.Item color="green" dot={<FireOutlined />}>
                  <p style={{ fontWeight: 'bold' }}>2024-03-15 ~ 2024-04-20</p>
                  <p>季后赛进行中</p>
                </Timeline.Item>
                <Timeline.Item color="gray">
                  <p style={{ fontWeight: 'bold' }}>2024-04-20</p>
                  <p>总决赛</p>
                </Timeline.Item>
              </Timeline>
            </Card>
          </TabPane>
        </Tabs>
      </Spin>
    </div>
  );
};

export default TournamentSchedule;
