import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta

import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics.pairwise import cosine_similarity

from config import settings
from utils.redis_client import get_cache, set_cache
from models.schemas import (
    HeroRecommendation, TeamCompositionAnalysis,
    RecommendationItem, CompositionResult
)


class RecommendationService:
    """
    推荐系统服务
    负责英雄推荐、阵容分析、内容推荐等
    """
    
    def __init__(self):
        self.scaler = MinMaxScaler()
        
        # 模拟英雄数据
        self._heroes = {
            "英雄A": {"role": "中单", "difficulty": 7, "win_rate": 52.3, "pick_rate": 28.5},
            "英雄B": {"role": "打野", "difficulty": 6, "win_rate": 51.2, "pick_rate": 25.6},
            "英雄C": {"role": "ADC", "difficulty": 8, "win_rate": 49.8, "pick_rate": 32.1},
            "英雄D": {"role": "辅助", "difficulty": 5, "win_rate": 53.1, "pick_rate": 18.9},
            "英雄E": {"role": "上单", "difficulty": 6, "win_rate": 50.5, "pick_rate": 22.3},
            "英雄F": {"role": "中单", "difficulty": 9, "win_rate": 48.2, "pick_rate": 15.6},
            "英雄G": {"role": "打野", "difficulty": 8, "win_rate": 54.2, "pick_rate": 19.8},
            "英雄H": {"role": "ADC", "difficulty": 7, "win_rate": 51.8, "pick_rate": 27.4},
            "英雄I": {"role": "辅助", "difficulty": 6, "win_rate": 50.5, "pick_rate": 22.1},
            "英雄J": {"role": "上单", "difficulty": 7, "win_rate": 47.8, "pick_rate": 16.5},
        }
        
        # 英雄克制关系（模拟）
        self._counter_relations = {
            "英雄A": [("英雄F", 8.5), ("英雄C", 6.2), ("英雄H", 5.8)],
            "英雄B": [("英雄G", 7.3), ("英雄E", 5.5), ("英雄J", 4.8)],
            "英雄C": [("英雄H", 6.5), ("英雄A", 5.2), ("英雄F", 4.5)],
            "英雄D": [("英雄I", 7.8), ("英雄A", 4.2), ("英雄B", 3.5)],
            "英雄E": [("英雄J", 5.8), ("英雄B", 4.8), ("英雄G", 3.2)],
        }
        
        # 英雄配合关系（模拟）
        self._synergy_relations = {
            "英雄A": [("英雄D", 12.5), ("英雄G", 10.2), ("英雄E", 8.8)],
            "英雄B": [("英雄C", 11.8), ("英雄D", 9.5), ("英雄I", 7.8)],
            "英雄C": [("英雄D", 13.2), ("英雄I", 10.5), ("英雄B", 8.5)],
            "英雄D": [("英雄C", 12.8), ("英雄A", 11.5), ("英雄H", 9.2)],
            "英雄E": [("英雄A", 8.8), ("英雄G", 7.5), ("英雄D", 6.8)],
        }
        
        # 热门阵容（模拟）
        self._popular_compositions = [
            {
                "name": "团战阵容",
                "heroes": ["英雄A", "英雄G", "英雄C", "英雄D", "英雄E"],
                "win_rate": 54.2,
                "pick_rate": 15.6,
                "trend": "上升",
            },
            {
                "name": "全球流",
                "heroes": ["英雄F", "英雄B", "英雄H", "英雄I", "英雄J"],
                "win_rate": 51.8,
                "pick_rate": 8.9,
                "trend": "平稳",
            },
            {
                "name": "poke流",
                "heroes": ["英雄F", "英雄G", "英雄H", "英雄I", "英雄E"],
                "win_rate": 52.5,
                "pick_rate": 11.2,
                "trend": "上升",
            },
        ]
    
    async def recommend_heroes(
        self,
        player_id: str,
        opponent_team: Optional[List[str]] = None,
        ally_team: Optional[List[str]] = None,
        role: Optional[str] = None,
        region: str = "CN"
    ) -> List[HeroRecommendation]:
        """
        推荐英雄
        
        Args:
            player_id: 玩家ID
            opponent_team: 敌方英雄列表
            ally_team: 我方英雄列表
            role: 偏好位置
            region: 地区
            
        Returns:
            List[HeroRecommendation]: 推荐英雄列表
        """
        cache_key = f"recommend:heroes:{player_id}:{region}"
        cached = await get_cache(cache_key)
        if cached:
            return [HeroRecommendation(**h) for h in cached]
        
        # 生成推荐
        recommendations = self._generate_hero_recommendations(
            opponent_team=opponent_team,
            ally_team=ally_team,
            role=role
        )
        
        # 缓存
        await set_cache(
            cache_key, 
            [h.model_dump() for h in recommendations],
            ttl=settings.RECOMMENDATION_CACHE_TTL
        )
        
        return recommendations
    
    async def analyze_team_composition(
        self,
        team_heroes: List[str],
        opponent_heroes: List[str],
        region: str = "CN"
    ) -> TeamCompositionAnalysis:
        """
        分析阵容
        
        Args:
            team_heroes: 我方英雄列表
            opponent_heroes: 敌方英雄列表
            region: 地区
            
        Returns:
            TeamCompositionAnalysis: 阵容分析结果
        """
        # 计算阵容评分
        team_score = self._calculate_team_score(team_heroes)
        opponent_score = self._calculate_team_score(opponent_heroes)
        
        # 计算克制关系
        counter_analysis = self._analyze_counter_relations(team_heroes, opponent_heroes)
        
        # 计算配合度
        synergy_score = self._calculate_synergy_score(team_heroes)
        
        # 分析优缺点
        strengths, weaknesses = self._analyze_strengths_weaknesses(team_heroes, opponent_heroes)
        
        # 生成建议
        suggestions = self._generate_composition_suggestions(
            team_heroes, opponent_heroes, team_score, opponent_score
        )
        
        return TeamCompositionAnalysis(
            team_heroes=team_heroes,
            opponent_heroes=opponent_heroes,
            team_score=team_score,
            opponent_score=opponent_score,
            win_probability=round(50 + (team_score - opponent_score) * 2, 1),
            counter_analysis=counter_analysis,
            synergy_score=synergy_score,
            strengths=strengths,
            weaknesses=weaknesses,
            suggestions=suggestions,
        )
    
    async def get_personalized_recommendations(
        self,
        player_id: str,
        region: str = "CN",
        limit: int = 10
    ) -> List[RecommendationItem]:
        """
        获取玩家个性化推荐
        
        Args:
            player_id: 玩家ID
            region: 地区
            limit: 推荐数量
            
        Returns:
            List[RecommendationItem]: 推荐列表
        """
        recommendations = []
        
        # 基于英雄池推荐
        for i in range(min(5, limit)):
            hero = list(self._heroes.keys())[i]
            recommendations.append(RecommendationItem(
                id=f"hero_{i}",
                type="hero",
                title=f"推荐英雄: {hero}",
                description=f"基于你的玩法风格，{hero}适合你的位置偏好",
                score=round(85 + np.random.rand() * 10, 1),
                reason="英雄池匹配"
            ))
        
        # 基于历史数据推荐新闻
        for i in range(min(3, limit - len(recommendations))):
            recommendations.append(RecommendationItem(
                id=f"news_{i}",
                type="news",
                title=f"推荐阅读: 版本更新深度解析",
                description="关注的英雄在新版本中有所调整",
                score=round(75 + np.random.rand() * 15, 1),
                reason="关注英雄相关"
            ))
        
        # 推荐战队
        if len(recommendations) < limit:
            recommendations.append(RecommendationItem(
                id="team_1",
                type="team",
                title="推荐关注: 热门战队",
                description="近期表现优异，值得关注",
                score=round(80 + np.random.rand() * 10, 1),
                reason="热门推荐"
            ))
        
        # 按评分排序
        recommendations.sort(key=lambda x: x.score, reverse=True)
        
        return recommendations[:limit]
    
    async def get_popular_compositions(
        self,
        region: str = "CN",
        days: int = 7,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """
        获取热门阵容趋势
        
        Args:
            region: 地区
            days: 分析天数
            limit: 返回数量
            
        Returns:
            List[Dict]: 热门阵容列表
        """
        compositions = []
        
        for i, comp in enumerate(self._popular_compositions):
            compositions.append({
                "id": f"comp_{i}",
                "name": comp["name"],
                "heroes": comp["heroes"],
                "win_rate": comp["win_rate"],
                "pick_rate": comp["pick_rate"],
                "trend": comp["trend"],
                "games_analyzed": 1000 + int(np.random.rand() * 5000),
                "popularity_rank": i + 1,
            })
        
        return compositions[:limit]
    
    async def get_counter_picks(
        self,
        hero_name: str,
        region: str = "CN",
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """
        获取克制英雄
        
        Args:
            hero_name: 英雄名称
            region: 地区
            limit: 返回数量
            
        Returns:
            List[Dict]: 克制英雄列表
        """
        counters = []
        
        if hero_name in self._counter_relations:
            for counter_hero, advantage in self._counter_relations[hero_name]:
                counters.append({
                    "hero_name": counter_hero,
                    "advantage_score": advantage,
                    "win_rate_difference": round(advantage * 0.6, 1),
                    "recommendation_level": "高" if advantage > 7 else "中" if advantage > 4 else "低",
                })
        
        # 如果没有找到，返回通用推荐
        if not counters:
            for i in range(min(5, limit)):
                hero = list(self._heroes.keys())[i]
                if hero != hero_name:
                    counters.append({
                        "hero_name": hero,
                        "advantage_score": round(3 + np.random.rand() * 5, 1),
                        "win_rate_difference": round(2 + np.random.rand() * 4, 1),
                        "recommendation_level": "中" if np.random.rand() > 0.5 else "低",
                    })
        
        # 按优势评分排序
        counters.sort(key=lambda x: x["advantage_score"], reverse=True)
        
        return counters[:limit]
    
    async def get_synergy_heroes(
        self,
        hero_name: str,
        region: str = "CN",
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """
        获取最佳搭档英雄
        
        Args:
            hero_name: 英雄名称
            region: 地区
            limit: 返回数量
            
        Returns:
            List[Dict]: 最佳搭档列表
        """
        synergies = []
        
        if hero_name in self._synergy_relations:
            for synergy_hero, score in self._synergy_relations[hero_name]:
                synergies.append({
                    "hero_name": synergy_hero,
                    "synergy_score": score,
                    "combined_win_rate": round(52 + score * 0.3, 1),
                    "recommendation_level": "高" if score > 10 else "中" if score > 7 else "低",
                })
        
        # 如果没有找到，返回通用推荐
        if not synergies:
            for i in range(min(5, limit)):
                hero = list(self._heroes.keys())[i]
                if hero != hero_name:
                    synergies.append({
                        "hero_name": hero,
                        "synergy_score": round(5 + np.random.rand() * 8, 1),
                        "combined_win_rate": round(50 + np.random.rand() * 5, 1),
                        "recommendation_level": "中" if np.random.rand() > 0.5 else "低",
                    })
        
        # 按配合度排序
        synergies.sort(key=lambda x: x["synergy_score"], reverse=True)
        
        return synergies[:limit]
    
    async def recommend_news(
        self,
        player_id: str,
        region: str = "CN",
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """
        推荐新闻内容
        
        Args:
            player_id: 玩家ID
            region: 地区
            limit: 推荐数量
            
        Returns:
            List[Dict]: 推荐新闻列表
        """
        news_categories = [
            ("赛事", "LPL春季赛最新战报"),
            ("版本", "新版本英雄平衡性调整"),
            ("转会", "顶尖选手转会传闻"),
            ("攻略", "上分攻略：版本强势英雄教学"),
            ("采访", "职业选手独家专访"),
        ]
        
        news = []
        for i in range(min(limit, len(news_categories))):
            category, title = news_categories[i]
            news.append({
                "id": f"news_{i}",
                "title": title,
                "category": category,
                "relevance_score": round(70 + np.random.rand() * 25, 1),
                "reason": f"基于你的{category}兴趣偏好",
                "publish_time": f"{i + 1}小时前",
                "view_count": 1000 + int(np.random.rand() * 10000),
            })
        
        # 按相关度排序
        news.sort(key=lambda x: x["relevance_score"], reverse=True)
        
        return news
    
    async def recommend_teams(
        self,
        player_id: str,
        region: str = "CN",
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        """
        推荐关注的战队
        
        Args:
            player_id: 玩家ID
            region: 地区
            limit: 推荐数量
            
        Returns:
            List[Dict]: 推荐战队列表
        """
        teams = [
            {"name": "战队A", "region": "CN", "rank": 1, "win_rate": 85.2, "form": "5连胜"},
            {"name": "战队B", "region": "CN", "rank": 2, "win_rate": 81.3, "form": "3连胜"},
            {"name": "战队C", "region": "KR", "rank": 1, "win_rate": 78.5, "form": "2连胜"},
            {"name": "战队D", "region": "CN", "rank": 3, "win_rate": 75.8, "form": "1败"},
            {"name": "战队E", "region": "EU", "rank": 1, "win_rate": 72.1, "form": "1胜"},
        ]
        
        for i, team in enumerate(teams):
            team["id"] = f"team_{i}"
            team["recommendation_score"] = round(80 + np.random.rand() * 15, 1)
            team["reason"] = f"热门战队 - 近期表现{'优秀' if i < 3 else '良好'}"
        
        # 按推荐评分排序
        teams.sort(key=lambda x: x["recommendation_score"], reverse=True)
        
        return teams[:limit]
    
    def _generate_hero_recommendations(
        self,
        opponent_team: Optional[List[str]] = None,
        ally_team: Optional[List[str]] = None,
        role: Optional[str] = None
    ) -> List[HeroRecommendation]:
        """生成英雄推荐"""
        recommendations = []
        
        for hero_name, hero_data in self._heroes.items():
            # 如果指定了位置，过滤
            if role and hero_data["role"] != role:
                continue
            
            # 计算基础评分
            base_score = (hero_data["win_rate"] - 50) * 2 + (hero_data["pick_rate"] / 2)
            
            # 如果有敌方阵容，考虑克制关系
            counter_bonus = 0
            if opponent_team:
                for opp_hero in opponent_team:
                    if opp_hero in self._counter_relations:
                        for counter_hero, adv in self._counter_relations[opp_hero]:
                            if counter_hero == hero_name:
                                counter_bonus += adv
            
            # 如果有我方阵容，考虑配合度
            synergy_bonus = 0
            if ally_team:
                for ally_hero in ally_team:
                    if ally_hero in self._synergy_relations:
                        for synergy_hero, syn in self._synergy_relations[ally_hero]:
                            if synergy_hero == hero_name:
                                synergy_bonus += syn
            
            total_score = round(base_score + counter_bonus + synergy_bonus, 1)
            
            # 生成推荐理由
            reasons = []
            if counter_bonus > 0:
                reasons.append(f"克制敌方英雄 (+{counter_bonus})")
            if synergy_bonus > 0:
                reasons.append(f"与队友配合良好 (+{synergy_bonus})")
            if hero_data["win_rate"] > 52:
                reasons.append(f"版本强势 (胜率{hero_data['win_rate']}%)")
            
            recommendation = HeroRecommendation(
                hero_id=f"hero_{hero_name}",
                hero_name=hero_name,
                role=hero_data["role"],
                recommendation_score=max(0, total_score),
                win_rate=hero_data["win_rate"],
                pick_rate=hero_data["pick_rate"],
                reasons=reasons if reasons else ["通用推荐"],
                difficulty=hero_data["difficulty"],
                recommendation_level="高" if total_score > 15 else "中" if total_score > 5 else "低",
            )
            
            recommendations.append(recommendation)
        
        # 按推荐评分排序
        recommendations.sort(key=lambda x: x.recommendation_score, reverse=True)
        
        return recommendations[:10]
    
    def _calculate_team_score(self, heroes: List[str]) -> float:
        """计算阵容评分"""
        if not heroes:
            return 50.0
        
        total_score = 0
        for hero in heroes:
            if hero in self._heroes:
                # 基于胜率和选取率计算
                hero_data = self._heroes[hero]
                score = (hero_data["win_rate"] - 50) * 1.5 + (hero_data["pick_rate"] / 3)
                total_score += score
        
        # 标准化到 0-100 范围
        base_score = 50 + (total_score / len(heroes))
        return round(max(0, min(100, base_score)), 1)
    
    def _analyze_counter_relations(
        self, 
        team_heroes: List[str], 
        opponent_heroes: List[str]
    ) -> Dict[str, Any]:
        """分析克制关系"""
        our_advantage = 0
        opponent_advantage = 0
        details = []
        
        for our_hero in team_heroes:
            for opp_hero in opponent_heroes:
                # 检查我方是否克制敌方
                if our_hero in self._counter_relations:
                    for counter_hero, adv in self._counter_relations[our_hero]:
                        if counter_hero == opp_hero:
                            our_advantage += adv
                            details.append({
                                "our_hero": our_hero,
                                "opponent_hero": opp_hero,
                                "type": "克制",
                                "score": adv
                            })
                
                # 检查敌方是否克制我方
                if opp_hero in self._counter_relations:
                    for counter_hero, adv in self._counter_relations[opp_hero]:
                        if counter_hero == our_hero:
                            opponent_advantage += adv
                            details.append({
                                "our_hero": our_hero,
                                "opponent_hero": opp_hero,
                                "type": "被克制",
                                "score": adv
                            })
        
        return {
            "our_advantage": round(our_advantage, 1),
            "opponent_advantage": round(opponent_advantage, 1),
            "net_advantage": round(our_advantage - opponent_advantage, 1),
            "details": details,
        }
    
    def _calculate_synergy_score(self, heroes: List[str]) -> float:
        """计算阵容配合度"""
        if len(heroes) < 2:
            return 50.0
        
        total_synergy = 0
        pair_count = 0
        
        for i, hero1 in enumerate(heroes):
            for hero2 in heroes[i + 1:]:
                pair_count += 1
                # 检查配合关系
                if hero1 in self._synergy_relations:
                    for synergy_hero, syn in self._synergy_relations[hero1]:
                        if synergy_hero == hero2:
                            total_synergy += syn
                
                if hero2 in self._synergy_relations:
                    for synergy_hero, syn in self._synergy_relations[hero2]:
                        if synergy_hero == hero1:
                            total_synergy += syn
        
        if pair_count == 0:
            return 50.0
        
        # 标准化到 0-100
        avg_synergy = total_synergy / pair_count
        score = 50 + avg_synergy * 2
        
        return round(max(0, min(100, score)), 1)
    
    def _analyze_strengths_weaknesses(
        self, 
        team_heroes: List[str], 
        opponent_heroes: List[str]
    ) -> tuple:
        """分析阵容优缺点"""
        strengths = []
        weaknesses = []
        
        # 检查位置覆盖
        roles_covered = set()
        for hero in team_heroes:
            if hero in self._heroes:
                roles_covered.add(self._heroes[hero]["role"])
        
        all_roles = {"上单", "打野", "中单", "ADC", "辅助"}
        missing_roles = all_roles - roles_covered
        
        if missing_roles:
            weaknesses.append(f"缺少位置: {', '.join(missing_roles)}")
        else:
            strengths.append("位置覆盖完整")
        
        # 检查克制关系
        counter_analysis = self._analyze_counter_relations(team_heroes, opponent_heroes)
        if counter_analysis["net_advantage"] > 5:
            strengths.append(f"阵容克制敌方 (+{counter_analysis['net_advantage']})")
        elif counter_analysis["net_advantage"] < -5:
            weaknesses.append(f"阵容被敌方克制 ({counter_analysis['net_advantage']})")
        
        # 检查配合度
        synergy_score = self._calculate_synergy_score(team_heroes)
        if synergy_score > 65:
            strengths.append("英雄配合度高")
        elif synergy_score < 45:
            weaknesses.append("英雄配合度一般")
        
        return strengths, weaknesses
    
    def _generate_composition_suggestions(
        self,
        team_heroes: List[str],
        opponent_heroes: List[str],
        team_score: float,
        opponent_score: float
    ) -> List[str]:
        """生成阵容建议"""
        suggestions = []
        
        if team_score > opponent_score + 10:
            suggestions.append("我方阵容整体占优，保持优势即可")
        elif team_score < opponent_score - 10:
            suggestions.append("敌方阵容整体占优，需要寻找突破口")
        
        # 检查是否缺少特定位置
        roles_covered = set()
        for hero in team_heroes:
            if hero in self._heroes:
                roles_covered.add(self._heroes[hero]["role"])
        
        all_roles = {"上单", "打野", "中单", "ADC", "辅助"}
        missing_roles = all_roles - roles_covered
        
        for role in missing_roles:
            suggestions.append(f"建议补充{role}位置的英雄")
        
        # 检查克制关系
        counter_analysis = self._analyze_counter_relations(team_heroes, opponent_heroes)
        if counter_analysis["net_advantage"] < 0:
            suggestions.append("考虑选择能克制敌方的英雄")
        
        return suggestions if suggestions else ["阵容均衡，无特殊建议"]
