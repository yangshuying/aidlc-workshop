"""
购物车服务
处理购物车相关业务逻辑
"""

from typing import List, Optional, Dict
from sqlalchemy.orm import Session
from ..models.shopping import ShoppingCart, CartItem
from ..models.product import Product
from .database_service import DatabaseService
from .error_handler import ErrorHandler

class CartService:
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_or_create_cart(self, user_id: str) -> ShoppingCart:
        """获取或创建用户购物车"""
        cart = self.db.query(ShoppingCart).filter(ShoppingCart.user_id == user_id).first()
        if not cart:
            cart = ShoppingCart(user_id=user_id)
            self.db.add(cart)
            self.db.commit()
            self.db.refresh(cart)
        return cart
    
    def add_to_cart(self, user_id: str, product_id: str, quantity: int) -> CartItem:
        """添加商品到购物车"""
        # 验证产品存在且有库存
        product = self.db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise ErrorHandler.not_found_error("产品")
        
        if product.status != "active":
            raise ErrorHandler.validation_error({"product": ["产品不可用"]})
        
        if product.stock_quantity < quantity:
            raise ErrorHandler.insufficient_stock_error()
        
        # 获取购物车
        cart = self.get_or_create_cart(user_id)
        
        # 检查是否已存在该商品
        existing_item = self.db.query(CartItem).filter(
            CartItem.cart_id == cart.id,
            CartItem.product_id == product_id
        ).first()
        
        if existing_item:
            # 更新数量
            new_quantity = existing_item.quantity + quantity
            if product.stock_quantity < new_quantity:
                raise ErrorHandler.insufficient_stock_error()
            
            existing_item.quantity = new_quantity
            self.db.commit()
            return existing_item
        else:
            # 创建新项目
            cart_item = CartItem(
                cart_id=cart.id,
                product_id=product_id,
                quantity=quantity,
                points_per_item=product.points_required
            )
            self.db.add(cart_item)
            self.db.commit()
            self.db.refresh(cart_item)
            return cart_item
    
    def update_cart_item(self, user_id: str, product_id: str, quantity: int) -> Optional[CartItem]:
        """更新购物车商品数量"""
        cart = self.get_or_create_cart(user_id)
        cart_item = self.db.query(CartItem).filter(
            CartItem.cart_id == cart.id,
            CartItem.product_id == product_id
        ).first()
        
        if not cart_item:
            return None
        
        if quantity <= 0:
            # 删除商品
            self.db.delete(cart_item)
            self.db.commit()
            return None
        
        # 检查库存
        product = self.db.query(Product).filter(Product.id == product_id).first()
        if product and product.stock_quantity < quantity:
            raise ErrorHandler.insufficient_stock_error()
        
        cart_item.quantity = quantity
        self.db.commit()
        return cart_item
    
    def remove_from_cart(self, user_id: str, product_id: str) -> bool:
        """从购物车移除商品"""
        cart = self.get_or_create_cart(user_id)
        cart_item = self.db.query(CartItem).filter(
            CartItem.cart_id == cart.id,
            CartItem.product_id == product_id
        ).first()
        
        if cart_item:
            self.db.delete(cart_item)
            self.db.commit()
            return True
        return False
    
    def get_cart_items(self, user_id: str) -> List[Dict]:
        """获取购物车商品列表"""
        cart = self.get_or_create_cart(user_id)
        items = self.db.query(CartItem).filter(CartItem.cart_id == cart.id).all()
        
        result = []
        for item in items:
            product = self.db.query(Product).filter(Product.id == item.product_id).first()
            if product:
                result.append({
                    "product_id": product.id,
                    "product_name": product.name,
                    "points_per_item": item.points_per_item,
                    "quantity": item.quantity,
                    "total_points": item.points_per_item * item.quantity,
                    "stock_available": product.stock_quantity,
                    "added_at": item.added_at.isoformat()
                })
        return result
    
    def clear_cart(self, user_id: str) -> bool:
        """清空购物车"""
        cart = self.get_or_create_cart(user_id)
        self.db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
        self.db.commit()
        return True
    
    def get_cart_total(self, user_id: str) -> Dict:
        """获取购物车总计"""
        items = self.get_cart_items(user_id)
        total_items = sum(item["quantity"] for item in items)
        total_points = sum(item["total_points"] for item in items)
        
        return {
            "total_items": total_items,
            "total_points": total_points,
            "item_count": len(items)
        }
