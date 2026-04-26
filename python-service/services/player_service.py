import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta

import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler

from config import settings
from utils.redis_client import get_cache, set_cache
from models.schemas import (
    PlayerAnalysis, PlayerTrend, HeroPoolAnalysis,
    PerformanceScore, ImprovementSuggestion
)


class PlayerAnalysisService:
    """
    玩家分析服务
    负责玩家战绩分析、趋势分析、英雄池分析等
    """
    
    def __init__(self):
        self.scaler = MinMaxScaler()
        
        # 模拟游戏数据（实际应从数据库或外部API获取）
        self._mock_heroes = [
            {"id": "hero_1", "name": "英雄A", "role": "中单", "difficulty": 7},
            {"id": "hero_2", "name": "英雄B", "role": "打野", "difficulty": 6},
            {"id": "hero_3", "name": "英雄C", "role": "ADC", "difficulty": 8},
            {"id": "hero_4", "name": "英雄D", "role": "辅助", "difficulty": 5},
            {"id": "hero_5", "name": "英雄E", "role": "上单", "difficulty": 6},
            {"id": "hero_6", "name": "英雄F", "role": "中单", "difficulty": 9},
        ]
        
        self._mock_roles = ["上单", "打野", "中单", "ADC", "辅助"]
    
    async def analyze_player(
        self, 
        player_id: str, 
        region: str = "CN", 
        days: int = 30
    ) -> PlayerAnalysis:
        """
        分析玩家综合表现
        
        Args:
            player_id: 玩家ID
            region: 地区
            days: 分析天数
            
        Returns:
            PlayerAnalysis: 玩家分析结果
        """
        cache_key = f"player:analysis:{player_id}:{region}:{days}"
        cached = await get_cache(cache_key)
        if cached:
            return PlayerAnalysis(**cached)
        
        # 生成模拟分析数据
        analysis = self._generate_mock_analysis(player_id, region, days)
        
        # 缓存结果
        await set_cache(cache_key, analysis.model_dump(), ttl=settings.ANALYSIS_CACHE_TTL)
        
        return analysis
    
    async def get_hero_pool_analysis(
        self, 
        player_id: str, 
        region: str = "CN", 
        days: int = 30
    ) -> HeroPoolAnalysis:
        """
        分析玩家英雄池
        
        Args:
            player_id: 玩家ID
            region: 地区
            days: 分析天数
            
        Returns:
            HeroPoolAnalysis: 英雄池分析结果
        """
        cache_key = f"player:hero_pool:{player_id}:{region}:{days}"
        cached = await get_cache(cache_key)
        if cached:
            return HeroPoolAnalysis(**cached)
        
        # 生成模拟英雄池数据
        hero_pool = self._generate_mock_hero_pool(player_id, region, days)
        
        await set_cache(cache_key, hero_pool.model_dump(), ttl=settings.ANALYSIS_CACHE_TTL)
        
        return hero_pool
    
    async def get_player_trend(
        self, 
        player_id: str, 
        region: str = "CN", 
        days: int = 30,
        metric: str = "winRate"
    ) -> PlayerTrend:
        """
        获取玩家趋势分析
        
        Args:
            player_id: 玩家ID
            region: 地区
            days: 分析天数
            metric: 分析指标
            
        Returns:
            PlayerTrend: 趋势分析结果
        """
        cache_key = f"player:trend:{player_id}:{region}:{days}:{metric}"
        cached = await get_cache(cache_key)
        if cached:
            return PlayerTrend(**cached)
        
        trend = self._generate_mock_trend(player_id, region, days, metric)
        
        await set_cache(cache_key, trend.model_dump(), ttl=settings.ANALYSIS_CACHE_TTL)
        
        return trend
    
    async def evaluate_player_performance(
        self, 
        player_id: str, 
        region: str = "CN", 
        days: int = 30
    ) -> PerformanceScore:
        """
        评估玩家综合表现评分
        
        Args:
            player_id: 玩家ID
            region: 地区
            days: 分析天数
            
        Returns:
            PerformanceScore: 表现评分
        """
        # 生成模拟评分数据
        return PerformanceScore(
            player_id=player_id,
            overall_score=round(75 + np.random.rand() * 20, 1),
            mechanical_score=round(70 + np.random.rand() * 25, 1),
            decision_score=round(65 + np.random.rand() * 30, 1),
            teamwork_score=round(60 + np.random.rand() * 35, 1),
            consistency_score=round(55 + np.random.rand() * 40, 1),
            performance_level=self._get_performance_level(75 + np.random.rand() * 20),
            strengths=self._generate_strengths(),
            weaknesses=self._generate_weaknesses()
        )
    
    async def get_improvement_suggestions(
        self, 
        player_id: str, 
        region: str = "CN", 
        days: int = 30
    ) -> List[ImprovementSuggestion]:
        """
        获取玩家改进建议
        
        Args:
            player_id: 玩家ID
            region: 地区
            days: 分析天数
            
        Returns:
            List[ImprovementSuggestion]: 改进建议列表
        """
        suggestions = [
            ImprovementSuggestion(
                category="操作",
                priority="高",
                suggestion="提升团战中的技能释放时机",
                details="在最近的比赛中，你在团战中的技能命中率为65%，建议在训练模式中练习技能预判",
                expected_improvement="+5% 团战伤害"
            ),
            ImprovementSuggestion(
                category="意识",
                priority="中",
                suggestion="提升视野控制意识",
                details="你的平均每分钟插眼数为0.8，低于同段位平均水平1.2",
                expected_improvement="+8% 胜率"
            ),
            ImprovementSuggestion(
                category="英雄池",
                priority="低",
                suggestion="扩展英雄池",
                details="你的英雄池深度评级为B，建议练习2-3个版本强势英雄作为备用",
                expected_improvement="+3% 阵容适应能力"
            ),
        ]
        
        return suggestions
    
    async def compare_players(
        self, 
        player_id_1: str, 
        player_id_2: str, 
        region: str = "CN",
        days: int = 30
    ) -> Dict[str, Any]:
        """
        对比两个玩家
        
        Args:
            player_id_1: 玩家1 ID
            player_id_2: 玩家2 ID
            region: 地区
            days: 分析天数
            
        Returns:
            Dict: 对比结果
        """
        # 生成模拟对比数据
        comparison = {
            "players": {
                player_id_1: {
                    "name": f"玩家_{player_id_1[-4:]}",
                    "rank": "钻石 I",
                    "rating": 2850,
                    "win_rate": 52.3,
                    "kda": 3.2,
                    "games_played": 185,
                },
                player_id_2: {
                    "name": f"玩家_{player_id_2[-4:]}",
                    "rank": "钻石 II",
                    "rating": 2680,
                    "win_rate": 48.9,
                    "kda": 2.7,
                    "games_played": 156,
                }
            },
            "comparison_metrics": {
                "win_rate": {"winner": player_id_1, "difference": 3.4},
                "kda": {"winner": player_id_1, "difference": 0.5},
                "consistency": {"winner": player_id_2, "difference": 5.2},
                "hero_pool_depth": {"winner": player_id_1, "difference": 2},
            },
            "recommendation": {
                "better_player": player_id_1,
                "reason": "在胜率、KDA和英雄池深度方面表现更优",
                "key_differences": [
                    f"{player_id_1} 胜率高出 3.4%",
                    f"{player_id_1} KDA高出 0.5",
                    f"{player_id_2} 稳定性稍好",
                ]
            }
        }
        
        return comparison
    
    def _generate_mock_analysis(
        self, 
        player_id: str, 
        region: str, 
        days: int
    ) -> PlayerAnalysis:
        """生成模拟玩家分析数据"""
        base_win_rate = 45 + np.random.rand() * 15
        
        return PlayerAnalysis(
            player_id=player_id,
            region=region,
            analysis_period=f"{days}天",
            analysis_date=datetime.now().isoformat(),
            
            total_games=100 + int(np.random.rand() * 200),
            wins=int(60 + np.random.rand() * 100),
            losses=int(40 + np.random.rand() * 80),
            win_rate=round(base_win_rate, 1),
            
            avg_kills=round(3.5 + np.random.rand() * 3, 1),
            avg_deaths=round(2.5 + np.random.rand() * 3, 1),
            avg_assists=round(5.0 + np.random.rand() * 5, 1),
            avg_kda=round(2.5 + np.random.rand() * 2.5, 1),
            
            avg_game_time=f"{int(20 + np.random.rand() * 15)}:{int(np.random.rand() * 60):02d}",
            avg_gold=round(12000 + np.random.rand() * 4000),
            avg_damage=round(20000 + np.random.rand() * 15000),
            
            current_streak=f"{int(np.random.rand() * 5)}连胜" if np.random.rand() > 0.5 else f"{int(np.random.rand() * 3)}连败",
            best_role=self._mock_roles[int(np.random.rand() * len(self._mock_roles))],
            
            strengths=self._generate_strengths(),
            weaknesses=self._generate_weaknesses(),
            
            overall_rating=round(60 + np.random.rand() * 35, 1),
            performance_trend="上升" if np.random.rand() > 0.5 else "下降",
        )
    
    def _generate_mock_hero_pool(
        self, 
        player_id: str, 
        region: str, 
        days: int
    ) -> HeroPoolAnalysis:
        """生成模拟英雄池数据"""
        heroes = []
        total_games = 0
        
        for i, hero in enumerate(self._mock_heroes):
            games = int(20 + np.random.rand() * 100)
            win_rate = round(45 + np.random.rand() * 15, 1)
            kda = round(2.0 + np.random.rand() * 2.5, 1)
            
            heroes.append({
                "hero_id": hero["id"],
                "hero_name": hero["name"],
                "role": hero["role"],
                "games_played": games,
                "wins": int(games * win_rate / 100),
                "losses": int(games * (100 - win_rate) / 100),
                "win_rate": win_rate,
                "kda": kda,
                "avg_kills": round(3.0 + np.random.rand() * 3, 1),
                "avg_deaths": round(2.5 + np.random.rand() * 2, 1),
                "avg_assists": round(4.0 + np.random.rand() * 4, 1),
                "play_frequency": "高" if games > 60 else "中" if games > 30 else "低",
            })
            total_games += games
        
        # 按场次排序
        heroes.sort(key=lambda x: x["games_played"], reverse=True)
        
        # 计算深度评级
        unique_roles = len(set(h["role"] for h in heroes if h["games_played"] >= 20))
        depth_rating = "S" if unique_roles >= 4 else "A" if unique_roles >= 3 else "B" if unique_roles >= 2 else "C"
        
        return HeroPoolAnalysis(
            player_id=player_id,
            total_heroes_played=len(heroes),
            total_games=total_games,
            depth_rating=depth_rating,
            signature_heroes=[h for h in heroes[:3] if h["games_played"] >= 30],
            all_heroes=heroes,
            role_distribution=self._generate_role_distribution(heroes),
        )
    
    def _generate_mock_trend(
        self, 
        player_id: str, 
        region: str, 
        days: int, 
        metric: str
    ) -> PlayerTrend:
        """生成模拟趋势数据"""
        data_points = []
        base_value = {
            "winRate": 50,
            "kda": 3.0,
            "kills": 4.0,
            "deaths": 3.0,
            "assists": 6.0,
        }.get(metric, 50)
        
        for i in range(days):
            date = datetime.now() - timedelta(days=days - i - 1)
            variation = (np.random.rand() - 0.5) * 10
            
            data_points.append({
                "date": date.strftime("%Y-%m-%d"),
                "value": round(base_value + variation, 1),
                "games_played": int(1 + np.random.rand() * 5),
            })
        
        # 计算趋势
        recent_values = [p["value"] for p in data_points[-7:]]
        older_values = [p["value"] for p in data_points[-14:-7]] if len(data_points) >= 14 else recent_values
        
        recent_avg = np.mean(recent_values)
        older_avg = np.mean(older_values)
        change = round(recent_avg - older_avg, 1)
        
        return PlayerTrend(
            player_id=player_id,
            metric=metric,
            period=f"{days}天",
            data_points=data_points,
            recent_average=round(recent_avg, 1),
            overall_average=round(np.mean([p["value"] for p in data_points]), 1),
            trend_direction="上升" if change > 0 else "下降" if change < 0 else "平稳",
            change_from_previous=change,
        )
    
    def _generate_role_distribution(self, heroes: List[Dict]) -> List[Dict]:
        """生成位置分布数据"""
        role_stats = {}
        total_games = sum(h["games_played"] for h in heroes)
        
        for hero in heroes:
            role = hero["role"]
            if role not in role_stats:
                role_stats[role] = {"games": 0, "win_rate_sum": 0}
            role_stats[role]["games"] += hero["games_played"]
            role_stats[role]["win_rate_sum"] += hero["win_rate"] * hero["games_played"]
        
        return [
            {
                "role": role,
                "games_played": stats["games"],
                "percentage": round(stats["games"] / total_games * 100, 1) if total_games > 0 else 0,
                "avg_win_rate": round(stats["win_rate_sum"] / stats["games"], 1) if stats["games"] > 0 else 0,
            }
            for role, stats in role_stats.items()
        ]
    
    def _generate_strengths(self) -> List[str]:
        """生成优势列表"""
        all_strengths = [
            "团战输出能力强",
            "对线压制力出色",
            "视野控制意识好",
            "团队配合默契",
            "英雄池深度足够",
            "决策判断准确",
            "操作细腻流畅",
            "节奏把控得当",
        ]
        return list(np.random.choice(all_strengths, size=3, replace=False))
    
    def _generate_weaknesses(self) -> List[str]:
        """生成劣势列表"""
        all_weaknesses = [
            "前期节奏有时较慢",
            "对线期偶尔失误",
            "逆风局心态需要提升",
            "视野布置不够及时",
            "英雄池可以进一步扩展",
            "团战站位需要优化",
            "目标选择有时混乱",
        ]
        return list(np.random.choice(all_weaknesses, size=2, replace=False))
    
    def _get_performance_level(self, score: float) -> str:
        """根据评分获取表现等级"""
        if score >= 85:
            return "优秀"
        elif score >= 70:
            return "良好"
        elif score >= 55:
            return "合格"
        else:
            return "需要提升"
