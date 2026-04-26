from typing import Optional, List
from fastapi import APIRouter, HTTPException, Query, Path
from pydantic import BaseModel

from services.player_service import PlayerAnalysisService
from models.schemas import PlayerAnalysis, PlayerTrend, HeroPoolAnalysis

router = APIRouter()
player_service = PlayerAnalysisService()


class PlayerAnalysisRequest(BaseModel):
    player_id: str
    region: Optional[str] = "CN"
    days: Optional[int] = 30


class PlayerAnalysisResponse(BaseModel):
    success: bool
    player_id: str
    analysis: PlayerAnalysis


@router.post("/analyze", response_model=PlayerAnalysisResponse)
async def analyze_player(request: PlayerAnalysisRequest):
    """
    分析玩家战绩
    
    - **player_id**: 玩家ID
    - **region**: 地区（默认: CN）
    - **days**: 分析天数（默认: 30）
    """
    try:
        analysis = await player_service.analyze_player(
            player_id=request.player_id,
            region=request.region,
            days=request.days
        )
        
        return PlayerAnalysisResponse(
            success=True,
            player_id=request.player_id,
            analysis=analysis
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"分析失败: {str(e)}")


@router.get("/{player_id}/hero-pool")
async def get_hero_pool_analysis(
    player_id: str = Path(..., description="玩家ID"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取玩家英雄池分析
    
    - **player_id**: 玩家ID
    - **region**: 地区
    - **days**: 分析天数（1-365）
    """
    try:
        analysis = await player_service.get_hero_pool_analysis(
            player_id=player_id,
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "player_id": player_id,
            "hero_pool_analysis": analysis
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取英雄池分析失败: {str(e)}")


@router.get("/{player_id}/trend")
async def get_player_trend(
    player_id: str = Path(..., description="玩家ID"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数"),
    metric: Optional[str] = Query("winRate", description="指标: winRate, kda, kills, deaths, assists")
):
    """
    获取玩家趋势分析
    
    - **player_id**: 玩家ID
    - **region**: 地区
    - **days**: 分析天数（1-365）
    - **metric**: 分析指标（winRate, kda, kills, deaths, assists）
    """
    try:
        trend = await player_service.get_player_trend(
            player_id=player_id,
            region=region,
            days=days,
            metric=metric
        )
        
        return {
            "success": True,
            "player_id": player_id,
            "metric": metric,
            "trend": trend
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取趋势分析失败: {str(e)}")


@router.get("/{player_id}/performance")
async def get_player_performance(
    player_id: str = Path(..., description="玩家ID"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取玩家综合表现评分
    
    - **player_id**: 玩家ID
    - **region**: 地区
    - **days**: 分析天数
    """
    try:
        performance = await player_service.evaluate_player_performance(
            player_id=player_id,
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "player_id": player_id,
            "performance": performance
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取表现评分失败: {str(e)}")


@router.get("/{player_id}/improvement")
async def get_improvement_suggestions(
    player_id: str = Path(..., description="玩家ID"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取玩家改进建议
    
    - **player_id**: 玩家ID
    - **region**: 地区
    - **days**: 分析天数
    """
    try:
        suggestions = await player_service.get_improvement_suggestions(
            player_id=player_id,
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "player_id": player_id,
            "suggestions": suggestions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取改进建议失败: {str(e)}")


@router.get("/{player_id}/compare")
async def compare_players(
    player_id: str = Path(..., description="玩家ID"),
    other_player_id: str = Query(..., description="对比玩家ID"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    对比两个玩家
    
    - **player_id**: 玩家ID
    - **other_player_id**: 对比玩家ID
    - **region**: 地区
    - **days**: 分析天数
    """
    try:
        comparison = await player_service.compare_players(
            player_id_1=player_id,
            player_id_2=other_player_id,
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "player_1": player_id,
            "player_2": other_player_id,
            "comparison": comparison
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"对比分析失败: {str(e)}")
