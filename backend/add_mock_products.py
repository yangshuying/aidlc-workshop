#!/usr/bin/env python3
import sqlite3
import uuid
from datetime import datetime

def add_mock_products():
    conn = sqlite3.connect('awsomeshop.db')
    cursor = conn.cursor()
    
    # 清除现有产品数据
    cursor.execute("DELETE FROM products")
    
    # Mock产品数据
    products = [
        {
            'name': 'MacBook Pro 14寸',
            'description': '苹果MacBook Pro 14寸笔记本电脑，M3芯片，16GB内存，512GB存储',
            'points_required': 15000,
            'category': 'electronics',
            'stock_quantity': 5,
        },
        {
            'name': 'iPhone 15 Pro',
            'description': '苹果iPhone 15 Pro智能手机，256GB存储，钛金属材质',
            'points_required': 12000,
            'category': 'electronics',
            'stock_quantity': 10,
        },
        {
            'name': 'AirPods Pro',
            'description': '苹果AirPods Pro无线耳机，主动降噪，空间音频',
            'points_required': 2500,
            'category': 'electronics',
            'stock_quantity': 20,
        },
        {
            'name': '《深入理解计算机系统》',
            'description': '计算机科学经典教材，深入讲解计算机系统原理',
            'points_required': 150,
            'category': 'books',
            'stock_quantity': 50,
        },
        {
            'name': '《设计模式》',
            'description': '软件设计模式经典书籍，程序员必读',
            'points_required': 120,
            'category': 'books',
            'stock_quantity': 30,
        },
        {
            'name': 'AWS云服务T恤',
            'description': 'AWS官方T恤，100%纯棉，多种尺码可选',
            'points_required': 80,
            'category': 'clothing',
            'stock_quantity': 100,
        },
        {
            'name': 'AWS帽子',
            'description': 'AWS官方棒球帽，可调节尺寸',
            'points_required': 60,
            'category': 'clothing',
            'stock_quantity': 80,
        },
        {
            'name': '智能音箱',
            'description': 'AI智能音箱，支持语音控制，高品质音效',
            'points_required': 800,
            'category': 'home',
            'stock_quantity': 25,
        },
        {
            'name': '咖啡机',
            'description': '全自动咖啡机，支持多种咖啡制作模式',
            'points_required': 1200,
            'category': 'home',
            'stock_quantity': 15,
        },
        {
            'name': '无线充电器',
            'description': '15W快速无线充电器，支持多种设备',
            'points_required': 200,
            'category': 'electronics',
            'stock_quantity': 40,
        },
    ]
    
    # 插入产品数据
    for product in products:
        product_id = str(uuid.uuid4())
        now = datetime.now().isoformat()
        
        cursor.execute("""
            INSERT INTO products (
                id, name, description, points_required, category, 
                stock_quantity, status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            product_id,
            product['name'],
            product['description'],
            product['points_required'],
            product['category'],
            product['stock_quantity'],
            'active',
            now,
            now
        ))
    
    conn.commit()
    conn.close()
    
    print(f"Successfully added {len(products)} mock products to database")

if __name__ == "__main__":
    add_mock_products()
