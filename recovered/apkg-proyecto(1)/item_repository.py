"""Item repository (data access layer)."""
from app.models.item import Item, ItemCreate


class ItemRepository:
    """In-memory item storage."""

    def __init__(self):
        self._items: dict[int, Item] = {}
        self._next_id = 1

    def find_all(self, skip: int = 0, limit: int = 100) -> list[Item]:
        """Get all items with pagination."""
        items = list(self._items.values())
        return items[skip:skip + limit]

    def find_by_id(self, item_id: int) -> Item | None:
        """Find item by ID."""
        return self._items.get(item_id)

    def save(self, data: ItemCreate) -> Item:
        """Save a new item."""
        item = Item(id=self._next_id, **data.model_dump())
        self._items[self._next_id] = item
        self._next_id += 1
        return item
