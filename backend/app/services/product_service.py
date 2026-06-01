from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate


class ProductService:
    def __init__(self, db: Session):
        self.db = db

    def list_products(self, skip: int = 0, limit: int = 100) -> list[Product]:
        stmt = select(Product).order_by(Product.id).offset(skip).limit(limit)
        return list(self.db.scalars(stmt).all())

    def get_product(self, product_id: int) -> Product:
        product = self.db.get(Product, product_id)
        if not product:
            raise NotFoundError("Product", product_id)
        return product

    def get_by_sku(self, sku: str) -> Product | None:
        stmt = select(Product).where(Product.sku == sku.strip().upper())
        return self.db.scalars(stmt).first()

    def create_product(self, data: ProductCreate) -> Product:
        if self.get_by_sku(data.sku):
            raise ConflictError(f"Product with SKU '{data.sku}' already exists")

        product = Product(
            name=data.name,
            sku=data.sku,
            description=data.description,
            price=data.price,
            stock_quantity=data.stock_quantity,
        )
        self.db.add(product)
        try:
            self.db.commit()
            self.db.refresh(product)
        except IntegrityError:
            self.db.rollback()
            raise ConflictError(f"Product with SKU '{data.sku}' already exists") from None
        return product

    def update_product(self, product_id: int, data: ProductUpdate) -> Product:
        product = self.get_product(product_id)
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(product, field, value)
        self.db.commit()
        self.db.refresh(product)
        return product

    def delete_product(self, product_id: int) -> None:
        product = self.get_product(product_id)
        self.db.delete(product)
        self.db.commit()
