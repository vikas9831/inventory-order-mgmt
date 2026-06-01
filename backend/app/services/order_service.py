from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.exceptions import InsufficientStockError, NotFoundError
from app.models.order import Order, OrderItem, OrderStatus
from app.models.product import Product
from app.schemas.order import OrderCreate, OrderItemResponse, OrderResponse
from app.services.customer_service import CustomerService


class OrderService:
    def __init__(self, db: Session):
        self.db = db

    def list_orders(self, skip: int = 0, limit: int = 100) -> list[OrderResponse]:
        stmt = (
            select(Order)
            .options(
                selectinload(Order.items).selectinload(OrderItem.product),
                selectinload(Order.customer),
            )
            .order_by(Order.id.desc())
            .offset(skip)
            .limit(limit)
        )
        orders = list(self.db.scalars(stmt).all())
        return [self._to_response(o) for o in orders]

    def get_order(self, order_id: int) -> OrderResponse:
        order = self._fetch_order(order_id)
        return self._to_response(order)

    def _fetch_order(self, order_id: int) -> Order:
        stmt = (
            select(Order)
            .options(
                selectinload(Order.items).selectinload(OrderItem.product),
                selectinload(Order.customer),
            )
            .where(Order.id == order_id)
        )
        order = self.db.scalars(stmt).first()
        if not order:
            raise NotFoundError("Order", order_id)
        return order

    def create_order(self, data: OrderCreate) -> OrderResponse:
        CustomerService(self.db).get_customer(data.customer_id)

        product_ids = [item.product_id for item in data.items]
        if len(product_ids) != len(set(product_ids)):
            from app.core.exceptions import AppException

            raise AppException("Duplicate products in order are not allowed")

        stmt = (
            select(Product)
            .where(Product.id.in_(product_ids))
            .with_for_update()
        )
        products = {p.id: p for p in self.db.scalars(stmt).all()}

        for item in data.items:
            if item.product_id not in products:
                raise NotFoundError("Product", item.product_id)

        for item in data.items:
            product = products[item.product_id]
            if product.stock_quantity < item.quantity:
                raise InsufficientStockError(
                    product.name, product.stock_quantity, item.quantity
                )

        order = Order(
            customer_id=data.customer_id,
            status=OrderStatus.CONFIRMED,
            notes=data.notes,
            total_amount=Decimal("0"),
        )
        self.db.add(order)
        self.db.flush()

        total = Decimal("0")
        for item in data.items:
            product = products[item.product_id]
            line_total = product.price * item.quantity
            order_item = OrderItem(
                order_id=order.id,
                product_id=product.id,
                quantity=item.quantity,
                unit_price=product.price,
                line_total=line_total,
            )
            self.db.add(order_item)
            product.stock_quantity -= item.quantity
            total += line_total

        order.total_amount = total
        self.db.commit()

        order = self._fetch_order(order.id)
        return self._to_response(order)

    def _to_response(self, order: Order) -> OrderResponse:
        items = [
            OrderItemResponse(
                id=oi.id,
                product_id=oi.product_id,
                product_name=oi.product.name,
                quantity=oi.quantity,
                unit_price=oi.unit_price,
                line_total=oi.line_total,
            )
            for oi in order.items
        ]
        return OrderResponse(
            id=order.id,
            customer_id=order.customer_id,
            customer_name=order.customer.name,
            status=order.status,
            total_amount=order.total_amount,
            notes=order.notes,
            items=items,
            created_at=order.created_at,
            updated_at=order.updated_at,
        )
