import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
  SearchOutlined,
  BarChartOutlined,
  TrophyOutlined,
  TeamOutlined,
  ReadOutlined,
  FireOutlined,
  RankingOutlined,
  UserOutlined,
  TrendingUpOutlined
} from '@ant-design/icons';
import './App.css';

// 页面组件导入
import PlayerSearch from './pages/PlayerSearch';
import MatchDetail from './pages/MatchDetail';
import HeroAnalysis from './pages/HeroAnalysis';
import WinRateTrend from './pages/WinRateTrend';
import TournamentSchedule from './pages/TournamentSchedule';
import TeamPage from './pages/TeamPage';
import NewsFeed from './pages/NewsFeed';
import HotRecommend from './pages/HotRecommend';
import DataRanking from './pages/DataRanking';
import Home from './pages/Home';

const { Header, Sider, Content } = Layout;

function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [selectedKey, setSelectedKey] = useState('home');

  const menuItems = [
    {
      key: 'home',
      icon: <FireOutlined />,
      label: '首页',
    },
    {
      key: 'player-search',
      icon: <SearchOutlined />,
      label: '玩家搜索',
    },
    {
      key: 'hero-analysis',
      icon: <BarChartOutlined />,
      label: '英雄池分析',
    },
    {
      key: 'win-rate-trend',
      icon: <TrendingUpOutlined />,
      label: '胜率趋势',
    },
    {
      key: 'tournament',
      icon: <TrophyOutlined />,
      label: '赛事赛程',
    },
    {
      key: 'teams',
      icon: <TeamOutlined />,
      label: '战队页',
    },
    {
      key: 'news',
      icon: <ReadOutlined />,
      label: '新闻流',
    },
    {
      key: 'hot-recommend',
      icon: <FireOutlined />,
      label: '热点推荐',
    },
    {
      key: 'ranking',
      icon: <RankingOutlined />,
      label: '数据榜单',
    },
  ];

  const handleMenuClick = ({ key }) => {
    setSelectedKey(key);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={(value) => setCollapsed(value)}>
        <div className="logo" style={{ height: 32, margin: 16, background: 'rgba(255, 255, 255, 0.2)', color: 'white', textAlign: 'center', lineHeight: '32px', fontWeight: 'bold' }}>
          游戏数据平台
        </div>
        <Menu
          theme="dark"
          selectedKeys={[selectedKey]}
          mode="inline"
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: '#fff', boxShadow: '0 1px 4px rgba(0,21,41,0.08)' }}>
          <div style={{ padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold' }}>
              {menuItems.find(item => item.key === selectedKey)?.label || '游戏数据平台'}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <span>欢迎，游客</span>
              <UserOutlined style={{ fontSize: '20px' }} />
            </div>
          </div>
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, background: '#f5f5f5', borderRadius: '6px' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/player-search" element={<PlayerSearch />} />
            <Route path="/match-detail/:matchId" element={<MatchDetail />} />
            <Route path="/hero-analysis" element={<HeroAnalysis />} />
            <Route path="/win-rate-trend" element={<WinRateTrend />} />
            <Route path="/tournament" element={<TournamentSchedule />} />
            <Route path="/teams" element={<TeamPage />} />
            <Route path="/news" element={<NewsFeed />} />
            <Route path="/hot-recommend" element={<HotRecommend />} />
            <Route path="/ranking" element={<DataRanking />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

export default App;
