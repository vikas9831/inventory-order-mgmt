"""Seed sample data for development. Run: python -m scripts.seed"""
import sys
from decimal import Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from sqlalchemy import func, select

from app.database import SessionLocal
from app.models.customer import Customer
from app.models.product import Product


def seed():
    db = SessionLocal()
    try:
        count = db.scalar(select(func.count()).select_from(Product))
        if count and count > 0:
            print("Database already seeded.")
            return

        products = [
            Product(name="Wireless Mouse", sku="WM-001", description="Ergonomic wireless mouse", price=Decimal("29.99"), stock_quantity=150),
            Product(name="Mechanical Keyboard", sku="KB-002", description="RGB mechanical keyboard", price=Decimal("89.99"), stock_quantity=75),
            Product(name="USB-C Hub", sku="HUB-003", description="7-in-1 USB-C hub", price=Decimal("45.50"), stock_quantity=200),
            Product(name="Monitor Stand", sku="MS-004", description="Adjustable monitor stand", price=Decimal("35.00"), stock_quantity=50),
            Product(name="Webcam HD", sku="WC-005", description="1080p webcam", price=Decimal("59.99"), stock_quantity=30),
        ]
        customers = [
            Customer(name="Alice Johnson", email="alice@example.com", phone="+1-555-0101", address="123 Main St"),
            Customer(name="Bob Smith", email="bob@example.com", phone="+1-555-0102", address="456 Oak Ave"), Customer(name="Carol Williams", email="carol@example.com", phone="+1-555-0103", address="789 Pine Rd"),
        ]
        db.add_all(products)
        db.add_all(customers)
        db.commit()
        print("Seeded 5 products and 3 customers.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
