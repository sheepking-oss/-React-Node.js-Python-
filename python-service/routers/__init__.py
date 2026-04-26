"""
路由模块
"""

from . import player_router
from . import hero_router
from . import team_router
from . import recommendation_router
from . import statistics_router
from . import patch_router

__all__ = [
    "player_router",
    "hero_router", 
    "team_router",
    "recommendation_router",
    "statistics_router",
    "patch_router",
]
