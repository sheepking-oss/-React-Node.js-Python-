import json
from typing import Any, Optional
from datetime import timedelta

import redis.asyncio as redis

from config import settings


class RedisClient:
    """
    Redis 异步客户端封装
    """
    
    _instance: Optional['RedisClient'] = None
    
    def __new__(cls) -> 'RedisClient':
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
        
        self._initialized = True
        self._client: Optional[redis.Redis] = None
    
    async def get_client(self) -> redis.Redis:
        """获取 Redis 客户端实例"""
        if self._client is None:
            self._client = redis.Redis(
                host=settings.REDIS_HOST,
                port=settings.REDIS_PORT,
                password=settings.REDIS_PASSWORD,
                db=settings.REDIS_DB,
                decode_responses=True,
            )
        return self._client
    
    async def ping(self) -> bool:
        """测试连接"""
        try:
            client = await self.get_client()
            return await client.ping()
        except Exception:
            return False
    
    async def get(self, key: str) -> Optional[Any]:
        """获取值（自动反序列化 JSON）"""
        try:
            client = await self.get_client()
            value = await client.get(key)
            if value is not None:
                return json.loads(value)
            return None
        except Exception as e:
            print(f"Redis get error: {e}")
            return None
    
    async def set(
        self, 
        key: str, 
        value: Any, 
        expire: Optional[int] = None
    ) -> bool:
        """设置值（自动序列化 JSON）"""
        try:
            client = await self.get_client()
            serialized = json.dumps(value, ensure_ascii=False)
            
            if expire:
                await client.setex(key, expire, serialized)
            else:
                await client.set(key, serialized)
            return True
        except Exception as e:
            print(f"Redis set error: {e}")
            return False
    
    async def delete(self, key: str) -> bool:
        """删除键"""
        try:
            client = await self.get_client()
            await client.delete(key)
            return True
        except Exception as e:
            print(f"Redis delete error: {e}")
            return False
    
    async def exists(self, key: str) -> bool:
        """检查键是否存在"""
        try:
            client = await self.get_client()
            return await client.exists(key) > 0
        except Exception as e:
            print(f"Redis exists error: {e}")
            return False
    
    async def expire(self, key: str, seconds: int) -> bool:
        """设置过期时间"""
        try:
            client = await self.get_client()
            await client.expire(key, seconds)
            return True
        except Exception as e:
            print(f"Redis expire error: {e}")
            return False
    
    async def keys(self, pattern: str = "*") -> list:
        """获取匹配的键"""
        try:
            client = await self.get_client()
            return await client.keys(pattern)
        except Exception as e:
            print(f"Redis keys error: {e}")
            return []
    
    async def flushdb(self) -> bool:
        """清空当前数据库"""
        try:
            client = await self.get_client()
            await client.flushdb()
            return True
        except Exception as e:
            print(f"Redis flushdb error: {e}")
            return False
    
    async def close(self):
        """关闭连接"""
        if self._client is not None:
            await self._client.close()
            self._client = None


# 全局实例
redis_client = RedisClient()


# 便捷函数
async def get_cache(key: str) -> Optional[Any]:
    """获取缓存"""
    return await redis_client.get(key)


async def set_cache(key: str, value: Any, ttl: Optional[int] = None) -> bool:
    """设置缓存"""
    return await redis_client.set(key, value, ttl)


async def delete_cache(key: str) -> bool:
    """删除缓存"""
    return await redis_client.delete(key)


async def clear_cache_pattern(pattern: str) -> int:
    """按模式清除缓存"""
    keys = await redis_client.keys(pattern)
    if keys:
        for key in keys:
            await redis_client.delete(key)
    return len(keys)
