"""Item model."""
from pydantic import BaseModel


class ItemCreate(BaseModel):
    """Schema for creating an item."""
    name: str
    description: str | None = None
    price: float
    owner_id: int


class Item(BaseModel):
    """Item response model."""
    id: int
    name: str
    description: str | None = None
    price: float
    owner_id: int
    is_available: bool = True
