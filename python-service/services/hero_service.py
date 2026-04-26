from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta

import numpy as np

from config import settings
from utils.redis_client import get_cache, set_cache


class HeroAnalysisService:
    """
    英雄分析服务
    """
    
    def __init__(self):
        # 模拟英雄数据
        self._heroes = {
            "hero_1": {"id": "hero_1", "name": "英雄A", "role": "中单", "win_rate": 52.3, "pick_rate": 28.5, "ban_rate": 15.2, "kda": 3.2, "difficulty": 7},
            "hero_2": {"id": "hero_2", "name": "英雄B", "role": "打野", "win_rate": 51.2, "pick_rate": 25.6, "ban_rate": 12.8, "kda": 2.8, "difficulty": 6},
            "hero_3": {"id": "hero_3", "name": "英雄C", "role": "ADC", "win_rate": 49.8, "pick_rate": 32.1, "ban_rate": 8.5, "kda": 3.5, "difficulty": 8},
            "hero_4": {"id": "hero_4", "name": "英雄D", "role": "辅助", "win_rate": 53.1, "pick_rate": 18.9, "ban_rate": 6.2, "kda": 4.2, "difficulty": 5},
            "hero_5": {"id": "hero_5", "name": "英雄E", "role": "上单", "win_rate": 50.5, "pick_rate": 22.3, "ban_rate": 9.8, "kda": 2.5, "difficulty": 6},
            "hero_6": {"id": "hero_6", "name": "英雄F", "role": "中单", "win_rate": 48.2, "pick_rate": 15.6, "ban_rate": 22.1, "kda": 2.9, "difficulty": 9},
        }
    
    async def get_hero_stats(
        self,
        hero_id: str,
        region: str = "CN",
        version: Optional[str] = None
    ) -> Dict[str, Any]:
        """获取英雄统计数据"""
        cache_key = f"hero:stats:{hero_id}:{region}:{version}"
        cached = await get_cache(cache_key)
        if cached:
            return cached
        
        hero = self._heroes.get(hero_id)
        if not hero:
            hero = list(self._heroes.values())[0]
        
        stats = {
            **hero,
            "avg_gold": 12000 + int(np.random.rand() * 4000),
            "avg_damage": 20000 + int(np.random.rand() * 15000),
            "games_analyzed": 10000 + int(np.random.rand() * 50000),
            "version": version or "current",
        }
        
        await set_cache(cache_key, stats, ttl=settings.ANALYSIS_CACHE_TTL)
        
        return stats
    
    async def get_hero_win_rate_trend(
        self,
        hero_id: str,
        region: str = "CN",
        days: int = 30
    ) -> List[Dict[str, Any]]:
        """获取英雄胜率趋势"""
        cache_key = f"hero:trend:{hero_id}:{region}:{days}"
        cached = await get_cache(cache_key)
        if cached:
            return cached
        
        base_win_rate = 48 + np.random.rand() * 10
        trend_data = []
        
        for i in range(days):
            date = datetime.now() - timedelta(days=days - i - 1)
            variation = (np.random.rand() - 0.5) * 5
            
            trend_data.append({
                "date": date.strftime("%Y-%m-%d"),
                "win_rate": round(base_win_rate + variation, 1),
                "pick_rate": round(15 + np.random.rand() * 20, 1),
                "games_played": 500 + int(np.random.rand() * 1500),
            })
        
        await set_cache(cache_key, trend_data, ttl=settings.ANALYSIS_CACHE_TTL)
        
        return trend_data
    
    async def get_hero_ranking(
        self,
        region: str = "CN",
        sort_by: str = "winRate",
        role: Optional[str] = None,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """获取英雄排名"""
        heroes = list(self._heroes.values())
        
        # 按位置过滤
        if role:
            heroes = [h for h in heroes if h["role"] == role]
        
        # 排序
        sort_key_map = {
            "winRate": "win_rate",
            "pickRate": "pick_rate",
            "banRate": "ban_rate",
            "kda": "kda",
        }
        sort_key = sort_key_map.get(sort_by, "win_rate")
        
        heroes.sort(key=lambda x: x[sort_key], reverse=True)
        
        # 添加排名信息
        for i, hero in enumerate(heroes):
            hero["rank"] = i + 1
            hero["trend"] = "上升" if np.random.rand() > 0.5 else "下降"
        
        return heroes[:limit]
    
    async def get_hero_counters(
        self,
        hero_id: str,
        region: str = "CN",
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """获取英雄克制关系"""
        counters = []
        
        for hero in self._heroes.values():
            if hero["id"] != hero_id:
                counters.append({
                    "hero_id": hero["id"],
                    "hero_name": hero["name"],
                    "role": hero["role"],
                    "advantage_score": round(3 + np.random.rand() * 7, 1),
                    "win_rate_difference": round(2 + np.random.rand() * 6, 1),
                    "recommendation_level": "高" if np.random.rand() > 0.5 else "中",
                })
        
        counters.sort(key=lambda x: x["advantage_score"], reverse=True)
        
        return counters[:limit]
    
    async def get_hero_synergies(
        self,
        hero_id: str,
        region: str = "CN",
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """获取英雄配合关系"""
        synergies = []
        
        for hero in self._heroes.values():
            if hero["id"] != hero_id:
                synergies.append({
                    "hero_id": hero["id"],
                    "hero_name": hero["name"],
                    "role": hero["role"],
                    "synergy_score": round(5 + np.random.rand() * 10, 1),
                    "combined_win_rate": round(50 + np.random.rand() * 8, 1),
                    "recommendation_level": "高" if np.random.rand() > 0.5 else "中",
                })
        
        synergies.sort(key=lambda x: x["synergy_score"], reverse=True)
        
        return synergies[:limit]
    
    async def compare_heroes(
        self,
        hero_ids: List[str],
        region: str = "CN",
        days: int = 30
    ) -> Dict[str, Any]:
        """对比多个英雄"""
        comparison = {
            "hero_ids": hero_ids,
            "region": region,
            "period": f"{days}天",
            "heroes": [],
            "comparison_metrics": {}
        }
        
        for hero_id in hero_ids:
            hero = self._heroes.get(hero_id)
            if not hero:
                hero = list(self._heroes.values())[0]
            
            comparison["heroes"].append({
                **hero,
                "avg_gold": 12000 + int(np.random.rand() * 4000),
                "avg_damage": 20000 + int(np.random.rand() * 15000),
            })
        
        # 生成对比指标
        metrics = ["win_rate", "pick_rate", "ban_rate", "kda"]
        for metric in metrics:
            values = [h.get(metric, 0) for h in comparison["heroes"]]
            max_idx = values.index(max(values))
            
            comparison["comparison_metrics"][metric] = {
                "values": values,
                "best": hero_ids[max_idx],
                "difference": round(max(values) - min(values), 1) if values else 0
            }
        
        return comparison
    
    async def get_hero_list(
        self,
        region: str = "CN",
        role: Optional[str] = None,
        search: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """获取英雄列表"""
        heroes = list(self._heroes.values())
        
        # 按位置过滤
        if role:
            heroes = [h for h in heroes if h["role"] == role]
        
        # 按搜索词过滤
        if search:
            search_lower = search.lower()
            heroes = [h for h in heroes if search_lower in h["name"].lower()]
        
        return heroes
    
    async def get_hero_role_performance(
        self,
        hero_id: str,
        region: str = "CN",
        days: int = 30
    ) -> List[Dict[str, Any]]:
        """获取英雄在不同位置的表现"""
        roles = ["上单", "打野", "中单", "ADC", "辅助"]
        
        performance = []
        for role in roles:
            performance.append({
                "role": role,
                "games_played": 100 + int(np.random.rand() * 1000),
                "win_rate": round(45 + np.random.rand() * 15, 1),
                "pick_rate": round(1 + np.random.rand() * 10, 1),
                "kda": round(2 + np.random.rand() * 3, 1),
                "is_primary_role": np.random.rand() > 0.7,
            })
        
        return performance
