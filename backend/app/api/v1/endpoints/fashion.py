"""Zenve Fashion BI endpoints — read-only analytics backed by the Fashion Django DB."""
from typing import Optional

from fastapi import APIRouter, Query

from app.services import fashion_service

router = APIRouter()


@router.get("/status")
def fashion_status():
    """Return Fashion DB connectivity and table presence status (33 schema tables)."""
    return fashion_service.get_status()


@router.get("/overview")
def fashion_overview(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Executive KPIs, trends, and operational health for the Fashion Dashboard."""
    return fashion_service.get_overview(start=start, end=end)


@router.get("/products")
def fashion_products(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Product catalog, collections, QA scores, featured flags, and unit/revenue sales."""
    return fashion_service.get_products(start=start, end=end)


@router.get("/orders")
def fashion_orders(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Orders, shipments, payment gateway outcomes, and return/refund requests."""
    return fashion_service.get_orders(start=start, end=end)


@router.get("/customers")
def fashion_customers(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Customer directory, retention/LTV, abandoned carts, and wishlist demand."""
    return fashion_service.get_customers(start=start, end=end)


@router.get("/inventory")
def fashion_inventory():
    """Size-level online/offline stock matrix, alerts, and inventory valuation."""
    return fashion_service.get_inventory()


@router.get("/showrooms")
def fashion_showrooms(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Showroom appointments, offline plan requests, and offline credit plans."""
    return fashion_service.get_showrooms(start=start, end=end)


@router.get("/online-sales")
def fashion_online_sales(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Online channel revenue, gateways, featured drop lift, and online credit plans."""
    return fashion_service.get_online_sales(start=start, end=end)


@router.get("/revenue")
def fashion_revenue(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Gross/net revenue attribution by designer, collection, category, city, and GST."""
    return fashion_service.get_revenue(start=start, end=end)


@router.get("/profitability")
def fashion_profitability(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Settlement payouts, take-rate commission, PG fees, reversals, and credit burn."""
    return fashion_service.get_profitability(start=start, end=end)


@router.get("/designers")
def fashion_designers():
    """Designer pipeline, KYC status, masked bank readiness, and credit wallets/statements."""
    return fashion_service.get_designers()


@router.get("/credits")
def fashion_credits(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Designer credit wallets, statements, online/offline plan catalogs, and requests."""
    return fashion_service.get_credits(start=start, end=end)


@router.get("/returns")
def fashion_returns(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Return requests, proof photo counts, restock status, and refund amounts."""
    return fashion_service.get_returns(start=start, end=end)


@router.get("/shipments")
def fashion_shipments(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Shipments tracking, courier splits, hub routing, and delivery rates."""
    return fashion_service.get_shipments(start=start, end=end)


@router.get("/payments")
def fashion_payments(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
):
    """Payment gateway transactions, success rate, and failures (signature excluded)."""
    return fashion_service.get_payments(start=start, end=end)


@router.get("/intent")
def fashion_intent():
    """Abandoned carts, wishlist demand signals, and daily featured selections."""
    return fashion_service.get_intent()


@router.get("/ops")
def fashion_ops():
    """Product media jobs/assets and designer email/event notification delivery health."""
    return fashion_service.get_ops()


@router.get("/employees")
def fashion_employees():
    """Fashion staff directory, designations, active headcount, and locations."""
    return fashion_service.get_employees()
