#!/usr/bin/env python3
"""
Database initialization script for AWSomeShop
"""

import sqlite3
import os
from pathlib import Path

def init_database():
    """Initialize the database with schema and sample data"""
    
    # Database path - 使用相对路径
    script_dir = Path(__file__).parent
    db_path = script_dir.parent / "data" / "awsomeshop.db"
    db_path.parent.mkdir(parents=True, exist_ok=True)
    
    try:
        # Connect to database
        conn = sqlite3.connect(str(db_path))
        cursor = conn.cursor()
        
        # Create basic schema
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                cognito_user_id TEXT UNIQUE,
                email TEXT UNIQUE NOT NULL,
                full_name TEXT,
                department TEXT,
                role TEXT DEFAULT 'user',
                location TEXT,
                created_at TEXT,
                updated_at TEXT
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS products (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT,
                price INTEGER NOT NULL,
                stock INTEGER DEFAULT 0,
                category TEXT,
                image_url TEXT,
                created_at TEXT,
                updated_at TEXT
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS credit_balances (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                current_balance INTEGER DEFAULT 0,
                total_earned INTEGER DEFAULT 0,
                total_spent INTEGER DEFAULT 0,
                updated_at TEXT,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS shopping_carts (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                created_at TEXT,
                updated_at TEXT,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS orders (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                total INTEGER NOT NULL,
                status TEXT DEFAULT 'pending',
                created_at TEXT,
                updated_at TEXT,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # Insert sample data
        cursor.execute('''
            INSERT OR IGNORE INTO products (id, name, description, price, stock, category, created_at, updated_at) VALUES
            ('prod-001', 'AWS T-Shirt', 'Comfortable AWS branded t-shirt', 25, 100, 'Apparel', '2025-10-22T08:00:00Z', '2025-10-22T08:00:00Z'),
            ('prod-002', 'Cloud Coffee Mug', 'Perfect for your morning coffee', 15, 50, 'Drinkware', '2025-10-22T08:00:00Z', '2025-10-22T08:00:00Z'),
            ('prod-003', 'Tech Stickers Pack', 'Cool tech stickers for your laptop', 10, 200, 'Accessories', '2025-10-22T08:00:00Z', '2025-10-22T08:00:00Z')
        ''')
        
        # Add admin user
        cursor.execute('''
            INSERT OR IGNORE INTO users (id, cognito_user_id, email, full_name, department, role, location, created_at, updated_at) 
            VALUES ('admin-001', 'cognito-admin', 'admin@awsomeshop.com', 'System Admin', 'Engineering', 'admin', 'Headquarters', '2025-10-22T08:00:00Z', '2025-10-22T08:00:00Z')
        ''')
        
        cursor.execute('''
            INSERT OR IGNORE INTO credit_balances (id, user_id, current_balance, total_earned, total_spent, updated_at) 
            VALUES ('balance-admin', 'admin-001', 1000, 1000, 0, '2025-10-22T08:00:00Z')
        ''')
        
        cursor.execute('''
            INSERT OR IGNORE INTO shopping_carts (id, user_id, created_at, updated_at) 
            VALUES ('cart-admin', 'admin-001', '2025-10-22T08:00:00Z', '2025-10-22T08:00:00Z')
        ''')
        
        conn.commit()
        
        print(f"✅ Database initialized successfully at {db_path}")
        
        # Verify initialization
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM products")
        product_count = cursor.fetchone()[0]
        
        print(f"📊 Initialized with {user_count} users and {product_count} products")
        
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ Database initialization failed: {e}")
        return False

if __name__ == "__main__":
    init_database()
