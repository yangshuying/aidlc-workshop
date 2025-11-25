"""
兑换服务
处理积分兑换相关业务逻辑
"""

from typing import List, Optional, Dict
from sqlalchemy.orm import Session
from ..models.shopping import Redemption, RedemptionItem
from ..models.user import CreditBalance, CreditTransaction
from ..models.product import Product
from .cart_service import CartService
from .error_handler import ErrorHandler
from .notification_service import notification_service

class RedemptionService:
    
    def __init__(self, db: Session):
        self.db = db
    
    def create_redemption_from_cart(self, user_id: str) -> Redemption:
        """从购物车创建兑换订单"""
        cart_service = CartService(self.db)
        cart_items = cart_service.get_cart_items(user_id)
        
        if not cart_items:
            raise ErrorHandler.validation_error({"cart": ["购物车为空"]})
        
        # 计算总积分和总商品数
        total_points = sum(item["total_points"] for item in cart_items)
        total_items = sum(item["quantity"] for item in cart_items)
        
        # 检查用户积分余额
        credit_balance = self.db.query(CreditBalance).filter(
            CreditBalance.user_id == user_id
        ).first()
        
        if not credit_balance or credit_balance.current_balance < total_points:
            raise ErrorHandler.insufficient_credits_error()
        
        # 检查库存
        for item in cart_items:
            product = self.db.query(Product).filter(Product.id == item["product_id"]).first()
            if not product or product.stock_quantity < item["quantity"]:
                raise ErrorHandler.insufficient_stock_error()
        
        # 创建兑换记录
        redemption = Redemption(
            user_id=user_id,
            total_points=total_points,
            total_items=total_items,
            status="pending"
        )
        self.db.add(redemption)
        self.db.flush()  # 获取 ID
        
        # 创建兑换项目
        for item in cart_items:
            redemption_item = RedemptionItem(
                redemption_id=redemption.id,
                product_id=item["product_id"],
                product_name=item["product_name"],
                quantity=item["quantity"],
                points_per_item=item["points_per_item"],
                total_points=item["total_points"]
            )
            self.db.add(redemption_item)
        
        # 扣除积分
        credit_balance.current_balance -= total_points
        credit_balance.total_spent += total_points
        
        # 记录积分交易
        credit_transaction = CreditTransaction(
            user_id=user_id,
            transaction_type="spend",
            amount=-total_points,
            balance_after=credit_balance.current_balance,
            reason="商品兑换",
            reference_id=redemption.id,
            reference_type="redemption"
        )
        self.db.add(credit_transaction)
        
        # 扣除库存
        for item in cart_items:
            product = self.db.query(Product).filter(Product.id == item["product_id"]).first()
            product.stock_quantity -= item["quantity"]
        
        # 清空购物车
        cart_service.clear_cart(user_id)
        
        self.db.commit()
        self.db.refresh(redemption)
        
        # 发送通知
        notification_service.send_credit_spent_notification(
            user_id, total_points, f"{total_items}件商品"
        )
        
        return redemption
    
    def confirm_redemption(self, redemption_id: str) -> Optional[Redemption]:
        """确认兑换订单"""
        redemption = self.db.query(Redemption).filter(Redemption.id == redemption_id).first()
        if not redemption:
            return None
        
        if redemption.status != "pending":
            raise ErrorHandler.validation_error({"status": ["订单状态不允许确认"]})
        
        redemption.status = "confirmed"
        self.db.commit()
        
        # 发送确认通知
        notification_service.send_redemption_confirmed_notification(
            redemption.user_id, redemption_id
        )
        
        return redemption
    
    def cancel_redemption(self, redemption_id: str) -> Optional[Redemption]:
        """取消兑换订单"""
        redemption = self.db.query(Redemption).filter(Redemption.id == redemption_id).first()
        if not redemption:
            return None
        
        if redemption.status != "pending":
            raise ErrorHandler.validation_error({"status": ["订单状态不允许取消"]})
        
        # 退还积分
        credit_balance = self.db.query(CreditBalance).filter(
            CreditBalance.user_id == redemption.user_id
        ).first()
        
        if credit_balance:
            credit_balance.current_balance += redemption.total_points
            credit_balance.total_spent -= redemption.total_points
            
            # 记录积分交易
            credit_transaction = CreditTransaction(
                user_id=redemption.user_id,
                transaction_type="adjust",
                amount=redemption.total_points,
                balance_after=credit_balance.current_balance,
                reason="兑换取消退款",
                reference_id=redemption_id,
                reference_type="redemption_cancel"
            )
            self.db.add(credit_transaction)
        
        # 退还库存
        redemption_items = self.db.query(RedemptionItem).filter(
            RedemptionItem.redemption_id == redemption_id
        ).all()
        
        for item in redemption_items:
            product = self.db.query(Product).filter(Product.id == item.product_id).first()
            if product:
                product.stock_quantity += item.quantity
        
        redemption.status = "cancelled"
        self.db.commit()
        
        return redemption
    
    def get_user_redemptions(
        self, 
        user_id: str, 
        status: Optional[str] = None,
        skip: int = 0,
        limit: int = 20
    ) -> List[Redemption]:
        """获取用户兑换记录"""
        query = self.db.query(Redemption).filter(Redemption.user_id == user_id)
        
        if status:
            query = query.filter(Redemption.status == status)
        
        return query.order_by(Redemption.created_at.desc()).offset(skip).limit(limit).all()
    
    def get_redemption_details(self, redemption_id: str) -> Optional[Dict]:
        """获取兑换详情"""
        redemption = self.db.query(Redemption).filter(Redemption.id == redemption_id).first()
        if not redemption:
            return None
        
        items = self.db.query(RedemptionItem).filter(
            RedemptionItem.redemption_id == redemption_id
        ).all()
        
        return {
            "redemption": {
                "id": redemption.id,
                "user_id": redemption.user_id,
                "total_points": redemption.total_points,
                "total_items": redemption.total_items,
                "status": redemption.status,
                "created_at": redemption.created_at.isoformat(),
                "updated_at": redemption.updated_at.isoformat()
            },
            "items": [
                {
                    "product_id": item.product_id,
                    "product_name": item.product_name,
                    "quantity": item.quantity,
                    "points_per_item": item.points_per_item,
                    "total_points": item.total_points
                }
                for item in items
            ]
        }
