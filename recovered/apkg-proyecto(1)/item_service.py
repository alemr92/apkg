"""Item service layer."""
from app.models.item import Item, ItemCreate
from app.repositories.item_repository import ItemRepository


class ItemService:
    """Business logic for items."""

    def __init__(self):
        self.repository = ItemRepository()

    def get_all(self, skip: int = 0, limit: int = 100) -> list[Item]:
        """Get all items with pagination."""
        return self.repository.find_all(skip=skip, limit=limit)

    def get_by_id(self, item_id: int) -> Item | None:
        """Get item by ID."""
        return self.repository.find_by_id(item_id)

    def create(self, data: ItemCreate) -> Item:
        """Create a new item."""
        return self.repository.save(data)
