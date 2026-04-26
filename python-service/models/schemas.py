from typing import List, Dict, Any, Optional
from datetime import datetime
from pydantic import BaseModel, Field


class HeroPoolItem(BaseModel):
    """英雄池单项"""
    hero_id: str
    hero_name: str
    role: str
    games_played: int
    wins: int
    losses: int
    win_rate: float
    kda: float
    avg_kills: float
    avg_deaths: float
    avg_assists: float
    play_frequency: str  # 高/中/低


class RoleDistributionItem(BaseModel):
    """位置分布单项"""
    role: str
    games_played: int
    percentage: float
    avg_win_rate: float


class HeroPoolAnalysis(BaseModel):
    """英雄池分析"""
    player_id: str
    total_heroes_played: int
    total_games: int
    depth_rating: str  # S/A/B/C
    signature_heroes: List[HeroPoolItem]
    all_heroes: List[HeroPoolItem]
    role_distribution: List[RoleDistributionItem]


class DataPoint(BaseModel):
    """数据点"""
    date: str
    value: float
    games_played: int


class PlayerTrend(BaseModel):
    """玩家趋势"""
    player_id: str
    metric: str
    period: str
    data_points: List[DataPoint]
    recent_average: float
    overall_average: float
    trend_direction: str  # 上升/下降/平稳
    change_from_previous: float


class PerformanceScore(BaseModel):
    """表现评分"""
    player_id: str
    overall_score: float
    mechanical_score: float  # 操作评分
    decision_score: float  # 决策评分
    teamwork_score: float  # 团队评分
    consistency_score: float  # 稳定性评分
    performance_level: str  # 优秀/良好/合格/需要提升
    strengths: List[str]
    weaknesses: List[str]


class ImprovementSuggestion(BaseModel):
    """改进建议"""
    category: str  # 操作/意识/英雄池/心态
    priority: str  # 高/中/低
    suggestion: str
    details: str
    expected_improvement: str


class PlayerAnalysis(BaseModel):
    """玩家综合分析"""
    player_id: str
    region: str
    analysis_period: str
    analysis_date: str
    
    # 基础数据
    total_games: int
    wins: int
    losses: int
    win_rate: float
    
    # KDA数据
    avg_kills: float
    avg_deaths: float
    avg_assists: float
    avg_kda: float
    
    # 经济和伤害
    avg_game_time: str
    avg_gold: int
    avg_damage: int
    
    # 其他
    current_streak: str
    best_role: str
    
    # 分析结果
    strengths: List[str]
    weaknesses: List[str]
    overall_rating: float
    performance_trend: str


class HeroRecommendation(BaseModel):
    """英雄推荐"""
    hero_id: str
    hero_name: str
    role: str
    recommendation_score: float
    win_rate: float
    pick_rate: float
    reasons: List[str]
    difficulty: int
    recommendation_level: str  # 高/中/低


class CompositionResult(BaseModel):
    """阵容分析结果"""
    our_hero: str
    opponent_hero: str
    type: str  # 克制/被克制
    score: float


class TeamCompositionAnalysis(BaseModel):
    """阵容分析"""
    team_heroes: List[str]
    opponent_heroes: List[str]
    team_score: float
    opponent_score: float
    win_probability: float
    counter_analysis: Dict[str, Any]
    synergy_score: float
    strengths: List[str]
    weaknesses: List[str]
    suggestions: List[str]


class RecommendationItem(BaseModel):
    """推荐项"""
    id: str
    type: str  # hero/news/team
    title: str
    description: str
    score: float
    reason: str
    metadata: Optional[Dict[str, Any]] = None


class HeroStats(BaseModel):
    """英雄统计"""
    hero_id: str
    hero_name: str
    role: str
    win_rate: float
    pick_rate: float
    ban_rate: float
    kda: float
    avg_gold: int
    avg_damage: int
    games_analyzed: int


class TeamStats(BaseModel):
    """战队统计"""
    team_id: str
    team_name: str
    region: str
    total_wins: int
    total_losses: int
    win_rate: float
    avg_kills: float
    avg_deaths: float
    avg_assists: float
    dragon_control: float
    baron_control: float
    first_blood_rate: float


class PatchHeroChange(BaseModel):
    """版本英雄改动"""
    hero_id: str
    hero_name: str
    change_type: str  # 增强/削弱/调整
    description: str
    impact_score: float  # 影响分数
    win_rate_change: Optional[float] = None
    pick_rate_change: Optional[float] = None


class PatchAnalysis(BaseModel):
    """版本分析"""
    version: str
    release_date: str
    patch_notes: str
    hero_changes: List[PatchHeroChange]
    item_changes: List[Dict[str, Any]]
    meta_shifts: List[str]
    tier_list_changes: Dict[str, List[str]]
    recommended_strategies: List[str]


class PopularComposition(BaseModel):
    """热门阵容"""
    id: str
    name: str
    heroes: List[str]
    win_rate: float
    pick_rate: float
    trend: str  # 上升/下降/平稳
    games_analyzed: int
    popularity_rank: int
