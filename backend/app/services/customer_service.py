from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.models.customer import Customer
from app.schemas.customer import CustomerCreate, CustomerUpdate


class CustomerService:
    def __init__(self, db: Session):
        self.db = db

    def list_customers(self, skip: int = 0, limit: int = 100) -> list[Customer]:
        stmt = select(Customer).order_by(Customer.id).offset(skip).limit(limit)
        return list(self.db.scalars(stmt).all())

    def get_customer(self, customer_id: int) -> Customer:
        customer = self.db.get(Customer, customer_id)
        if not customer:
            raise NotFoundError("Customer", customer_id)
        return customer

    def get_by_email(self, email: str) -> Customer | None:
        stmt = select(Customer).where(Customer.email == email.lower())
        return self.db.scalars(stmt).first()

    def create_customer(self, data: CustomerCreate) -> Customer:
        email = str(data.email).lower()
        if self.get_by_email(email):
            raise ConflictError(f"Customer with email '{email}' already exists")

        customer = Customer(
            name=data.name,
            email=email,
            phone=data.phone,
            address=data.address,
        )
        self.db.add(customer)
        try:
            self.db.commit()
            self.db.refresh(customer)
        except IntegrityError:
            self.db.rollback()
            raise ConflictError(f"Customer with email '{email}' already exists") from None
        return customer

    def update_customer(self, customer_id: int, data: CustomerUpdate) -> Customer:
        customer = self.get_customer(customer_id)
        update_data = data.model_dump(exclude_unset=True)
        if "email" in update_data and update_data["email"]:
            email = str(update_data["email"]).lower()
            existing = self.get_by_email(email)
            if existing and existing.id != customer_id:
                raise ConflictError(f"Customer with email '{email}' already exists")
            update_data["email"] = email
        for field, value in update_data.items():
            setattr(customer, field, value)
        try:
            self.db.commit()
            self.db.refresh(customer)
        except IntegrityError:
            self.db.rollback()
            raise ConflictError("Customer email must be unique") from None
        return customer

    def delete_customer(self, customer_id: int) -> None:
        customer = self.get_customer(customer_id)
        self.db.delete(customer)
        try:
            self.db.commit()
        except IntegrityError:
            self.db.rollback()
            raise ConflictError(
                "Cannot delete customer with existing orders"
            ) from None
