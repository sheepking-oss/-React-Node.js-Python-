import os
import sys
from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# 添加当前目录到路径
sys.path.append(str(Path(__file__).parent))

# 导入路由
from routers import (
    player_router,
    hero_router,
    team_router,
    recommendation_router,
    statistics_router,
    patch_router,
)

# 导入配置
from config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    应用生命周期管理
    """
    # 启动时的初始化
    print("🚀 启动 Python 分析服务...")
    print(f"📊 服务配置: {settings.model_dump()}")
    
    # 初始化 Redis 连接（如果需要）
    try:
        from utils.redis_client import redis_client
        await redis_client.ping()
        print("✅ Redis 连接成功")
    except Exception as e:
        print(f"⚠️  Redis 连接失败: {e}")
        print("💡 提示：Redis 非必需，但建议安装以启用缓存功能")
    
    yield
    
    # 关闭时的清理
    print("🔄 关闭 Python 分析服务...")


# 创建 FastAPI 应用
app = FastAPI(
    title="游戏数据分析平台 - Python 分析服务",
    description="提供战绩分析、英雄统计、阵容推荐和数据挖掘功能",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS 中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 全局异常处理
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """
    全局异常处理器
    """
    error_message = str(exc)
    status_code = 500
    
    if isinstance(exc, HTTPException):
        status_code = exc.status_code
        error_message = exc.detail
    
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "message": error_message,
            "path": request.url.path,
        }
    )


# 健康检查端点
@app.get("/health")
async def health_check():
    """
    健康检查接口
    """
    return {
        "status": "ok",
        "service": "python-analysis-service",
        "version": "1.0.0",
        "timestamp": str(__import__('datetime').datetime.now())
    }


# 根路由
@app.get("/")
async def root():
    """
    API 根路径
    """
    return {
        "name": "游戏数据分析平台 - Python 分析服务",
        "version": "1.0.0",
        "endpoints": {
            "player": "/api/player",
            "hero": "/api/hero",
            "team": "/api/team",
            "recommendation": "/api/recommendation",
            "statistics": "/api/statistics",
            "patch": "/api/patch",
        },
        "docs": {
            "swagger": "/docs",
            "redoc": "/redoc",
        }
    }


# 注册路由
app.include_router(
    player_router.router,
    prefix="/api/player",
    tags=["玩家分析"]
)

app.include_router(
    hero_router.router,
    prefix="/api/hero",
    tags=["英雄分析"]
)

app.include_router(
    team_router.router,
    prefix="/api/team",
    tags=["战队分析"]
)

app.include_router(
    recommendation_router.router,
    prefix="/api/recommendation",
    tags=["推荐系统"]
)

app.include_router(
    statistics_router.router,
    prefix="/api/statistics",
    tags=["数据统计"]
)

app.include_router(
    patch_router.router,
    prefix="/api/patch",
    tags=["版本分析"]
)


if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
    )
