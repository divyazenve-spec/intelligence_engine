"""Tests for Zenve Fashion BI endpoints (disconnected & live 33-table schema)."""
import json
from sqlalchemy import create_engine, text
from sqlalchemy.pool import StaticPool

from app.services import fashion_service

ALL_ENDPOINTS = [
    "/api/v1/fashion/status",
    "/api/v1/fashion/overview",
    "/api/v1/fashion/products",
    "/api/v1/fashion/orders",
    "/api/v1/fashion/customers",
    "/api/v1/fashion/inventory",
    "/api/v1/fashion/showrooms",
    "/api/v1/fashion/online-sales",
    "/api/v1/fashion/revenue",
    "/api/v1/fashion/profitability",
    "/api/v1/fashion/designers",
    "/api/v1/fashion/credits",
    "/api/v1/fashion/returns",
    "/api/v1/fashion/shipments",
    "/api/v1/fashion/payments",
    "/api/v1/fashion/intent",
    "/api/v1/fashion/ops",
    "/api/v1/fashion/employees",
]

SCHEMA_DDL = """
CREATE TABLE accounts_customer (id INTEGER PRIMARY KEY, phone_number TEXT, gender TEXT, date_of_birth TEXT, address TEXT, city TEXT, state TEXT, country TEXT, postal_code TEXT, profile_image TEXT, is_verified INT, created_at TEXT, updated_at TEXT, user_id INT);
CREATE TABLE accounts_customeraddress (id INTEGER PRIMARY KEY, full_name TEXT, phone_number TEXT, address_line1 TEXT, address_line2 TEXT, city TEXT, state TEXT, country TEXT, postal_code TEXT, is_default INT, created_at TEXT, customer_id INT);
CREATE TABLE accounts_employee (id INTEGER PRIMARY KEY, employee_id TEXT, phone_number TEXT, designation TEXT, gender TEXT, date_of_birth TEXT, address TEXT, city TEXT, state TEXT, country TEXT, postal_code TEXT, profile_image TEXT, is_active INT, joining_date TEXT, created_at TEXT, updated_at TEXT, user_id INT);
CREATE TABLE accounts_notificationread (id INTEGER PRIMARY KEY, notification_id TEXT, read_at TEXT, user_id INT);
CREATE TABLE cart_cart (id INTEGER PRIMARY KEY, created_at TEXT, updated_at TEXT, customer_id INT);
CREATE TABLE cart_cartitem (id INTEGER PRIMARY KEY, product_id INT, product_name TEXT, product_image TEXT, quantity INT, price REAL, size TEXT, color TEXT, created_at TEXT, updated_at TEXT, user_id INT, color_hex TEXT);
CREATE TABLE collections (id INTEGER PRIMARY KEY, name TEXT, slug TEXT, description TEXT, image TEXT, category TEXT, item_count INT, created_at TEXT);
CREATE TABLE daily_featured_selection (id INTEGER PRIMARY KEY, selection_date TEXT, category TEXT, slot_index INT, product_id INT, created_at TEXT, updated_at TEXT);
CREATE TABLE designer (id INTEGER PRIMARY KEY, designer_code TEXT, designer_name TEXT, brand_name TEXT, owner_name TEXT, email TEXT, phone TEXT, city TEXT, state TEXT, country TEXT, primary_category TEXT, tier TEXT, take_rate REAL, gst_number TEXT, kyc_status TEXT, kyc_verified_at TEXT, contract_start_date TEXT, contract_end_date TEXT, contract_signed INT, stage TEXT, is_active INT, logo TEXT, profile_image TEXT, description TEXT, website TEXT, instagram_url TEXT, facebook_url TEXT, created_at TEXT, updated_at TEXT, lead_source TEXT, sales_owner TEXT, next_followup_date TEXT, acquisition_cost REAL, renewal_likelihood TEXT, lost_reason TEXT, health_score REAL, follow_up_tasks TEXT, monthly_gmv REAL, lifetime_gmv REAL, sku_productivity REAL, offline_membership_plan TEXT, online_membership_plan TEXT, credit_points REAL, user_id INT, renewal_preference TEXT, fulfillment TEXT, gst_requested_at TEXT);
CREATE TABLE designer_account_details (id INTEGER PRIMARY KEY, account_holder_name TEXT, account_number TEXT, ifsc_code TEXT, pan_number TEXT, is_verified INT, created_at TEXT, updated_at TEXT, designer_id INT);
CREATE TABLE designer_credit_statement (id INTEGER PRIMARY KEY, description TEXT, channel TEXT, points REAL, date_str TEXT, created_at TEXT, designer_id INT, wallet_id INT);
CREATE TABLE designer_credit_wallet (id INTEGER PRIMARY KEY, online_credits REAL, offline_credits REAL, points_used REAL, online_plan TEXT, offline_plan TEXT, offline_pack_expiry TEXT, created_at TEXT, updated_at TEXT, designer_id INT);
CREATE TABLE designers_designeremail (id INTEGER PRIMARY KEY, event_key TEXT, kind TEXT, status TEXT, attempts INT, last_error TEXT, created_at TEXT, sent_at TEXT, designer_id INT, order_id INT, channel TEXT);
CREATE TABLE designers_designeremailnotification (id INTEGER PRIMARY KEY, event_key TEXT, event TEXT, payload TEXT, status TEXT, attempts INT, last_error TEXT, created_at TEXT, sent_at TEXT, designer_id INT);
CREATE TABLE offline_fashion_credit (id INTEGER PRIMARY KEY, plan TEXT, membership_price REAL, original_membership_price REAL, credit_points INT, included_catalogue INT, per_showroom INT, extra_catalogue INT, extra_per_showroom INT, min_days INT, average_sku INT, is_active INT, created_at TEXT, updated_at TEXT);
CREATE TABLE offline_plan_request (id INTEGER PRIMARY KEY, plan_name TEXT, price REAL, status TEXT, created_at TEXT, updated_at TEXT, designer_id INT, plan_id INT);
CREATE TABLE online_fashion_credit (id INTEGER PRIMARY KEY, plan TEXT, catalogue INT, products INT, credit_points INT, catalogue_charge_points INT, min_days INT, is_active INT, created_at TEXT, updated_at TEXT);
CREATE TABLE orders_order (id INTEGER PRIMARY KEY, order_number TEXT, subtotal REAL, discount REAL, shipping REAL, total REAL, payment_status TEXT, payment_method TEXT, order_status TEXT, shipping_full_name TEXT, shipping_phone TEXT, shipping_address_line1 TEXT, shipping_address_line2 TEXT, shipping_city TEXT, shipping_state TEXT, shipping_country TEXT, shipping_postal_code TEXT, estimated_delivery TEXT, created_at TEXT, updated_at TEXT, user_id INT, shipping_email TEXT, user_id_string TEXT);
CREATE TABLE orders_orderitem (id INTEGER PRIMARY KEY, product_id INT, product_name TEXT, product_image TEXT, quantity INT, price REAL, total REAL, size TEXT, color TEXT, created_at TEXT, order_id INT, product_data TEXT);
CREATE TABLE orders_returnrequest (id INTEGER PRIMARY KEY, status TEXT, reason TEXT, notes TEXT, staff_notes TEXT, pickup_full_name TEXT, pickup_phone TEXT, pickup_address TEXT, pickup_city TEXT, pickup_state TEXT, pickup_postal_code TEXT, refund_amount REAL, stock_restored_at TEXT, received_at TEXT, refunded_at TEXT, created_at TEXT, updated_at TEXT, customer_id INT, order_id INT);
CREATE TABLE orders_returnrequestimage (id INTEGER PRIMARY KEY, image TEXT, created_at TEXT, return_request_id INT);
CREATE TABLE orders_returnrequestitem (id INTEGER PRIMARY KEY, quantity INT, order_item_id INT, return_request_id INT);
CREATE TABLE orders_settlement (id INTEGER PRIMARY KEY, settlement_number TEXT, is_reversal INT, gmv REAL, take_rate REAL, commission_amount REAL, tax_amount REAL, payout_amount REAL, status TEXT, payout_reference TEXT, paid_at TEXT, reconciled_at TEXT, notes TEXT, created_at TEXT, updated_at TEXT, designer_id INT, order_id INT, order_item_id INT, return_request_id INT, batch_id TEXT, disbursed_by TEXT, payment_gateway_fee REAL, payout_channel TEXT, payout_method TEXT);
CREATE TABLE orders_shipment (id INTEGER PRIMARY KEY, tracking_number TEXT, order_number TEXT, customer_name TEXT, customer_avatar TEXT, courier TEXT, status TEXT, expected_delivery TEXT, origin_hub TEXT, destination_hub TEXT, destination_address TEXT, timeline TEXT, created_at TEXT, updated_at TEXT, order_id INT, customer_phone TEXT);
CREATE TABLE payments_payment (id INTEGER PRIMARY KEY, payment_id TEXT, gateway TEXT, amount REAL, currency TEXT, signature TEXT, status TEXT, gateway_order_id TEXT, created_at TEXT, updated_at TEXT, order_id INT, user_id INT);
CREATE TABLE product (id INTEGER PRIMARY KEY, product_name TEXT, sku TEXT, description TEXT, designer_id INT, category TEXT, subcategory TEXT, colour TEXT, size TEXT, material TEXT, mrp REAL, selling_price REAL, discount_percentage REAL, inventory_quantity INT, low_stock_threshold INT, fulfilment_location TEXT, fast_delivery INT, return_policy TEXT, status TEXT, is_active INT, is_live INT, primary_image TEXT, created_at TEXT, updated_at TEXT, damaged_quantity INT, in_transit_quantity INT, qa_score REAL, quarantined_quantity INT, reserved_quantity INT, returned_quantity INT, alt_text TEXT, barcode TEXT, bestseller INT, care TEXT, collection TEXT, dimensions TEXT, featured INT, gst_rate REAL, hsn TEXT, image TEXT, keywords TEXT, limited_edition INT, manufacturer TEXT, new_arrival INT, occasion TEXT, origin TEXT, pet_safety TEXT, qa_note TEXT, qa_scores TEXT, season TEXT, seo_description TEXT, seo_title TEXT, video TEXT, weight_g REAL, sales_channel TEXT, growth_social_promotion INT, growth_video_shoot INT, social_media_campaign_url TEXT, social_media_notes TEXT, social_media_shoot_date TEXT, social_media_status TEXT);
CREATE TABLE product_size_stock (id INTEGER PRIMARY KEY, size TEXT, online_quantity INT, offline_quantity INT, created_at TEXT, updated_at TEXT, product_id INT);
CREATE TABLE products_mediaasset (id INTEGER PRIMARY KEY, image TEXT, created_at TEXT, job_id INT);
CREATE TABLE products_mediajob (id INTEGER PRIMARY KEY, status TEXT, figma_url TEXT, notes TEXT, feedback TEXT, sent_at TEXT, updated_at TEXT, product_id INT);
CREATE TABLE products_productimage (id INTEGER PRIMARY KEY, position INT, image TEXT, product_id INT);
CREATE TABLE showroom_appointments (id INTEGER PRIMARY KEY, full_name TEXT, email TEXT, phone TEXT, preferred_date TEXT, preferred_time TEXT, guest_count INT, pet_name TEXT, pet_breed TEXT, service_interest TEXT, message TEXT, status TEXT, created_at TEXT);
CREATE TABLE wishlist_wishlist (id INTEGER PRIMARY KEY, created_at TEXT, customer_id INT, product_id INT);
CREATE TABLE wishlist_wishlistitem (id INTEGER PRIMARY KEY, product_id INT, created_at TEXT, user_id INT);
"""


def _build_temp_fashion_engine():
    eng = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    with eng.begin() as conn:
        for stmt in SCHEMA_DDL.split(";"):
            s = stmt.strip()
            if s:
                conn.execute(text(s))

        conn.execute(text("""
            INSERT INTO designer (id, designer_code, designer_name, brand_name, owner_name, city, primary_category, tier, take_rate, kyc_status, contract_signed, stage, is_active, health_score, monthly_gmv, lifetime_gmv)
            VALUES (1, 'DS-01', 'Aarav', 'PawCouture', 'Aarav', 'Bengaluru', 'Apparel', 'Gold', 20.0, 'verified', 1, 'Live', 1, 92, 50000, 150000),
                   (2, 'DS-02', 'Meera', 'FurLuxe', 'Meera', 'Mumbai', 'Accessories', 'Silver', 18.0, 'pending', 0, 'Onboarding', 1, 70, 0, 0)
        """))
        conn.execute(text("""
            INSERT INTO designer_account_details (id, account_holder_name, account_number, ifsc_code, pan_number, is_verified, designer_id)
            VALUES (1, 'PawCouture Pvt Ltd', '12345678909876', 'HDFC0001234', 'ABCDE1234F', 1, 1)
        """))
        conn.execute(text("""
            INSERT INTO designer_credit_wallet (id, online_credits, offline_credits, points_used, online_plan, offline_plan, designer_id)
            VALUES (1, 120, 40, 25, 'Pro Online', 'Showroom Starter', 1)
        """))
        conn.execute(text("""
            INSERT INTO designer_credit_statement (id, description, channel, points, date_str, created_at, designer_id, wallet_id)
            VALUES (1, 'Catalogue upload', 'online', -10, '2026-10-05', '2026-10-05T10:00:00', 1, 1),
                   (2, 'Plan topup', 'offline', 50, '2026-10-01', '2026-10-01T09:00:00', 1, 1)
        """))
        conn.execute(text("""
            INSERT INTO collections (id, name, slug, category, item_count, created_at)
            VALUES (1, 'Autumn Paws', 'autumn-paws', 'Apparel', 2, '2026-09-20')
        """))
        conn.execute(text("""
            INSERT INTO product (id, product_name, sku, designer_id, category, collection, mrp, selling_price, inventory_quantity, low_stock_threshold, fulfilment_location, status, is_active, is_live, qa_score, bestseller, featured, gst_rate, sales_channel, damaged_quantity, quarantined_quantity, reserved_quantity, in_transit_quantity, returned_quantity, growth_social_promotion, growth_video_shoot, social_media_status)
            VALUES (1, 'Velvet Jacket', 'PF-001', 1, 'Jackets', 'Autumn Paws', 4000, 3000, 12, 5, 'BLR-Hub', 'Active', 1, 1, 9.2, 1, 1, 12, 'online', 1, 0, 2, 0, 1, 1, 1, 'Completed'),
                   (2, 'Silk Bandana', 'PF-002', 2, 'Accessories', 'Autumn Paws', 1000, 800, 2, 5, 'MUM-Hub', 'Active', 1, 1, 8.0, 0, 0, 5, 'both', 0, 0, 0, 3, 0, 0, 0, 'Pending')
        """))
        conn.execute(text("""
            INSERT INTO product_size_stock (id, size, online_quantity, offline_quantity, updated_at, product_id)
            VALUES (1, 'M', 8, 4, '2026-10-05', 1), (2, 'S', 1, 1, '2026-10-05', 2)
        """))
        conn.execute(text("""
            INSERT INTO accounts_customer (id, phone_number, gender, city, state, is_verified, created_at, user_id)
            VALUES (1, '9999900001', 'Female', 'Bengaluru', 'KA', 1, '2026-09-01', 101),
                   (2, '9999900002', 'Male', 'Mumbai', 'MH', 0, '2026-09-15', 102)
        """))
        conn.execute(text("""
            INSERT INTO accounts_customeraddress (id, full_name, city, state, is_default, customer_id)
            VALUES (1, 'Riya Sharma', 'Bengaluru', 'KA', 1, 1)
        """))
        conn.execute(text("""
            INSERT INTO orders_order (id, order_number, subtotal, discount, shipping, total, payment_status, payment_method, order_status, shipping_full_name, shipping_city, shipping_state, created_at, user_id)
            VALUES (1, 'ORD-1001', 3000, 200, 100, 2900, 'paid', 'UPI', 'delivered', 'Riya Sharma', 'Bengaluru', 'KA', '2026-10-02T11:00:00', 101),
                   (2, 'ORD-1002', 1600, 0, 0, 1600, 'paid', 'Card', 'shipped', 'Riya Sharma', 'Bengaluru', 'KA', '2026-10-08T15:00:00', 101),
                   (3, 'ORD-1003', 800, 0, 50, 850, 'failed', 'UPI', 'cancelled', 'Karan Rao', 'Mumbai', 'MH', '2026-10-10T12:00:00', 102)
        """))
        conn.execute(text("""
            INSERT INTO orders_orderitem (id, product_id, product_name, quantity, price, total, size, color, created_at, order_id)
            VALUES (1, 1, 'Velvet Jacket', 1, 3000, 3000, 'M', 'Wine', '2026-10-02', 1),
                   (2, 2, 'Silk Bandana', 2, 800, 1600, 'S', 'Gold', '2026-10-08', 2)
        """))
        conn.execute(text("""
            INSERT INTO payments_payment (id, payment_id, gateway, amount, currency, signature, status, gateway_order_id, created_at, order_id, user_id)
            VALUES (1, 'pay_1', 'Razorpay', 2900, 'INR', 'TOP_SECRET_SIG_123', 'captured', 'gw_1', '2026-10-02', 1, 101),
                   (2, 'pay_2', 'Razorpay', 1600, 'INR', 'TOP_SECRET_SIG_456', 'captured', 'gw_2', '2026-10-08', 2, 101),
                   (3, 'pay_3', 'Razorpay', 850, 'INR', 'TOP_SECRET_SIG_789', 'failed', 'gw_3', '2026-10-10', 3, 102)
        """))
        conn.execute(text("""
            INSERT INTO orders_shipment (id, tracking_number, order_number, customer_name, courier, status, expected_delivery, origin_hub, destination_hub, updated_at, order_id)
            VALUES (1, 'TRK-01', 'ORD-1001', 'Riya Sharma', 'Delhivery', 'delivered', '2026-10-05', 'BLR', 'BLR', '2026-10-05', 1)
        """))
        conn.execute(text("""
            INSERT INTO orders_returnrequest (id, status, reason, pickup_full_name, pickup_city, refund_amount, created_at, customer_id, order_id)
            VALUES (1, 'pending', 'Size issue', 'Riya Sharma', 'Bengaluru', 500, '2026-10-09', 1, 2)
        """))
        conn.execute(text("INSERT INTO orders_returnrequestitem (id, quantity, order_item_id, return_request_id) VALUES (1, 1, 2, 1)"))
        conn.execute(text("INSERT INTO orders_returnrequestimage (id, image, created_at, return_request_id) VALUES (1, 'proof1.jpg', '2026-10-09', 1)"))
        conn.execute(text("""
            INSERT INTO orders_settlement (id, settlement_number, is_reversal, gmv, take_rate, commission_amount, tax_amount, payout_amount, status, paid_at, created_at, designer_id, order_id, payment_gateway_fee, payout_channel)
            VALUES (1, 'SET-01', 0, 3000, 20.0, 600, 108, 2292, 'paid', '2026-10-06', '2026-10-06', 1, 1, 60, 'bank_transfer'),
                   (2, 'SET-02', 1, -500, 20.0, -100, -18, -382, 'pending', NULL, '2026-10-10', 1, 2, 0, 'bank_transfer')
        """))
        conn.execute(text("INSERT INTO cart_cart (id, created_at, customer_id) VALUES (1, '2026-10-09', 2)"))
        conn.execute(text("INSERT INTO cart_cartitem (id, product_id, product_name, quantity, price, user_id) VALUES (1, 1, 'Velvet Jacket', 1, 3000, 102)"))
        conn.execute(text("INSERT INTO wishlist_wishlist (id, created_at, customer_id, product_id) VALUES (1, '2026-10-09', 1, 1)"))
        conn.execute(text("INSERT INTO wishlist_wishlistitem (id, product_id, created_at, user_id) VALUES (1, 1, '2026-10-09', 102)"))
        conn.execute(text("INSERT INTO daily_featured_selection (id, selection_date, category, slot_index, product_id) VALUES (1, '2026-10-02', 'Jackets', 1, 1)"))
        conn.execute(text("INSERT INTO online_fashion_credit (id, plan, catalogue, products, credit_points, catalogue_charge_points, min_days, is_active) VALUES (1, 'Pro Online', 5, 50, 120, 10, 30, 1)"))
        conn.execute(text("INSERT INTO offline_fashion_credit (id, plan, membership_price, original_membership_price, credit_points, included_catalogue, per_showroom, average_sku, min_days, is_active) VALUES (1, 'Showroom Starter', 15000, 20000, 40, 2, 1, 20, 90, 1)"))
        conn.execute(text("INSERT INTO offline_plan_request (id, plan_name, price, status, created_at, designer_id, plan_id) VALUES (1, 'Showroom Starter', 15000, 'pending', '2026-10-07', 2, 1)"))
        conn.execute(text("INSERT INTO showroom_appointments (id, full_name, phone, preferred_date, preferred_time, guest_count, pet_name, pet_breed, service_interest, status, created_at) VALUES (1, 'Ananya', '8888877777', '2026-10-12', '16:00', 2, 'Milo', 'Golden Retriever', 'Bridal Fitting', 'confirmed', '2026-10-08')"))
        conn.execute(text("INSERT INTO designers_designeremail (id, status, designer_id) VALUES (1, 'sent', 1), (2, 'failed', 2)"))
        conn.execute(text("INSERT INTO designers_designeremailnotification (id, status, designer_id) VALUES (1, 'sent', 1)"))
        conn.execute(text("INSERT INTO products_mediajob (id, status, product_id) VALUES (1, 'completed', 1)"))
        conn.execute(text("INSERT INTO products_mediaasset (id, image, job_id) VALUES (1, 'asset1.png', 1)"))
        conn.execute(text("INSERT INTO products_productimage (id, position, image, product_id) VALUES (1, 1, 'img1.png', 1)"))
        conn.execute(text("INSERT INTO accounts_employee (id, employee_id, designation, gender, city, state, is_active, joining_date) VALUES (1, 'EMP-01', 'Showroom Manager', 'Female', 'Bengaluru', 'KA', 1, '2026-08-01')"))
        conn.execute(text("INSERT INTO accounts_notificationread (id, notification_id, read_at, user_id) VALUES (1, 'n1', '2026-10-05', 101)"))

    return eng


def test_fashion_endpoints_disconnected(client):
    """Without Fashion DB tables present, endpoints return connected=False and zero mock data."""
    for ep in ALL_ENDPOINTS:
        resp = client.get(ep)
        assert resp.status_code == 200, ep
        body = resp.json()
        assert body["connected"] is False, ep
        assert body["mode"] == "disconnected", ep


def test_fashion_endpoints_live_33_tables(client, monkeypatch):
    """Against all 33 real schema tables, every endpoint returns accurate KPIs and masks secrets."""
    eng = _build_temp_fashion_engine()
    monkeypatch.setattr(fashion_service, "get_fashion_engine", lambda: eng)

    st = client.get("/api/v1/fashion/status").json()
    assert st["connected"] is True
    assert st["tables_found_count"] == 33
    assert st["tables_missing"] == []

    ov = client.get("/api/v1/fashion/overview").json()
    assert ov["kpis"]["gross_gmv"] == 4500.0
    assert ov["kpis"]["refund_amount"] == 500.0
    assert ov["kpis"]["net_revenue"] == 4000.0
    assert ov["kpis"]["paid_orders"] == 2
    assert ov["kpis"]["total_orders"] == 3
    assert ov["kpis"]["pending_kyc"] == 1
    assert ov["kpis"]["low_stock_skus"] == 1
    assert ov["ops_health"]["emails_failed"] == 1

    # Date filter excludes 2026-10-08 & 2026-10-10 orders
    ov_filtered = client.get("/api/v1/fashion/overview?start=2026-10-01&end=2026-10-05").json()
    assert ov_filtered["kpis"]["total_orders"] == 1
    assert ov_filtered["kpis"]["gross_gmv"] == 2900.0

    prod = client.get("/api/v1/fashion/products").json()
    assert prod["kpis"]["total_products"] == 2
    assert prod["kpis"]["total_units_sold"] == 3
    assert prod["kpis"]["total_product_revenue"] == 4600.0

    ords = client.get("/api/v1/fashion/orders").json()
    assert ords["kpis"]["return_requests"] == 1
    assert ords["kpis"]["payments_failed"] == 1
    assert "TOP_SECRET_SIG" not in json.dumps(ords)

    cust = client.get("/api/v1/fashion/customers").json()
    assert cust["kpis"]["repeat_buyers"] == 1
    assert cust["kpis"]["abandoned_cart_value"] == 3000.0
    assert cust["kpis"]["wishlist_signals"] == 2

    inv = client.get("/api/v1/fashion/inventory").json()
    assert inv["kpis"]["online_units"] == 9
    assert inv["kpis"]["offline_units"] == 5
    assert inv["kpis"]["low_stock_skus"] == 1

    sr = client.get("/api/v1/fashion/showrooms").json()
    assert sr["kpis"]["total_appointments"] == 1
    assert sr["kpis"]["pending_plan_requests"] == 1

    onl = client.get("/api/v1/fashion/online-sales").json()
    assert onl["kpis"]["featured_revenue"] == 3000.0
    assert onl["kpis"]["active_online_plans"] == 1

    rev = client.get("/api/v1/fashion/revenue").json()
    assert rev["kpis"]["gross_revenue"] == 4500.0
    assert rev["kpis"]["net_revenue"] == 4000.0

    prof = client.get("/api/v1/fashion/profitability").json()
    assert prof["kpis"]["commission_earned"] == 600.0
    assert prof["kpis"]["payment_gateway_fees"] == 60.0
    assert prof["kpis"]["reversals_amount"] == 382.0
    assert prof["kpis"]["credits_used"] == 10.0

    des = client.get("/api/v1/fashion/designers").json()
    raw = json.dumps(des)
    assert "12345678909876" not in raw
    assert "HDFC0001234" not in raw
    assert "ABCDE1234F" not in raw
    assert des["designers"][0]["account_masked"] == "••••9876"

    cr = client.get("/api/v1/fashion/credits").json()
    assert cr["kpis"]["online_credits_balance"] == 120.0
    assert cr["kpis"]["offline_credits_balance"] == 40.0
    assert cr["kpis"]["pending_plan_requests"] == 1

    rt = client.get("/api/v1/fashion/returns").json()
    assert rt["kpis"]["total_requests"] == 1
    assert rt["kpis"]["returned_units"] == 1
    assert rt["kpis"]["proof_images_total"] == 1

    sh = client.get("/api/v1/fashion/shipments").json()
    assert sh["kpis"]["total_shipments"] == 1
    assert sh["kpis"]["delivered"] == 1

    pm = client.get("/api/v1/fashion/payments").json()
    assert pm["kpis"]["captured_amount"] == 4500.0
    assert pm["kpis"]["failed_count"] == 1
    assert "TOP_SECRET_SIG" not in json.dumps(pm)

    it = client.get("/api/v1/fashion/intent").json()
    assert it["kpis"]["abandoned_cart_value"] == 3000.0
    assert it["kpis"]["wishlist_saves"] == 2
    assert it["kpis"]["daily_featured_count"] == 1

    ops = client.get("/api/v1/fashion/ops").json()
    assert ops["kpis"]["media_jobs_total"] == 1
    assert ops["kpis"]["emails_failed"] == 1
    assert ops["kpis"]["notifications_read"] == 1

    em = client.get("/api/v1/fashion/employees").json()
    assert em["kpis"]["total_employees"] == 1
    assert em["kpis"]["active_employees"] == 1
