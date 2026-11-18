"""Item routes."""
from fastapi import APIRouter, HTTPException
from app.models.item import Item, ItemCreate
from app.services.item_service import ItemService

router = APIRouter(tags=["items"])
service = ItemService()


@router.get("/items")
async def list_items(skip: int = 0, limit: int = 100):
    """List items with pagination."""
    return service.get_all(skip=skip, limit=limit)


@router.get("/items/{item_id}")
async def get_item(item_id: int):
    """Get item by ID."""
    item = service.get_by_id(item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@router.post("/items")
async def create_item(item: ItemCreate):
    """Create a new item."""
    return service.create(item)
