#!/usr/bin/env python3
import sqlite3
import uuid
from datetime import datetime

def create_test_user():
    conn = sqlite3.connect('awsomeshop.db')
    cursor = conn.cursor()
    
    # 检查是否已存在测试用户
    cursor.execute("SELECT id FROM users WHERE email = ?", ("test@example.com",))
    if cursor.fetchone():
        print("Test user already exists")
        return
    
    # 创建测试用户
    user_id = str(uuid.uuid4())
    cognito_id = str(uuid.uuid4())
    now = datetime.now().isoformat()
    
    cursor.execute("""
        INSERT INTO users (
            id, cognito_user_id, email, full_name, department, 
            role, location, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        cognito_id,
        "test@example.com",
        "测试用户",
        "Engineering",
        "employee",
        "Beijing",
        "active",
        now,
        now
    ))
    
    conn.commit()
    conn.close()
    
    print("Test user created successfully")
    print("Email: test@example.com")
    print("Role: employee")

if __name__ == "__main__":
    create_test_user()
