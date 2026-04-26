import React, { useState, useEffect } from 'react';
import { Row, Col, Card, List, Tag, Avatar, Button, Space, Input, Select, Divider, Spin, message, Empty } from 'antd';
import { ReadOutlined, CalendarOutlined, FireOutlined, EyeOutlined, LikeOutlined, SearchOutlined } from '@ant-design/icons';
import { newsApi } from '../services/api';

const { Search } = Input;
const { Option } = Select;

const NewsFeed = () => {
  const [newsList, setNewsList] = useState([]);
  const [hotNews, setHotNews] = useState([]);
  const [category, setCategory] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const categories = [
    { value: 'all', label: '全部' },
    { value: 'tournament', label: '赛事' },
    { value: 'transfer', label: '转会' },
    { value: 'patch', label: '版本更新' },
    { value: 'guide', label: '攻略' },
    { value: 'interview', label: '采访' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 模拟新闻列表数据
        const mockNews = Array.from({ length: 15 }, (_, i) => ({
          id: `news_${i + 1}`,
          title: `这是一篇示例新闻标题 ${i + 1} - 关于游戏赛事的最新报道`,
          summary: '这是新闻摘要内容，简要介绍了新闻的主要内容和看点。这里会展示新闻的核心信息，吸引用户点击阅读详情...',
          category: categories[Math.floor(Math.random() * categories.length)].value,
          author: '小编' + ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)],
          publishTime: `${Math.floor(Math.random() * 24) + 1}小时前`,
          viewCount: Math.floor(Math.random() * 10000) + 1000,
          likeCount: Math.floor(Math.random() * 1000) + 100,
          hasImage: Math.random() > 0.3,
          isHot: i < 5,
        }));
        setNewsList(mockNews);
        
        // 热门新闻
        setHotNews([
          { id: 'hot_1', title: 'LPL春季赛总决赛即将打响，冠军花落谁家？', viewCount: 52341 },
          { id: 'hot_2', title: '新版本大改：多名英雄迎来平衡性调整', viewCount: 45621 },
          { id: 'hot_3', title: '重磅转会消息：顶级选手或将加入新战队', viewCount: 38954 },
          { id: 'hot_4', title: '世界赛赛程公布，中国战队蓄势待发', viewCount: 32156 },
          { id: 'hot_5', title: '新英雄技能详解：机制创新玩法多样', viewCount: 28765 },
        ]);
        
      } catch (error) {
        message.error('获取新闻数据失败');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [category, searchKeyword]);

  const getCategoryTag = (cat) => {
    const catMap = {
      tournament: { color: 'blue', text: '赛事' },
      transfer: { color: 'orange', text: '转会' },
      patch: { color: 'green', text: '版本' },
      guide: { color: 'purple', text: '攻略' },
      interview: { color: 'cyan', text: '采访' },
      all: { color: 'default', text: '全部' },
    };
    return catMap[cat] || catMap.all;
  };

  const handleLoadMore = () => {
    setLoading(true);
    setTimeout(() => {
      const moreNews = Array.from({ length: 5 }, (_, i) => ({
        id: `news_${newsList.length + i + 1}`,
        title: `这是一篇加载更多的新闻标题 ${newsList.length + i + 1}`,
        summary: '这是新闻摘要内容，简要介绍了新闻的主要内容和看点...',
        category: categories[Math.floor(Math.random() * categories.length)].value,
        author: '小编' + ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)],
        publishTime: `${Math.floor(Math.random() * 24) + 1}小时前`,
        viewCount: Math.floor(Math.random() * 10000) + 1000,
        likeCount: Math.floor(Math.random() * 1000) + 100,
        hasImage: Math.random() > 0.3,
        isHot: false,
      }));
      setNewsList([...newsList, ...moreNews]);
      setPage(page + 1);
      setHasMore(page < 5);
      setLoading(false);
    }, 1000);
  };

  return (
    <div>
      {/* 搜索和筛选 */}
      <Card className="game-card" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col flex="1">
            <Search
              placeholder="搜索新闻..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onSearch={(value) => setSearchKeyword(value)}
            />
          </Col>
          <Col>
            <Select
              value={category}
              onChange={setCategory}
              style={{ width: 150 }}
              size="large"
            >
              {categories.map(cat => (
                <Option key={cat.value} value={cat.value}>{cat.label}</Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        {/* 新闻列表 */}
        <Col xs={24} lg={16}>
          <Card title="新闻流" className="game-card">
            <Spin spinning={loading}>
              <List
                itemLayout="vertical"
                dataSource={newsList}
                renderItem={(item) => {
                  const catTag = getCategoryTag(item.category);
                  return (
                    <List.Item
                      key={item.id}
                      extra={
                        item.hasImage ? (
                          <img
                            width={120}
                            height={80}
                            alt="news"
                            src="https://picsum.photos/120/80"
                            style={{ borderRadius: 4 }}
                          />
                        ) : null
                      }
                      actions={[
                        <Space key="actions">
                          <span><EyeOutlined /> {item.viewCount.toLocaleString()}</span>
                          <span><LikeOutlined /> {item.likeCount}</span>
                          <Button type="link" size="small">阅读更多</Button>
                        </Space>
                      ]}
                    >
                      <List.Item.Meta
                        avatar={<Avatar icon={<ReadOutlined />} />}
                        title={
                          <Space>
                            {item.isHot && <Tag color="red" icon={<FireOutlined />}>热门</Tag>}
                            <Tag color={catTag.color}>{catTag.text}</Tag>
                            <a href="#" style={{ fontSize: 16, fontWeight: 'bold' }}>
                              {item.title}
                            </a>
                          </Space>
                        }
                        description={
                          <Space>
                            <span><CalendarOutlined /> {item.publishTime}</span>
                            <span>作者: {item.author}</span>
                          </Space>
                        }
                      />
                      <p style={{ color: '#666', marginTop: 8 }}>
                        {item.summary}
                      </p>
                    </List.Item>
                  );
                }}
                loadMore={
                  hasMore && (
                    <div style={{ textAlign: 'center', marginTop: 16 }}>
                      <Button onClick={handleLoadMore} loading={loading}>
                        加载更多
                      </Button>
                    </div>
                  )
                }
              />
            </Spin>
          </Card>
        </Col>

        {/* 右侧边栏 */}
        <Col xs={24} lg={8}>
          {/* 热门新闻 */}
          <Card 
            title={<Space><FireOutlined /><span>热门新闻</span></Space>} 
            className="game-card" 
            style={{ marginBottom: 16 }}
          >
            <List
              dataSource={hotNews}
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
                      <a href="#" style={{ fontSize: 13 }}>
                        {item.title}
                      </a>
                    }
                    description={
                      <span style={{ fontSize: 12, color: '#999' }}>
                        <EyeOutlined /> {item.viewCount.toLocaleString()}
                      </span>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>

          {/* 标签云 */}
          <Card title="热门标签" className="game-card">
            <Space wrap>
              <Tag color="blue">LPL</Tag>
              <Tag color="green">LCK</Tag>
              <Tag color="orange">MSI</Tag>
              <Tag color="purple">全球总决赛</Tag>
              <Tag color="cyan">版本更新</Tag>
              <Tag color="red">转会市场</Tag>
              <Tag color="gold">英雄攻略</Tag>
              <Tag color="magenta">选手采访</Tag>
              <Tag color="blue">赛事分析</Tag>
              <Tag color="green">战队排行</Tag>
              <Tag color="orange">数据分析</Tag>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default NewsFeed;
