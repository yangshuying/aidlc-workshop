#!/usr/bin/env python3
"""
AWS Cognito User Pool 设置脚本
创建 AWSomeShop 应用所需的 Cognito User Pool 和 Client
"""

import boto3
import json
import os
from botocore.exceptions import ClientError

class CognitoSetup:
    def __init__(self, region='us-east-1'):
        self.region = region
        self.cognito_client = boto3.client('cognito-idp', region_name=region)
        self.user_pool_name = 'AWSomeShop-UserPool'
        self.client_name = 'AWSomeShop-Client'
        
    def create_user_pool(self):
        """创建 Cognito User Pool"""
        try:
            response = self.cognito_client.create_user_pool(
                PoolName=self.user_pool_name,
                Policies={
                    'PasswordPolicy': {
                        'MinimumLength': 8,
                        'RequireUppercase': True,
                        'RequireLowercase': True,
                        'RequireNumbers': True,
                        'RequireSymbols': False
                    }
                },
                AutoVerifiedAttributes=['email'],
                UsernameAttributes=['email'],
                Schema=[
                    {
                        'Name': 'email',
                        'AttributeDataType': 'String',
                        'Required': True,
                        'Mutable': True
                    },
                    {
                        'Name': 'name',
                        'AttributeDataType': 'String',
                        'Required': True,
                        'Mutable': True
                    },
                    {
                        'Name': 'department',
                        'AttributeDataType': 'String',
                        'Required': False,
                        'Mutable': True
                    }
                ]
            )
            
            user_pool_id = response['UserPool']['Id']
            print(f"✅ User Pool 创建成功: {user_pool_id}")
            return user_pool_id
            
        except ClientError as e:
            if e.response['Error']['Code'] == 'InvalidParameterException':
                print(f"❌ User Pool 创建失败: {e}")
            raise
    
    def create_user_pool_client(self, user_pool_id):
        """创建 User Pool Client"""
        try:
            response = self.cognito_client.create_user_pool_client(
                UserPoolId=user_pool_id,
                ClientName=self.client_name,
                GenerateSecret=False,
                ExplicitAuthFlows=[
                    'ADMIN_NO_SRP_AUTH',
                    'USER_PASSWORD_AUTH'
                ],
                SupportedIdentityProviders=['COGNITO'],
                ReadAttributes=['email', 'name', 'department'],
                WriteAttributes=['name', 'department']
            )
            
            client_id = response['UserPoolClient']['ClientId']
            print(f"✅ User Pool Client 创建成功: {client_id}")
            return client_id
            
        except ClientError as e:
            print(f"❌ User Pool Client 创建失败: {e}")
            raise
    
    def create_user_groups(self, user_pool_id):
        """创建用户组"""
        groups = [
            {
                'GroupName': 'admin',
                'Description': '管理员组 - 拥有完全访问权限'
            },
            {
                'GroupName': 'employee', 
                'Description': '员工组 - 基本访问权限'
            }
        ]
        
        for group in groups:
            try:
                self.cognito_client.create_group(
                    GroupName=group['GroupName'],
                    UserPoolId=user_pool_id,
                    Description=group['Description']
                )
                print(f"✅ 用户组创建成功: {group['GroupName']}")
            except ClientError as e:
                if e.response['Error']['Code'] == 'GroupExistsException':
                    print(f"⚠️ 用户组已存在: {group['GroupName']}")
                else:
                    print(f"❌ 用户组创建失败: {e}")
    
    def save_config(self, user_pool_id, client_id):
        """保存配置到文件"""
        config = {
            'aws_region': self.region,
            'cognito_user_pool_id': user_pool_id,
            'cognito_client_id': client_id,
            'cognito_user_pool_name': self.user_pool_name,
            'cognito_client_name': self.client_name
        }
        
        config_path = os.path.join(os.path.dirname(__file__), 'cognito_config.json')
        with open(config_path, 'w') as f:
            json.dump(config, f, indent=2)
        
        print(f"✅ 配置已保存到: {config_path}")
        return config
    
    def setup(self):
        """执行完整设置"""
        print(f"🚀 开始设置 AWS Cognito (区域: {self.region})")
        
        try:
            # 创建 User Pool
            user_pool_id = self.create_user_pool()
            
            # 创建 User Pool Client
            client_id = self.create_user_pool_client(user_pool_id)
            
            # 创建用户组
            self.create_user_groups(user_pool_id)
            
            # 保存配置
            config = self.save_config(user_pool_id, client_id)
            
            print("\n🎉 Cognito 设置完成！")
            print(f"User Pool ID: {user_pool_id}")
            print(f"Client ID: {client_id}")
            
            return config
            
        except Exception as e:
            print(f"❌ 设置失败: {e}")
            raise

if __name__ == '__main__':
    setup = CognitoSetup()
    setup.setup()
