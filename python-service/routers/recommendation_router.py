from typing import Optional, List
from fastapi import APIRouter, HTTPException, Query, Path, Body
from pydantic import BaseModel

from services.recommendation_service import RecommendationService
from models.schemas import HeroRecommendation, TeamCompositionAnalysis

router = APIRouter()
recommendation_service = RecommendationService()


class HeroRecommendationRequest(BaseModel):
    player_id: str
    opponent_team: Optional[List[str]] = None
    ally_team: Optional[List[str]] = None
    role: Optional[str] = None
    region: Optional[str] = "CN"


class TeamCompositionRequest(BaseModel):
    team_heroes: List[str]
    opponent_heroes: List[str]
    region: Optional[str] = "CN"


@router.post("/heroes")
async def recommend_heroes(request: HeroRecommendationRequest):
    """
    推荐英雄
    
    - **player_id**: 玩家ID
    - **opponent_team**: 敌方英雄列表
    - **ally_team**: 我方英雄列表
    - **role**: 偏好位置
    - **region**: 地区
    """
    try:
        recommendations = await recommendation_service.recommend_heroes(
            player_id=request.player_id,
            opponent_team=request.opponent_team,
            ally_team=request.ally_team,
            role=request.role,
            region=request.region
        )
        
        return {
            "success": True,
            "player_id": request.player_id,
            "recommendations": recommendations
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"推荐失败: {str(e)}")


@router.post("/team-composition")
async def analyze_team_composition(request: TeamCompositionRequest):
    """
    分析阵容
    
    - **team_heroes**: 我方英雄列表
    - **opponent_heroes**: 敌方英雄列表
    - **region**: 地区
    """
    try:
        analysis = await recommendation_service.analyze_team_composition(
            team_heroes=request.team_heroes,
            opponent_heroes=request.opponent_heroes,
            region=request.region
        )
        
        return {
            "success": True,
            "composition_analysis": analysis
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"阵容分析失败: {str(e)}")


@router.get("/player/{player_id}")
async def get_player_recommendations(
    player_id: str = Path(..., description="玩家ID"),
    region: Optional[str] = Query("CN", description="地区"),
    limit: Optional[int] = Query(10, ge=1, le=20, description="推荐数量")
):
    """
    获取玩家个性化推荐
    
    - **player_id**: 玩家ID
    - **region**: 地区
    - **limit**: 推荐数量（1-20）
    """
    try:
        recommendations = await recommendation_service.get_personalized_recommendations(
            player_id=player_id,
            region=region,
            limit=limit
        )
        
        return {
            "success": True,
            "player_id": player_id,
            "recommendations": recommendations
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取推荐失败: {str(e)}")


@router.get("/popular-compositions")
async def get_popular_compositions(
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(7, ge=1, le=30, description="分析天数"),
    limit: Optional[int] = Query(10, ge=1, le=50, description="返回数量")
):
    """
    获取热门阵容趋势
    
    - **region**: 地区
    - **days**: 分析天数（1-30）
    - **limit**: 返回数量（1-50）
    """
    try:
        compositions = await recommendation_service.get_popular_compositions(
            region=region,
            days=days,
            limit=limit
        )
        
        return {
            "success": True,
            "region": region,
            "period": f"{days}天",
            "popular_compositions": compositions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取热门阵容失败: {str(e)}")


@router.get("/counter/{hero_name}")
async def get_counter_picks(
    hero_name: str = Path(..., description="英雄名称"),
    region: Optional[str] = Query("CN", description="地区"),
    limit: Optional[int] = Query(10, ge=1, le=20, description="推荐数量")
):
    """
    获取克制英雄
    
    - **hero_name**: 英雄名称
    - **region**: 地区
    - **limit**: 推荐数量（1-20）
    """
    try:
        counters = await recommendation_service.get_counter_picks(
            hero_name=hero_name,
            region=region,
            limit=limit
        )
        
        return {
            "success": True,
            "hero_name": hero_name,
            "counter_picks": counters
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取克制英雄失败: {str(e)}")


@router.get("/synergy/{hero_name}")
async def get_synergy_heroes(
    hero_name: str = Path(..., description="英雄名称"),
    region: Optional[str] = Query("CN", description="地区"),
    limit: Optional[int] = Query(10, ge=1, le=20, description="推荐数量")
):
    """
    获取最佳搭档英雄
    
    - **hero_name**: 英雄名称
    - **region**: 地区
    - **limit**: 推荐数量（1-20）
    """
    try:
        synergies = await recommendation_service.get_synergy_heroes(
            hero_name=hero_name,
            region=region,
            limit=limit
        )
        
        return {
            "success": True,
            "hero_name": hero_name,
            "synergy_heroes": synergies
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取最佳搭档失败: {str(e)}")


@router.post("/news")
async def recommend_news(
    player_id: str = Body(..., embed=True, description="玩家ID"),
    region: Optional[str] = Body("CN", embed=True, description="地区"),
    limit: Optional[int] = Body(10, embed=True, ge=1, le=50, description="推荐数量")
):
    """
    推荐新闻内容
    
    - **player_id**: 玩家ID
    - **region**: 地区
    - **limit**: 推荐数量
    """
    try:
        news = await recommendation_service.recommend_news(
            player_id=player_id,
            region=region,
            limit=limit
        )
        
        return {
            "success": True,
            "player_id": player_id,
            "recommended_news": news
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"推荐新闻失败: {str(e)}")


@router.post("/teams")
async def recommend_teams(
    player_id: str = Body(..., embed=True, description="玩家ID"),
    region: Optional[str] = Body("CN", embed=True, description="地区"),
    limit: Optional[int] = Body(5, embed=True, ge=1, le=20, description="推荐数量")
):
    """
    推荐关注的战队
    
    - **player_id**: 玩家ID
    - **region**: 地区
    - **limit**: 推荐数量
    """
    try:
        teams = await recommendation_service.recommend_teams(
            player_id=player_id,
            region=region,
            limit=limit
        )
        
        return {
            "success": True,
            "player_id": player_id,
            "recommended_teams": teams
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"推荐战队失败: {str(e)}")
