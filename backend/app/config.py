"""
应用配置设置
支持 SQLite (开发) 和 AWS RDS (生产) 配置
"""

import os
from typing import Optional
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # 应用基础配置
    app_name: str = "AWSomeShop Backend"
    debug: bool = True
    version: str = "1.0.0"
    
    # 数据库配置
    database_url: str = "sqlite:///../data/awsomeshop.db"
    database_echo: bool = False
    
    # AWS RDS 配置 (生产环境)
    rds_host: Optional[str] = None
    rds_port: int = 5432
    rds_database: str = "awsomeshop"
    rds_username: Optional[str] = None
    rds_password: Optional[str] = None
    
    # AWS Cognito 配置
    aws_region: str = "us-east-1"
    cognito_user_pool_id: Optional[str] = None
    cognito_client_id: Optional[str] = None
    
    # JWT 配置
    jwt_secret_key: str = "your-secret-key-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 30
    
    # CORS 配置
    cors_origins: list = ["http://localhost:3000", "http://127.0.0.1:3000"]
    
    # 本地开发配置
    use_mock_cognito: bool = True
    
    class Config:
        env_file = ".env"
        case_sensitive = False
    
    @property
    def get_database_url(self) -> str:
        """获取数据库连接 URL"""
        if self.rds_host and self.rds_username and self.rds_password:
            # 使用 AWS RDS
            return f"postgresql://{self.rds_username}:{self.rds_password}@{self.rds_host}:{self.rds_port}/{self.rds_database}"
        else:
            # 使用 SQLite
            return self.database_url
    
    def load_cognito_config(self):
        """从配置文件加载 Cognito 配置"""
        try:
            import json
            config_path = os.path.join(os.path.dirname(__file__), "../aws/cognito_config.json")
            if os.path.exists(config_path):
                with open(config_path, 'r') as f:
                    config = json.load(f)
                    self.cognito_user_pool_id = config.get('cognito_user_pool_id')
                    self.cognito_client_id = config.get('cognito_client_id')
                    self.aws_region = config.get('aws_region', self.aws_region)
        except Exception as e:
            print(f"警告: 无法加载 Cognito 配置: {e}")

# 全局设置实例
settings = Settings()
settings.load_cognito_config()
