from typing import Optional, List
from fastapi import APIRouter, HTTPException, Query, Path
from pydantic import BaseModel

from services.patch_service import PatchAnalysisService

router = APIRouter()
patch_service = PatchAnalysisService()


@router.get("/list")
async def get_patch_list(
    region: Optional[str] = Query("CN", description="地区"),
    limit: Optional[int] = Query(10, ge=1, le=50, description="返回数量")
):
    """
    获取版本列表
    
    - **region**: 地区
    - **limit**: 返回数量（1-50）
    """
    try:
        patches = await patch_service.get_patch_list(
            region=region,
            limit=limit
        )
        
        return {
            "success": True,
            "total": len(patches),
            "patches": patches
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取版本列表失败: {str(e)}")


@router.get("/{version}")
async def get_patch_analysis(
    version: str = Path(..., description="版本号"),
    region: Optional[str] = Query("CN", description="地区")
):
    """
    获取版本分析
    
    - **version**: 版本号
    - **region**: 地区
    """
    try:
        analysis = await patch_service.get_patch_analysis(
            version=version,
            region=region
        )
        
        return {
            "success": True,
            "version": version,
            "analysis": analysis
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取版本分析失败: {str(e)}")


@router.get("/{version}/hero-changes")
async def get_patch_hero_changes(
    version: str = Path(..., description="版本号"),
    region: Optional[str] = Query("CN", description="地区"),
    change_type: Optional[str] = Query(None, description="改动类型: buff, nerf, adjust")
):
    """
    获取版本英雄改动
    
    - **version**: 版本号
    - **region**: 地区
    - **change_type**: 改动类型（buff, nerf, adjust）
    """
    try:
        changes = await patch_service.get_patch_hero_changes(
            version=version,
            region=region,
            change_type=change_type
        )
        
        return {
            "success": True,
            "version": version,
            "hero_changes": changes
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取英雄改动失败: {str(e)}")


@router.get("/{version}/meta-shifts")
async def get_patch_meta_shifts(
    version: str = Path(..., description="版本号"),
    region: Optional[str] = Query("CN", description="地区"),
    days: Optional[int] = Query(14, ge=7, le=30, description="分析天数")
):
    """
    获取版本生态变化
    
    - **version**: 版本号
    - **region**: 地区
    - **days**: 分析天数（7-30）
    """
    try:
        shifts = await patch_service.get_patch_meta_shifts(
            version=version,
            region=region,
            days=days
        )
        
        return {
            "success": True,
            "version": version,
            "meta_shifts": shifts
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取生态变化失败: {str(e)}")


@router.get("/{version}/win-rate-changes")
async def get_patch_win_rate_changes(
    version: str = Path(..., description="版本号"),
    region: Optional[str] = Query("CN", description="地区"),
    role: Optional[str] = Query(None, description="位置过滤")
):
    """
    获取版本胜率变化
    
    - **version**: 版本号
    - **region**: 地区
    - **role**: 位置过滤（可选）
    """
    try:
        changes = await patch_service.get_patch_win_rate_changes(
            version=version,
            region=region,
            role=role
        )
        
        return {
            "success": True,
            "version": version,
            "win_rate_changes": changes
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取胜率变化失败: {str(e)}")


@router.get("/{version}/tier-list")
async def get_patch_tier_list(
    version: str = Path(..., description="版本号"),
    region: Optional[str] = Query("CN", description="地区"),
    role: Optional[str] = Query(None, description="位置过滤")
):
    """
    获取版本梯度表
    
    - **version**: 版本号
    - **region**: 地区
    - **role**: 位置过滤（可选）
    """
    try:
        tier_list = await patch_service.get_patch_tier_list(
            version=version,
            region=region,
            role=role
        )
        
        return {
            "success": True,
            "version": version,
            "tier_list": tier_list
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取梯度表失败: {str(e)}")


@router.get("/{version}/recommended-strategies")
async def get_patch_recommended_strategies(
    version: str = Path(..., description="版本号"),
    region: Optional[str] = Query("CN", description="地区")
):
    """
    获取版本推荐策略
    
    - **version**: 版本号
    - **region**: 地区
    """
    try:
        strategies = await patch_service.get_patch_recommended_strategies(
            version=version,
            region=region
        )
        
        return {
            "success": True,
            "version": version,
            "recommended_strategies": strategies
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取推荐策略失败: {str(e)}")


@router.get("/compare")
async def compare_patches(
    versions: List[str] = Query(..., description="版本号列表（2个）"),
    region: Optional[str] = Query("CN", description="地区")
):
    """
    对比版本
    
    - **versions**: 版本号列表（2个）
    - **region**: 地区
    """
    if len(versions) != 2:
        raise HTTPException(status_code=400, detail="请选择2个版本进行对比")
    
    try:
        comparison = await patch_service.compare_patches(
            version_1=versions[0],
            version_2=versions[1],
            region=region
        )
        
        return {
            "success": True,
            "versions": versions,
            "comparison": comparison
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"版本对比失败: {str(e)}")


@router.get("/{version}/item-changes")
async def get_patch_item_changes(
    version: str = Path(..., description="版本号"),
    region: Optional[str] = Query("CN", description="地区")
):
    """
    获取版本装备改动
    
    - **version**: 版本号
    - **region**: 地区
    """
    try:
        changes = await patch_service.get_patch_item_changes(
            version=version,
            region=region
        )
        
        return {
            "success": True,
            "version": version,
            "item_changes": changes
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取装备改动失败: {str(e)}")
