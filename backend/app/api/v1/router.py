"""API v1 router — aggregates all endpoint routers."""
from fastapi import APIRouter

from app.api.v1.endpoints import auth, chat, clinics_analytics, copilot, customers_analytics, dashboard, domains, fashion_analytics, health, inventory, inventory_analytics, logistics_analytics, operations_analytics, pets_analytics, pharmacy_analytics, pipeline, predict, sales, sales_analytics, services_analytics, vendors_analytics, zippy

router = APIRouter()

# Admin Authentication
router.include_router(auth.router, prefix="/auth", tags=["auth"])

# Real-time Sales Analytics (all 10 modules connected to zenve_main_db)
router.include_router(sales_analytics.router, prefix="/analytics", tags=["analytics"])

# Real-time Orders & Operations Analytics (all 8 modules connected to zenve_main_db)
router.include_router(operations_analytics.router, prefix="/operations", tags=["operations"])

# Real-time Product & Inventory Analytics (all 11 modules connected to zenve_main_db)
router.include_router(inventory_analytics.router, prefix="/inventory-analytics", tags=["inventory-analytics"])

# Real-time Pharmacy Analytics (all 10 modules connected to zenve_main_db)
router.include_router(pharmacy_analytics.router, prefix="/pharmacy-analytics", tags=["pharmacy-analytics"])

# Real-time Services & Clinical Analytics (all 9 modules connected to zenve_main_db)
router.include_router(services_analytics.router, prefix="/services-analytics", tags=["services-analytics"])

# Real-time Clinics & Hospitals Analytics (all 10 modules connected to zenve_main_db)
router.include_router(clinics_analytics.router, prefix="/clinics-analytics", tags=["clinics-analytics"])

# Real-time Customer Analytics (all 11 modules connected to zenve_main_db)
router.include_router(customers_analytics.router, prefix="/customers-analytics", tags=["customers-analytics"])

# Real-time Pets & Pet Health Analytics (all 9 modules connected to zenve_main_db)
router.include_router(pets_analytics.router, prefix="/pets-analytics", tags=["pets-analytics"])

# Real-time Vendor & Procurement Analytics (all 10 modules connected to zenve_main_db)
router.include_router(vendors_analytics.router, prefix="/vendors-analytics", tags=["vendors-analytics"])

# Real-time Logistics & Delivery Analytics (all 9 modules connected to zenve_main_db)
router.include_router(logistics_analytics.router, prefix="/logistics-analytics", tags=["logistics-analytics"])

# Real-time Fashion Analytics (all 9 modules connected to zenve_main_db)
router.include_router(fashion_analytics.router, prefix="/fashion-analytics", tags=["fashion-analytics"])

# Autonomous Multi-Agent Executive Co-Pilot (Text-to-Action)
router.include_router(copilot.router, prefix="/copilot", tags=["copilot"])

# Zippy Operations & Doctors Synchronization
router.include_router(zippy.router, prefix="/zippy", tags=["zippy"])

# Dashboard / data (Live MySQL sales + metrics)
router.add_api_route("/data", dashboard.load_data, methods=["GET", "POST"], tags=["dashboard"])

# All 23 Domains REST CRUD (Direct MySQL)
router.include_router(domains.router, tags=["domains"])

# Health
router.include_router(health.router, prefix="/health", tags=["health"])

# Sales
router.add_api_route("/sales/save", sales.save_sale, methods=["POST"], tags=["sales"])
router.add_api_route("/sales/import", sales.import_sales, methods=["POST"], tags=["sales"])

# AI
router.add_api_route("/ai/brief", chat.ai_brief, methods=["GET", "POST"], tags=["ai"])
router.add_api_route("/ai/recommendations", chat.ai_recommendations, methods=["GET", "POST"], tags=["ai"])
router.add_api_route("/ai/recommendations/execute", chat.execute_recommendation, methods=["POST"], tags=["ai"])

# Revenue Intelligence
router.add_api_route("/revenue/intelligence", chat.revenue_intelligence, methods=["GET", "POST"], tags=["revenue"])
router.add_api_route("/revenue/simulate", chat.revenue_simulate, methods=["POST"], tags=["revenue"])
router.add_api_route("/revenue/safeguards/apply", chat.revenue_apply_safeguard, methods=["POST"], tags=["revenue"])

# Inventory
router.add_api_route("/inventory", inventory.load_inventory, methods=["GET", "POST"], tags=["inventory"])
router.add_api_route("/inventory/save", inventory.save_inventory, methods=["POST"], tags=["inventory"])

# Pipeline
router.add_api_route("/pipeline/upload", pipeline.upload_dataset, methods=["POST"], tags=["pipeline"])
router.add_api_route("/pipeline/template", pipeline.download_template, methods=["GET"], tags=["pipeline"])
router.add_api_route("/pipeline/reset", pipeline.reset_to_sample, methods=["POST"], tags=["pipeline"])

# Predict (future ML)
router.add_api_route("/predict", predict.predict, methods=["POST"], tags=["predict"])
