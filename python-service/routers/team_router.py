from typing import Optional, List
from fastapi import APIRouter, HTTPException, Query, Path, Body
from pydantic import BaseModel

from services.team_service import TeamAnalysisService

router = APIRouter()
team_service = TeamAnalysisService()


@router.get("/{team_id}/stats")
async def get_team_stats(
    team_id: str = Path(..., description="战队ID"),
    region: Optional[str] = Query("CN", description="地区")
):
    """
    获取战队统计数据
    
    - **team_id**: 战队ID
    - **region**: 地区
    """
    try:
        stats = await team_service.get_team_stats(
            team_id=team_id,
            region=region
        )
        
        return {
            "success": True,
            "team_id": team_id,
            "stats": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取战队统计失败: {str(e)}")


@router.get("/{team_id}/performance-trend")
async def get_team_performance_trend(
    team_id: str = Path(..., description="战队ID"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取战队表现趋势
    
    - **team_id**: 战队ID
    - **region**: 地区
    - **days**: 分析天数（1-365）
    """
    try:
        trend = await team_service.get_team_performance_trend(
            team_id=team_id,
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "team_id": team_id,
            "performance_trend": trend
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取表现趋势失败: {str(e)}")


@router.get("/{team_id}/player-stats")
async def get_team_player_stats(
    team_id: str = Path(..., description="战队ID"),
    region: Optional[str] = Query("CN", description="地区")
):
    """
    获取战队选手统计
    
    - **team_id**: 战队ID
    - **region**: 地区
    """
    try:
        player_stats = await team_service.get_team_player_stats(
            team_id=team_id,
            region=region
        )
        
        return {
            "success": True,
            "team_id": team_id,
            "player_stats": player_stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取选手统计失败: {str(e)}")


@router.get("/ranking")
async def get_team_ranking(
    region: Optional[str] = Query("CN", description="地区"),
    sort_by: Optional[str] = Query("rating", description="排序方式: rating, winRate, wins"),
    limit: Optional[int] = Query(50, ge=1, le=200, description="返回数量")
):
    """
    获取战队排名
    
    - **region**: 地区
    - **sort_by**: 排序方式（rating, winRate, wins）
    - **limit**: 返回数量（1-200）
    """
    try:
        ranking = await team_service.get_team_ranking(
            region=region,
            sort_by=sort_by,
            limit=limit
        )
        
        return {
            "success": True,
            "region": region,
            "sort_by": sort_by,
            "ranking": ranking
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取战队排名失败: {str(e)}")


@router.get("/compare")
async def compare_teams(
    team_ids: List[str] = Query(..., description="战队ID列表（2-3个）"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    对比多个战队
    
    - **team_ids**: 战队ID列表（2-3个）
    - **region**: 地区
    - **days**: 分析天数
    """
    if len(team_ids) < 2 or len(team_ids) > 3:
        raise HTTPException(status_code=400, detail="请选择2-3个战队进行对比")
    
    try:
        comparison = await team_service.compare_teams(
            team_ids=team_ids,
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "team_ids": team_ids,
            "comparison": comparison
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"战队对比失败: {str(e)}")


@router.get("/{team_id}/tournament-performance")
async def get_team_tournament_performance(
    team_id: str = Path(..., description="战队ID"),
    region: Optional[str] = Query("CN", description="地区"),
    tournament_type: Optional[str] = Query(None, description="赛事类型")
):
    """
    获取战队赛事表现
    
    - **team_id**: 战队ID
    - **region**: 地区
    - **tournament_type**: 赛事类型（可选）
    """
    try:
        performance = await team_service.get_team_tournament_performance(
            team_id=team_id,
            region=region,
            tournament_type=tournament_type
        )
        
        return {
            "success": True,
            "team_id": team_id,
            "tournament_performance": performance
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取赛事表现失败: {str(e)}")


@router.get("/list")
async def get_team_list(
    region: Optional[str] = Query("CN", description="地区"),
    search: Optional[str] = Query(None, description="搜索关键词"),
    limit: Optional[int] = Query(50, ge=1, le=200, description="返回数量")
):
    """
    获取战队列表
    
    - **region**: 地区
    - **search**: 搜索关键词（可选）
    - **limit**: 返回数量（1-200）
    """
    try:
        teams = await team_service.get_team_list(
            region=region,
            search=search,
            limit=limit
        )
        
        return {
            "success": True,
            "total": len(teams),
            "teams": teams
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取战队列表失败: {str(e)}")
