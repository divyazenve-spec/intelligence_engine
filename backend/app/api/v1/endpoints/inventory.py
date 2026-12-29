"""Inventory endpoints: list and upsert inventory items.

Note: inventory is currently held in-process memory (no DB table yet).
"""
import json
from typing import Any, Optional

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

router = APIRouter()

# In-process store (starts empty; populate via /api/v1/inventory/save)
INVENTORY_ITEMS: list[dict] = []


class InventoryItemIn(BaseModel):
    sku: Optional[str] = ""
    name: Optional[str] = "New Product"
    category: Optional[str] = "General"
    quantity: Optional[int] = 0
    reorderLevel: Optional[int] = 10
    unitPrice: Optional[float] = 0.0


class InventoryBody(BaseModel):
    data: Optional[InventoryItemIn] = None


@router.get("")
@router.post("")
def load_inventory():
    """Return the full inventory list."""
    return {"items": INVENTORY_ITEMS, "mode": "live"}


@router.post("/save")
def save_inventory(body: InventoryBody):
    """Upsert an inventory item by SKU."""
    data = body.data
    if not data:
        return JSONResponse({"error": "No data provided"}, status_code=400)
    sku = (data.sku or "").strip()
    existing = next((item for item in INVENTORY_ITEMS if item["sku"].lower() == sku.lower()), None)
    if existing:
        existing["name"] = data.name or existing["name"]
        existing["category"] = data.category or existing["category"]
        existing["quantity"] = data.quantity if data.quantity is not None else existing["quantity"]
        existing["reorder_level"] = data.reorderLevel if data.reorderLevel is not None else existing["reorder_level"]
        existing["unit_price"] = data.unitPrice if data.unitPrice is not None else existing["unit_price"]
        return {"success": True, "item": existing}

    new_item = {
        "id": len(INVENTORY_ITEMS) + 1,
        "sku": sku or f"ZV-{len(INVENTORY_ITEMS) + 1:03d}",
        "name": data.name,
        "category": data.category,
        "quantity": data.quantity,
        "reorder_level": data.reorderLevel,
        "unit_price": data.unitPrice,
    }
    INVENTORY_ITEMS.append(new_item)
    return {"success": True, "item": new_item}
