import os
from functools import lru_cache
from typing import Optional

from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()


class Settings(BaseSettings):
    """
    应用配置类
    """
    
    # 服务配置
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", 8000))
    DEBUG: bool = os.getenv("DEBUG", "True").lower() == "true"
    
    # Redis 配置
    REDIS_HOST: str = os.getenv("REDIS_HOST", "localhost")
    REDIS_PORT: int = int(os.getenv("REDIS_PORT", 6379))
    REDIS_PASSWORD: Optional[str] = os.getenv("REDIS_PASSWORD")
    REDIS_DB: int = int(os.getenv("REDIS_DB", 0))
    
    # Node.js 后端服务
    NODE_SERVICE_URL: str = os.getenv("NODE_SERVICE_URL", "http://localhost:5000")
    
    # 分析配置
    ANALYSIS_CACHE_TTL: int = int(os.getenv("ANALYSIS_CACHE_TTL", 3600))
    RECOMMENDATION_CACHE_TTL: int = int(os.getenv("RECOMMENDATION_CACHE_TTL", 1800))
    
    # 模型配置
    MODEL_PATH: str = os.getenv("MODEL_PATH", "./models")
    
    # 游戏配置
    GAME_REGIONS: list = ["CN", "KR", "NA", "EU", "global"]
    GAME_ROLES: list = ["上单", "打野", "中单", "ADC", "辅助"]
    
    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache
def get_settings() -> Settings:
    """
    获取配置单例
    """
    return Settings()


settings = get_settings()
