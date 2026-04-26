from typing import Optional, List
from fastapi import APIRouter, HTTPException, Query, Path
from pydantic import BaseModel

from services.hero_service import HeroAnalysisService

router = APIRouter()
hero_service = HeroAnalysisService()


@router.get("/{hero_id}/stats")
async def get_hero_stats(
    hero_id: str = Path(..., description="英雄ID"),
    region: Optional[str] = Query("CN", description="地区"),
    version: Optional[str] = Query(None, description="版本")
):
    """
    获取英雄统计数据
    
    - **hero_id**: 英雄ID
    - **region**: 地区
    - **version**: 版本（可选）
    """
    try:
        stats = await hero_service.get_hero_stats(
            hero_id=hero_id,
            region=region,
            version=version
        )
        
        return {
            "success": True,
            "hero_id": hero_id,
            "stats": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取英雄统计失败: {str(e)}")


@router.get("/{hero_id}/win-rate-trend")
async def get_hero_win_rate_trend(
    hero_id: str = Path(..., description="英雄ID"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取英雄胜率趋势
    
    - **hero_id**: 英雄ID
    - **region**: 地区
    - **days**: 分析天数（1-365）
    """
    try:
        trend = await hero_service.get_hero_win_rate_trend(
            hero_id=hero_id,
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "hero_id": hero_id,
            "win_rate_trend": trend
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取胜率趋势失败: {str(e)}")


@router.get("/ranking")
async def get_hero_ranking(
    region: Optional[str] = Query("CN", description="地区"),
    sort_by: Optional[str] = Query("winRate", description="排序方式: winRate, pickRate, banRate, kda"),
    role: Optional[str] = Query(None, description="位置过滤"),
    limit: Optional[int] = Query(20, ge=1, le=100, description="返回数量")
):
    """
    获取英雄排名
    
    - **region**: 地区
    - **sort_by**: 排序方式（winRate, pickRate, banRate, kda）
    - **role**: 位置过滤（可选）
    - **limit**: 返回数量（1-100）
    """
    try:
        ranking = await hero_service.get_hero_ranking(
            region=region,
            sort_by=sort_by,
            role=role,
            limit=limit
        )
        
        return {
            "success": True,
            "region": region,
            "sort_by": sort_by,
            "ranking": ranking
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取英雄排名失败: {str(e)}")


@router.get("/{hero_id}/counters")
async def get_hero_counters(
    hero_id: str = Path(..., description="英雄ID"),
    region: Optional[str] = Query("CN", description="地区"),
    limit: Optional[int] = Query(10, ge=1, le=20, description="返回数量")
):
    """
    获取英雄克制关系
    
    - **hero_id**: 英雄ID
    - **region**: 地区
    - **limit**: 返回数量（1-20）
    """
    try:
        counters = await hero_service.get_hero_counters(
            hero_id=hero_id,
            region=region,
            limit=limit
        )
        
        return {
            "success": True,
            "hero_id": hero_id,
            "counters": counters
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取克制关系失败: {str(e)}")


@router.get("/{hero_id}/synergies")
async def get_hero_synergies(
    hero_id: str = Path(..., description="英雄ID"),
    region: Optional[str] = Query("CN", description="地区"),
    limit: Optional[int] = Query(10, ge=1, le=20, description="返回数量")
):
    """
    获取英雄配合关系
    
    - **hero_id**: 英雄ID
    - **region**: 地区
    - **limit**: 返回数量（1-20）
    """
    try:
        synergies = await hero_service.get_hero_synergies(
            hero_id=hero_id,
            region=region,
            limit=limit
        )
        
        return {
            "success": True,
            "hero_id": hero_id,
            "synergies": synergies
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取配合关系失败: {str(e)}")


@router.get("/compare")
async def compare_heroes(
    hero_ids: List[str] = Query(..., description="英雄ID列表（2-5个）"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    对比多个英雄
    
    - **hero_ids**: 英雄ID列表（2-5个）
    - **region**: 地区
    - **days**: 分析天数
    """
    if len(hero_ids) < 2 or len(hero_ids) > 5:
        raise HTTPException(status_code=400, detail="请选择2-5个英雄进行对比")
    
    try:
        comparison = await hero_service.compare_heroes(
            hero_ids=hero_ids,
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "hero_ids": hero_ids,
            "comparison": comparison
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"英雄对比失败: {str(e)}")


@router.get("/list")
async def get_hero_list(
    region: Optional[str] = Query("CN", description="地区"),
    role: Optional[str] = Query(None, description="位置过滤"),
    search: Optional[str] = Query(None, description="搜索关键词")
):
    """
    获取英雄列表
    
    - **region**: 地区
    - **role**: 位置过滤（可选）
    - **search**: 搜索关键词（可选）
    """
    try:
        heroes = await hero_service.get_hero_list(
            region=region,
            role=role,
            search=search
        )
        
        return {
            "success": True,
            "total": len(heroes),
            "heroes": heroes
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取英雄列表失败: {str(e)}")


@router.get("/{hero_id}/role-performance")
async def get_hero_role_performance(
    hero_id: str = Path(..., description="英雄ID"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(30, ge=1, le=365, description="分析天数")
):
    """
    获取英雄在不同位置的表现
    
    - **hero_id**: 英雄ID
    - **region**: 地区
    - **days**: 分析天数
    """
    try:
        performance = await hero_service.get_hero_role_performance(
            hero_id=hero_id,
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "hero_id": hero_id,
            "role_performance": performance
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取位置表现失败: {str(e)}")
