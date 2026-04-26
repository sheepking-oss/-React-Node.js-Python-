from typing import Optional, List
from fastapi import APIRouter, HTTPException, Query, Path
from pydantic import BaseModel

from services.statistics_service import StatisticsService

router = APIRouter()
statistics_service = StatisticsService()


@router.get("/overall")
async def get_overall_statistics(
    region: Optional[str] = Query("global", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取整体统计数据
    
    - **region**: 地区
    - **days**: 分析天数（1-365）
    """
    try:
        stats = await statistics_service.get_overall_statistics(
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "region": region,
            "period": f"{days}天",
            "statistics": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取统计数据失败: {str(e)}")


@router.get("/role-distribution")
async def get_role_distribution(
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取位置分布统计
    
    - **region**: 地区
    - **days**: 分析天数（1-365）
    """
    try:
        distribution = await statistics_service.get_role_distribution(
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "region": region,
            "period": f"{days}天",
            "role_distribution": distribution
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取位置分布失败: {str(e)}")


@router.get("/game-duration")
async def get_game_duration_statistics(
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取游戏时长统计
    
    - **region**: 地区
    - **days**: 分析天数（1-365）
    """
    try:
        stats = await statistics_service.get_game_duration_statistics(
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "region": region,
            "period": f"{days}天",
            "game_duration_stats": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取游戏时长统计失败: {str(e)}")


@router.get("/first-objectives")
async def get_first_objectives_statistics(
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取首控目标统计
    
    - **region**: 地区
    - **days**: 分析天数（1-365）
    """
    try:
        stats = await statistics_service.get_first_objectives_statistics(
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "region": region,
            "period": f"{days}天",
            "first_objectives_stats": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取首控统计失败: {str(e)}")


@router.get("/win-rate-by-time")
async def get_win_rate_by_time(
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取不同时间段胜率统计
    
    - **region**: 地区
    - **days**: 分析天数（1-365）
    """
    try:
        stats = await statistics_service.get_win_rate_by_time(
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "region": region,
            "period": f"{days}天",
            "win_rate_by_time": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取胜率统计失败: {str(e)}")


@router.get("/skill-distribution")
async def get_skill_distribution(
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取段位分布统计
    
    - **region**: 地区
    - **days**: 分析天数（1-365）
    """
    try:
        distribution = await statistics_service.get_skill_distribution(
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "region": region,
            "period": f"{days}天",
            "skill_distribution": distribution
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取段位分布失败: {str(e)}")


@router.get("/team-composition-stats")
async def get_team_composition_statistics(
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(7, ge=1, le=30, description="分析天数"),
    limit: Optional[int] = Query(10, ge=1, le=50, description="返回数量")
):
    """
    获取阵容统计
    
    - **region**: 地区
    - **days**: 分析天数（1-30）
    - **limit**: 返回数量（1-50）
    """
    try:
        stats = await statistics_service.get_team_composition_statistics(
            region=region,
            days=days,
            limit=limit
        )
        
        return {
            "success": True,
            "region": region,
            "period": f"{days}天",
            "team_composition_stats": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取阵容统计失败: {str(e)}")


@router.get("/realtime")
async def get_realtime_statistics(
    region: Optional[str] = Query("CN", description="地区")
):
    """
    获取实时统计数据
    
    - **region**: 地区
    """
    try:
        stats = await statistics_service.get_realtime_statistics(
            region=region
        )
        
        return {
            "success": True,
            "region": region,
            "realtime_statistics": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取实时统计失败: {str(e)}")


@router.get("/trends")
async def get_trend_statistics(
    region: Optional[str] = Query("CN", description="地区"),
    metric: Optional[str] = Query("winRate", description="指标: winRate, pickRate, banRate"),
    days: Optional[int] = Query(30, ge=7, le=90, description="分析天数")
):
    """
    获取趋势统计
    
    - **region**: 地区
    - **metric**: 指标（winRate, pickRate, banRate）
    - **days**: 分析天数（7-90）
    """
    try:
        trends = await statistics_service.get_trend_statistics(
            region=region,
            metric=metric,
            days=days
        )
        
        return {
            "success": True,
            "region": region,
            "metric": metric,
            "period": f"{days}天",
            "trends": trends
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取趋势统计失败: {str(e)}")
