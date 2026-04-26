import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Input, Select, Button, Card, List, Avatar, Tag, Statistic, Row, Col, Space, 
  Divider, Table, Spin, message, Modal, Alert, Tooltip, Radio, Typography, Empty
} from 'antd';
import { 
  SearchOutlined, UserOutlined, TrophyOutlined, FireOutlined, StarOutlined, 
  ClockCircleOutlined, WarningOutlined, CheckCircleOutlined, IdcardOutlined,
  QuestionCircleOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { playerApi, authApi } from '../services/api';

const { Search } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

/**
 * 前端输入标准化处理
 * 与后端保持一致
 */
const normalizeGameId = (value) => {
  if (!value || typeof value !== 'string') return value;
  
  let normalized = value.trim();
  // 移除多余空格
  normalized = normalized.replace(/\s+/g, ' ');
  // 全角转半角
  normalized = normalized.replace(/[\uFF01-\uFF5E]/g, (char) => {
    return String.fromCharCode(char.charCodeAt(0) - 0xFEE0);
  });
  return normalized;
};

/**
 * 检测输入是否为唯一ID格式
 */
const isPlayerIdFormat = (value) => {
  if (!value) return false;
  const trimmed = value.trim();
  
  // PUUID 格式 (UUID)
  const puuidPattern = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  // 内部 ID 格式
  const internalIdPattern = /^player_[a-zA-Z0-9_]+$/;
  // 简单ID格式
  const simpleIdPattern = /^[a-zA-Z0-9_\-]{8,64}$/;
  
  return puuidPattern.test(trimmed) || internalIdPattern.test(trimmed) || simpleIdPattern.test(trimmed);
};

/**
 * 匹配状态对应的样式和文案
 */
const MATCH_STATUS_CONFIG = {
  EXACT: {
    color: 'success',
    icon: <CheckCircleOutlined />,
    text: '精确匹配',
    description: '已找到完全匹配的玩家',
    needConfirm: false,
  },
  POTENTIAL: {
    color: 'warning',
    icon: <InfoCircleOutlined />,
    text: '潜在匹配',
    description: '存在大小写差异，请确认是否为目标玩家',
    needConfirm: true,
  },
  SUSPICIOUS: {
    color: 'error',
    icon: <WarningOutlined />,
    text: '可疑匹配',
    description: '找到高度相似但不完全相同的玩家，存在误关联风险',
    needConfirm: true,
    isBlocked: true,
  },
  REGION_MISMATCH: {
    color: 'warning',
    icon: <InfoCircleOutlined />,
    text: '地区不匹配',
    description: '该玩家属于其他地区，请切换地区后重试',
    needConfirm: false,
  },
  NO_MATCH: {
    color: 'default',
    icon: <QuestionCircleOutlined />,
    text: '未找到',
    description: '未找到匹配的玩家',
    needConfirm: false,
  },
};

const PlayerSearch = () => {
  const navigate = useNavigate();
  
  // 搜索相关状态
  const [searchValue, setSearchValue] = useState('');
  const [normalizedSearchValue, setNormalizedSearchValue] = useState('');
  const [searchType, setSearchType] = useState('auto'); // auto, name, id
  const [region, setRegion] = useState('cn');
  const [loading, setLoading] = useState(false);
  
  // 搜索结果相关状态
  const [searchResults, setSearchResults] = useState([]);
  const [matchStatus, setMatchStatus] = useState(null);
  const [searchWarning, setSearchWarning] = useState(null);
  const [searchMessage, setSearchMessage] = useState(null);
  const [similarMatches, setSimilarMatches] = useState([]);
  const [searchMethod, setSearchMethod] = useState(null);
  
  // 确认对话框状态
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [playerToConfirm, setPlayerToConfirm] = useState(null);
  
  // 玩家详情相关状态
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [playerDetail, setPlayerDetail] = useState(null);
  const [playerMatches, setPlayerMatches] = useState([]);
  const [heroPool, setHeroPool] = useState([]);
  const [winRateTrend, setWinRateTrend] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  
  // 地区选项
  const regionOptions = [
    { value: 'cn', label: '中国大陆' },
    { value: 'kr', label: '韩国' },
    { value: 'na', label: '北美' },
    { value: 'eu', label: '欧洲' },
    { value: 'tw', label: '台湾' },
    { value: 'jp', label: '日本' },
  ];
  
  // 搜索类型选项
  const searchTypeOptions = [
    { value: 'auto', label: '自动检测' },
    { value: 'name', label: '按名称搜索' },
    { value: 'id', label: '按唯一ID搜索' },
  ];
  
  // 英雄池图表颜色
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];
  
  /**
   * 处理搜索值变化
   */
  const handleSearchValueChange = (e) => {
    const value = e.target.value;
    setSearchValue(value);
    
    // 实时检测输入类型
    const normalized = normalizeGameId(value);
    setNormalizedSearchValue(normalized);
    
    if (searchType === 'auto') {
      if (isPlayerIdFormat(value)) {
        // 检测到ID格式
      }
    }
  };
  
  /**
   * 搜索玩家
   */
  const handleSearch = async () => {
    if (!searchValue.trim()) {
      message.warning('请输入玩家名称或唯一ID');
      return;
    }
    
    // 重置搜索结果状态
    setSearchResults([]);
    setMatchStatus(null);
    setSearchWarning(null);
    setSearchMessage(null);
    setSimilarMatches([]);
    setSelectedPlayer(null);
    setPlayerDetail(null);
    
    // 输入标准化（与后端同步）
    const normalized = normalizeGameId(searchValue);
    
    setLoading(true);
    
    try {
      let result;
      
      // 检测搜索类型
      const isIdSearch = searchType === 'id' || (searchType === 'auto' && isPlayerIdFormat(searchValue));
      
      if (isIdSearch) {
        // 使用唯一ID搜索
        result = await playerApi.searchPlayer(null, region, searchValue.trim());
      } else {
        // 使用名称搜索
        result = await playerApi.searchPlayer(normalized, region);
      }
      
      setSearchMethod(result.searchMethod || (isIdSearch ? 'ID' : 'NAME'));
      
      // 根据匹配类型处理
      const matchType = result.matchType || 'NO_MATCH';
      setMatchStatus(matchType);
      setSearchMessage(result.message);
      
      const statusConfig = MATCH_STATUS_CONFIG[matchType] || MATCH_STATUS_CONFIG.NO_MATCH;
      
      // 处理不同匹配类型
      switch (matchType) {
        case 'EXACT':
          // 完全匹配：直接显示结果
          setSearchResults(result.data || []);
          if (result.data && result.data.length === 1) {
            // 如果只有一个结果，自动选中？
            // 不自动选中，让用户明确确认
          }
          break;
          
        case 'POTENTIAL':
          // 潜在匹配（大小写不同）：显示结果并标记警告
          setSearchResults(result.data || []);
          setSearchWarning(result.warning);
          break;
          
        case 'SUSPICIOUS':
          // 可疑匹配：不直接显示结果，只显示警告
          setSearchWarning(result.warning);
          if (result.similarMatches && result.similarMatches.length > 0) {
            setSimilarMatches(result.similarMatches);
          }
          break;
          
        case 'REGION_MISMATCH':
          // 地区不匹配
          setSearchWarning(result.message);
          if (result.suggestedRegion) {
            // 可以提示用户切换地区
          }
          break;
          
        case 'NO_MATCH':
        default:
          setSearchResults([]);
          break;
      }
      
      // 显示反馈
      if (matchType === 'SUSPICIOUS') {
        message.warning('找到高度相似的玩家，但存在误关联风险');
      } else if (matchType === 'NO_MATCH') {
        message.info('未找到匹配的玩家');
      } else if (result.data && result.data.length > 0) {
        message.success(`找到 ${result.data.length} 个结果`);
      }
      
    } catch (error) {
      console.error('搜索失败:', error);
      message.error(error.message || '搜索失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * 选择玩家（可能需要确认）
   */
  const handleSelectPlayer = (player) => {
    const statusConfig = MATCH_STATUS_CONFIG[matchStatus];
    
    if (statusConfig?.needConfirm) {
      // 需要确认
      setPlayerToConfirm(player);
      setConfirmModalVisible(true);
    } else {
      // 直接选择
      selectPlayerWithConfirm(player);
    }
  };
  
  /**
   * 确认选择玩家
   */
  const confirmSelectPlayer = () => {
    if (playerToConfirm) {
      selectPlayerWithConfirm(playerToConfirm);
    }
    setConfirmModalVisible(false);
    setPlayerToConfirm(null);
  };
  
  /**
   * 实际选择玩家并获取详情
   */
  const selectPlayerWithConfirm = async (player) => {
    setSelectedPlayer(player);
    setDetailLoading(true);
    
    try {
      // 调用API获取玩家详情
      const [detailRes, matchesRes, heroPoolRes, trendRes] = await Promise.all([
        playerApi.getPlayerDetail(player.id),
        playerApi.getPlayerMatches(player.id),
        playerApi.getPlayerHeroPool(player.id),
        playerApi.getPlayerWinRateTrend(player.id),
      ]);
      
      setPlayerDetail(detailRes.data);
      setPlayerMatches(matchesRes.data || []);
      setHeroPool(heroPoolRes.data || []);
      setWinRateTrend(trendRes.data || []);
      
    } catch (error) {
      console.error('获取玩家详情失败:', error);
      message.error('获取玩家详情失败');
      
      // 模拟数据作为降级方案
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
          { id: 'match_1', heroName: '英雄A', result: '胜利', kda: '5/2/8', gameTime: '23:45', gameMode: '排位赛', date: '2小时前', isWin: true },
          { id: 'match_2', heroName: '英雄B', result: '胜利', kda: '8/3/12', gameTime: '28:12', gameMode: '排位赛', date: '4小时前', isWin: true },
          { id: 'match_3', heroName: '英雄C', result: '失败', kda: '2/5/4', gameTime: '35:20', gameMode: '排位赛', date: '6小时前', isWin: false },
        ]);
        
        // 模拟英雄池数据
        setHeroPool([
          { name: '英雄A', games: 156, winRate: 54.2, kda: '3.5' },
          { name: '英雄B', games: 128, winRate: 51.6, kda: '2.8' },
          { name: '英雄C', games: 95, winRate: 48.9, kda: '2.5' },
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
      }, 500);
    } finally {
      setDetailLoading(false);
    }
  };
  
  /**
   * 收藏玩家
   */
  const handleFavoritePlayer = async () => {
    try {
      message.success('已添加到收藏');
    } catch (error) {
      message.error('收藏失败');
    }
  };
  
  /**
   * 查看比赛详情
   */
  const handleViewMatch = (matchId) => {
    navigate(`/match-detail/${matchId}`);
  };
  
  /**
   * 返回搜索
   */
  const handleBackToSearch = () => {
    setSelectedPlayer(null);
    setPlayerDetail(null);
  };
  
  /**
   * 战绩表格列
   */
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
    { title: 'KDA', dataIndex: 'kda', key: 'kda' },
    { title: '游戏时长', dataIndex: 'gameTime', key: 'gameTime' },
    { title: '模式', dataIndex: 'gameMode', key: 'gameMode' },
    { title: '时间', dataIndex: 'date', key: 'date' },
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
  
  /**
   * 渲染搜索状态提示
   */
  const renderMatchStatus = () => {
    if (!matchStatus) return null;
    
    const config = MATCH_STATUS_CONFIG[matchStatus];
    if (!config) return null;
    
    return (
      <Alert
        icon={config.icon}
        message={
          <Space>
            <Tag color={config.color}>{config.text}</Tag>
            <span>{config.description}</span>
          </Space>
        }
        description={searchWarning || searchMessage}
        type={config.color === 'error' ? 'error' : config.color === 'warning' ? 'warning' : 'info'}
        showIcon
        style={{ marginBottom: 16 }}
      />
    );
  };
  
  /**
   * 渲染相似玩家列表（仅供参考）
   */
  const renderSimilarMatches = () => {
    if (!similarMatches || similarMatches.length === 0) return null;
    
    return (
      <Card title={<Space><WarningOutlined style={{ color: '#faad14' }} />仅供参考的相似玩家（存在误关联风险）</Space>} style={{ marginBottom: 16 }}>
        <List
          dataSource={similarMatches}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                avatar={<Avatar icon={<UserOutlined />} />}
                title={
                  <Space>
                    <span>{item.name}</span>
                    <Tag color="blue">{item.region?.toUpperCase()}</Tag>
                    <Tag>{item.rank}</Tag>
                    <Tag color="orange">相似度: {(item.similarity * 100).toFixed(1)}%</Tag>
                  </Space>
                }
                description={
                  <Text type="warning" style={{ fontSize: 12 }}>
                    <WarningOutlined /> {item.warning}
                  </Text>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    );
  };

  return (
    <div>
      {/* 确认对话框 */}
      <Modal
        title="确认玩家身份"
        open={confirmModalVisible}
        onOk={confirmSelectPlayer}
        onCancel={() => setConfirmModalVisible(false)}
        okText="确认查看"
        cancelText="取消"
        okButtonProps={{ type: 'primary', danger: matchStatus === 'SUSPICIOUS' }}
      >
        {playerToConfirm && (
          <div>
            <Alert
              message="请确认是否为目标玩家"
              description={
                <div>
                  <p><strong>搜索词：</strong>{searchValue}</p>
                  <p><strong>找到的玩家：</strong>{playerToConfirm.name}</p>
                  <p><strong>地区：</strong>{playerToConfirm.region?.toUpperCase()}</p>
                  <p><strong>段位：</strong>{playerToConfirm.rank}</p>
                  {matchStatus === 'SUSPICIOUS' && (
                    <p style={{ color: '#ff4d4f', marginTop: 8 }}>
                      <WarningOutlined /> 警告：此玩家与搜索词高度相似但不完全相同，可能导致误关联他人数据！
                    </p>
                  )}
                </div>
              }
              type={matchStatus === 'SUSPICIOUS' ? 'error' : 'warning'}
              showIcon
            />
          </div>
        )}
      </Modal>

      {/* 搜索区域 */}
      <Card className="game-card" style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Text strong>搜索模式：</Text>
            <Radio.Group value={searchType} onChange={(e) => setSearchType(e.target.value)}>
              {searchTypeOptions.map(opt => (
                <Radio.Button key={opt.value} value={opt.value}>
                  {opt.value === 'id' ? <IdcardOutlined /> : opt.value === 'name' ? <UserOutlined /> : null}
                  {' '}{opt.label}
                </Radio.Button>
              ))}
            </Radio.Group>
            <Tooltip title="使用唯一ID搜索是最精确的方式，完全避免同名误关联">
              <QuestionCircleOutlined style={{ color: '#1890ff' }} />
            </Tooltip>
          </Space>
        </div>
        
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
            placeholder={searchType === 'id' ? '输入玩家唯一ID (如: player_001 或 UUID格式)' : '输入玩家名称进行搜索...'}
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            value={searchValue}
            onChange={handleSearchValueChange}
            onSearch={handleSearch}
            style={{ flex: 1 }}
          />
        </div>
        
        {normalizedSearchValue && normalizedSearchValue !== searchValue && (
          <div style={{ marginTop: 12, textAlign: 'center' }}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              <InfoCircleOutlined /> 输入已标准化处理："{normalizedSearchValue}"
            </Text>
          </div>
        )}
      </Card>

      {/* 搜索结果区域 */}
      {matchStatus && !selectedPlayer && (
        <>
          {renderMatchStatus()}
          
          {searchResults.length > 0 && (
            <Card 
              title={
                <Space>
                  <SearchOutlined />
                  搜索结果 ({searchResults.length}个)
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    (搜索方式: {searchMethod === 'ID' ? '唯一ID' : '名称'})
                  </Text>
                </Space>
              } 
              className="game-card"
            >
              <Spin spinning={loading}>
                <List
                  dataSource={searchResults}
                  renderItem={(item) => (
                    <List.Item
                      actions={[
                        <Tooltip title={matchStatus === 'POTENTIAL' ? '此玩家名称与搜索词大小写不同，请确认后查看' : '查看该玩家详情'}>
                          <Button 
                            type={matchStatus === 'POTENTIAL' ? 'default' : 'primary'}
                            onClick={() => handleSelectPlayer(item)}
                            icon={matchStatus === 'POTENTIAL' ? <QuestionCircleOutlined /> : null}
                          >
                            查看详情
                          </Button>
                        </Tooltip>
                      ]}
                    >
                      <List.Item.Meta
                        avatar={<Avatar size={64} icon={<UserOutlined />} />}
                        title={
                          <Space>
                            <span style={{ fontSize: 18, fontWeight: 'bold' }}>{item.name}</span>
                            <Tag color="blue">{item.region?.toUpperCase()}</Tag>
                            <Tag color="gold">{item.rank}</Tag>
                            {item.matchAnalysis && item.matchAnalysis.warning && (
                              <Tag color="orange">
                                <WarningOutlined /> 存在差异
                              </Tag>
                            )}
                          </Space>
                        }
                        description={
                          <Space>
                            <span>等级: {item.level}</span>
                            <span>段位分: {item.rating}</span>
                            <span>最后在线: {item.lastOnline}</span>
                            {item.matchAnalysis && (
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                相似度: {(item.matchAnalysis.similarity * 100).toFixed(1)}%
                              </Text>
                            )}
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              </Spin>
            </Card>
          )}
          
          {renderSimilarMatches()}
          
          {matchStatus === 'NO_MATCH' && searchResults.length === 0 && similarMatches.length === 0 && (
            <Card className="game-card">
              <Empty 
                description={
                  <div>
                    <p>未找到匹配的玩家</p>
                    <Text type="secondary">
                      建议：<br/>
                      1. 检查名称拼写是否正确<br/>
                      2. 尝试使用玩家唯一ID搜索（最精确）<br/>
                      3. 确认选择了正确的地区
                    </Text>
                  </div>
                }
              />
            </Card>
          )}
        </>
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
                <Button onClick={handleBackToSearch}>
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
                <Row gutter={[16, 8]}>
                  <Col>
                    <div style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 8 }}>
                      {selectedPlayer.name}
                      <Tag color="blue" style={{ marginLeft: 8 }}>
                        {selectedPlayer.rank}
                      </Tag>
                      {selectedPlayer.id && (
                        <Tooltip title="唯一ID（用于精确搜索）">
                          <Tag color="purple" style={{ marginLeft: 8 }}>
                            <IdcardOutlined /> ID
                          </Tag>
                        </Tooltip>
                      )}
                    </div>
                    <Space>
                      <Tag>等级: {selectedPlayer.level}</Tag>
                      <Tag>段位分: {selectedPlayer.rating}</Tag>
                      <Tag>主位置: {playerDetail?.favoriteRole}</Tag>
                      <Tag color="blue">{selectedPlayer.region?.toUpperCase()}</Tag>
                    </Space>
                    {selectedPlayer.puuid && (
                      <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                        <Text copyable={{ text: selectedPlayer.puuid }}>
                          PUUID: {selectedPlayer.puuid}
                        </Text>
                      </div>
                    )}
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
