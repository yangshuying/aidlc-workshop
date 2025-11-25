"""
数据库连接和会话管理
支持 SQLite 和 PostgreSQL
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from .config import settings

# 创建数据库引擎
engine = create_engine(
    settings.get_database_url,
    echo=settings.database_echo,
    # SQLite 特定配置
    connect_args={"check_same_thread": False} if "sqlite" in settings.get_database_url else {}
)

# 创建会话工厂
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 创建基础模型类
Base = declarative_base()

def get_db() -> Session:
    """获取数据库会话"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """初始化数据库表"""
    Base.metadata.create_all(bind=engine)
