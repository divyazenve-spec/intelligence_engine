/* Zenve BI — Dedicated Dashboard Registry for All 25 Categories & 257 Subtopics.
   ZERO mock/fake data: live-backed views query /api/v1/data, /api/v1/inventory, and /api/v1/ai/brief;
   unconnected modules render domain-specific KPI cards, table schemas, filters, CSV export & empty states. */
(function () {
  'use strict';

  var EXACT_SIDEBAR_MAP = {
  "Executive Dashboard": "executive_dashboard",
  "CEO Control Center": "ceo_control_center",
  "Business Overview": "business_overview",
  "KPI Dashboard": "kpi_dashboard",
  "Sales Dashboard": "sales",
  "Revenue by Channel": "channel",
  "Revenue by Location": "location",
  "Revenue by Product": "product",
  "Revenue by Employee": "employee",
  "Revenue by Doctor": "doctor",
  "Revenue by Customer": "customer",
  "Sales Funnel": "sales_funnel",
  "Targets & Achievement": "targets_achievement",
  "Sales Forecast": "sales_forecast",
  "All Orders": "all_orders",
  "Order Management": "order_mgmt",
  "Order Status": "order_status",
  "Returns & Refunds": "returns_refunds",
  "Cancellations": "cancellations",
  "Operations Dashboard": "ops_dashboard",
  "Product Catalog": "product_catalog",
  "SKU Management": "sku_mgmt",
  "Inventory Dashboard": "inventory_dashboard",
  "Stock Management": "stock_mgmt",
  "Low Stock": "low_stock",
  "Out of Stock": "out_of_stock",
  "Expiry Management": "expiry_mgmt",
  "Warehouse Management": "warehouse_mgmt",
  "Stock Transfers": "stock_transfers",
  "Inventory Valuation": "inventory_val",
  "Inventory Movement": "inventory_mov",
  "Pharmacy Dashboard": "pharmacy_dashboard",
  "Pharmacy Sales": "pharmacy_sales",
  "Medicines": "pharmacy_medicines",
  "Prescriptions": "pharmacy_prescriptions",
  "Pharmacy Orders": "pharmacy_orders",
  "Batch Management": "batch_management",
  "Expiry Tracking": "expiry_tracking",
  "Pharmacy Inventory": "pharmacy_inventory",
  "Pharmacy Revenue": "pharmacy_revenue",
  "Pharmacy Profitability": "pharmacy_profitability",
  "Services Dashboard": "services_dashboard",
  "Consultations": "vets_consultations",
  "Appointments": "vets_appointments",
  "Treatments": "vets_treatments",
  "Vaccinations": "vets_vaccinations",
  "Diagnostics": "vets_diagnostics",
  "Procedures": "vets_procedures",
  "Service Revenue": "service_revenue",
  "Service Profitability": "service_profitability",
  "Doctors Dashboard": "doctors_dashboard",
  "All Doctors": "all_doctors",
  "Doctor Performance": "doctor_performance",
  "Doctor Revenue": "doctor_revenue",
  "Doctor Patients": "doctor_patients",
  "Doctor Orders": "doctor_orders",
  "Doctor Commissions": "doctor_commissions",
  "Doctor Activity": "doctor_activity",
  "Doctor Network": "doctor_network",
  "Clinics Dashboard": "clinics_dashboard",
  "All Clinics": "all_clinics",
  "Hospitals": "hospitals",
  "Clinic Performance": "clinic_performance",
  "Clinic Revenue": "clinic_revenue",
  "Clinic Orders": "clinic_orders",
  "Clinic Patients": "clinic_patients",
  "Clinic Doctors": "clinic_doctors",
  "Clinic Commissions": "clinic_commissions",
  "Clinic Network": "clinic_network",
  "Customer Dashboard": "customer_dashboard",
  "All Customers": "all_customers",
  "New Customers": "new_customers",
  "Active Customers": "active_customers",
  "Repeat Customers": "repeat_customers",
  "Customer Lifetime Value": "customer_lifetime_value",
  "Customer Segmentation": "customer_segmentation",
  "Customer Orders": "customer_orders",
  "Customer Revenue": "customer_revenue",
  "Customer Retention": "customer_retention",
  "Customer Complaints": "customer_complaints",
  "All Pets": "all_pets",
  "Pet Profiles": "pet_profiles",
  "Pet Health Records": "pet_health_records",
  "Vaccination Records": "vaccination_records",
  "Treatment History": "treatment_history",
  "Prescription History": "prescription_history",
  "Pet Analytics": "pet_analytics",
  "Pet Health Insights": "pet_health_insights",
  "HR Dashboard": "hr_dashboard",
  "All Employees": "all_employees",
  "Departments": "departments",
  "Employee Performance": "employee_performance",
  "Employee Targets": "employee_targets",
  "Employee Productivity": "employee_productivity",
  "Attendance": "attendance",
  "Leave Management": "leave_management",
  "Payroll": "payroll",
  "Salary Cost": "salary_cost",
  "Recruitment": "recruitment",
  "Onboarding": "onboarding",
  "Employee Expenses": "employee_expenses",
  "Finance Dashboard": "finance_dashboard",
  "Profit & Loss": "profit_loss",
  "Balance Sheet": "balance_sheet",
  "Cash Flow": "cash_flow",
  "Revenue": "revenue",
  "Expenses": "expenses",
  "COGS": "cogs",
  "Gross Profit": "gross_profit",
  "EBITDA": "ebitda",
  "Net Profit": "net_profit",
  "Accounts Receivable": "accounts_receivable",
  "Accounts Payable": "accounts_payable",
  "Invoices": "invoices",
  "Payments": "payments",
  "Refunds": "refunds",
  "Taxes": "taxes",
  "Financial Forecast": "financial_forecast",
  "Cost Analysis": "cost_analysis",
  "Marketing Dashboard": "marketing_dashboard",
  "Campaigns": "campaigns",
  "Leads": "leads",
  "Lead Sources": "lead_sources",
  "Website Analytics": "website_analytics",
  "App Analytics": "app_analytics",
  "Social Media": "social_media",
  "Advertising": "advertising",
  "Marketing Spend": "marketing_spend",
  "Customer Acquisition": "customer_acquisition",
  "CAC": "cac",
  "ROAS": "roas",
  "Marketing ROI": "marketing_roi",
  "Conversion Funnel": "conversion_funnel",
  "Vendor Dashboard": "vendor_dashboard",
  "All Vendors": "all_vendors",
  "Vendor Performance": "vendor_performance",
  "Vendor Payments": "vendor_payments",
  "Purchase Orders": "purchase_orders",
  "Procurement": "procurement",
  "Purchase History": "purchase_history",
  "Supplier Pricing": "supplier_pricing",
  "Supplier Performance": "supplier_performance",
  "Procurement Savings": "procurement_savings",
  "Logistics Dashboard": "logistics_dashboard",
  "Delivery Orders": "delivery_orders",
  "Delivery Partners": "delivery_partners",
  "Delivery Tracking": "delivery_tracking",
  "60-Minute Delivery": "60_minute_delivery",
  "Delivery SLA": "delivery_sla",
  "Delivery Cost": "delivery_cost",
  "Failed Deliveries": "failed_deliveries",
  "Delivery Performance": "delivery_performance",
  "Fashion Dashboard": "fashion_dashboard",
  "Fashion Products": "fashion_products",
  "Fashion Orders": "fashion_orders",
  "Fashion Customers": "fashion_customers",
  "Fashion Inventory": "fashion_inventory",
  "Fashion Showrooms": "fashion_showrooms",
  "Online Fashion Sales": "online_fashion_sales",
  "Fashion Revenue": "fashion_revenue",
  "Fashion Profitability": "fashion_profitability",
  "Designers & KYC": "fashion_designers",
  "Credits & Plans": "fashion_credits",
  "Fashion Returns": "fashion_returns",
  "Fashion Shipments": "fashion_shipments",
  "Fashion Payments": "fashion_payments",
  "Cart & Wishlist Intent": "fashion_intent",
  "Media & Email Ops": "fashion_ops",
  "Fashion Staff": "fashion_employees",
  "Fashion DB Status": "fashion_status",
  "B2B Dashboard": "b2b_dashboard",
  "Enterprise Customers": "enterprise_customers",
  "Corporate Accounts": "corporate_accounts",
  "B2B Orders": "b2b_orders",
  "B2B Sales": "b2b_sales",
  "B2B Revenue": "b2b_revenue",
  "Contracts": "contracts",
  "Enterprise Pricing": "enterprise_pricing",
  "B2B Receivables": "b2b_receivables",
  "Import Dashboard": "import_dashboard",
  "Export Dashboard": "export_dashboard",
  "Import Orders": "import_orders",
  "Export Orders": "export_orders",
  "Suppliers": "suppliers",
  "Buyers": "buyers",
  "Customs & Documentation": "customs_documentation",
  "Logistics": "logistics",
  "Import/Export Profitability": "import_export_profitability",
  "Subscription Dashboard": "subscription_dashboard",
  "Active Subscriptions": "active_subscriptions",
  "New Subscriptions": "new_subscriptions",
  "Renewals": "renewals",
  "Expiring Subscriptions": "expiring_subscriptions",
  "Churn": "churn",
  "Subscription Revenue": "subscription_revenue",
  "Subscription Analytics": "subscription_analytics",
  "Sales Reports": "sales_reports",
  "Revenue Reports": "revenue_reports",
  "Customer Reports": "customer_reports",
  "Pet Reports": "pet_reports",
  "Doctor Reports": "doctor_reports",
  "Clinic Reports": "clinic_reports",
  "Product Reports": "product_reports",
  "Inventory Reports": "inventory_reports",
  "Finance Reports": "finance_reports",
  "HR Reports": "hr_reports",
  "Marketing Reports": "marketing_reports",
  "Operations Reports": "operations_reports",
  "Vendor Reports": "vendor_reports",
  "Custom Reports": "custom_reports",
  "Scheduled Reports": "scheduled_reports",
  "Export Center": "export_center",
  "Ask Zenve AI": "ask_zenve_ai",
  "Business Insights": "business_insights",
  "Revenue Intelligence": "revenue_intelligence",
  "Demand Forecast": "demand_forecast",
  "Inventory Prediction": "inventory_prediction",
  "Customer Prediction": "customer_prediction",
  "Churn Prediction": "churn_prediction",
  "Profit Prediction": "profit_prediction",
  "Anomaly Detection": "anomaly_detection",
  "AI Recommendations": "ai_recommendations",
  "Critical Alerts": "critical_alerts",
  "Revenue Alerts": "revenue_alerts",
  "Inventory Alerts": "inventory_alerts",
  "Payment Alerts": "payment_alerts",
  "Order Alerts": "order_alerts",
  "Delivery Alerts": "delivery_alerts",
  "Finance Alerts": "finance_alerts",
  "HR Alerts": "hr_alerts",
  "System Alerts": "system_alerts",
  "Alert Rules": "alert_rules",
  "Notification Center": "notification_center",
  "Audit Log": "audit_log",
  "User Activity": "user_activity",
  "Login History": "login_history",
  "Data Changes": "data_changes",
  "Financial Audit Trail": "financial_audit_trail",
  "Order Audit Trail": "order_audit_trail",
  "Inventory Audit Trail": "inventory_audit_trail",
  "Approval History": "approval_history",
  "Compliance Dashboard": "compliance_dashboard",
  "Application Health": "application_health",
  "API Health": "api_health",
  "Database Health": "database_health",
  "Payment Gateway": "payment_gateway",
  "CRM Status": "crm_status",
  "Inventory System": "inventory_system",
  "Accounting System": "accounting_system",
  "Marketing Integrations": "marketing_integrations",
  "Notification Services": "notification_services",
  "Integration Logs": "integration_logs",
  "Company Settings": "company_settings",
  "Business Units": "business_units",
  "Locations": "locations",
  "Users": "users",
  "Roles & Permissions": "roles_permissions",
  "Approval Workflows": "approval_workflows",
  "Notification Settings": "notification_settings",
  "Dashboard Settings": "dashboard_settings",
  "Tax Settings": "tax_settings",
  "Payment Settings": "payment_settings",
  "Delivery Settings": "delivery_settings",
  "API & Integrations": "api_integrations",
  "Security": "security",
  "Backup & Recovery": "backup_recovery"
};

  var SUBTOPIC_SPECS = [
  {
    "id": "executive_dashboard",
    "group": "Executive Dashboard",
    "label": "Executive Dashboard",
    "icon": "🏛️",
    "builtin": false,
    "cols": [
      "Metric",
      "Current Value",
      "Period Scope",
      "Source Status"
    ],
    "source": "Live sales & daily metrics database",
    "mode": "sales"
  },
  {
    "id": "ceo_control_center",
    "group": "Executive Dashboard",
    "label": "CEO Control Center",
    "icon": "🏛️",
    "builtin": false,
    "cols": [
      "Metric",
      "Current Value",
      "Period Scope",
      "Source Status"
    ],
    "source": "Live sales & daily metrics database",
    "mode": "sales"
  },
  {
    "id": "business_overview",
    "group": "Executive Dashboard",
    "label": "Business Overview",
    "icon": "🏛️",
    "builtin": false,
    "cols": [
      "Metric",
      "Current Value",
      "Period Scope",
      "Source Status"
    ],
    "source": "Live sales & daily metrics database",
    "mode": "sales"
  },
  {
    "id": "kpi_dashboard",
    "group": "Executive Dashboard",
    "label": "KPI Dashboard",
    "icon": "🏛️",
    "builtin": false,
    "cols": [
      "Metric",
      "Current Value",
      "Period Scope",
      "Source Status"
    ],
    "source": "Live sales & daily metrics database",
    "mode": "sales"
  },
  {
    "id": "sales_funnel",
    "group": "Revenue & Sales",
    "label": "Sales Funnel",
    "icon": "💼",
    "builtin": false,
    "cols": [
      "Order Ref",
      "Date",
      "Customer",
      "Service / Product",
      "Channel",
      "Status",
      "Amount"
    ],
    "source": "Live sales transactions",
    "mode": "sales"
  },
  {
    "id": "targets_achievement",
    "group": "Revenue & Sales",
    "label": "Targets & Achievement",
    "icon": "💼",
    "builtin": false,
    "cols": [
      "Order Ref",
      "Date",
      "Customer",
      "Service / Product",
      "Channel",
      "Status",
      "Amount"
    ],
    "source": "Live sales transactions",
    "mode": "sales"
  },
  {
    "id": "sales_forecast",
    "group": "Revenue & Sales",
    "label": "Sales Forecast",
    "icon": "💼",
    "builtin": false,
    "cols": [
      "Order Ref",
      "Date",
      "Customer",
      "Service / Product",
      "Channel",
      "Status",
      "Amount"
    ],
    "source": "Live sales transactions",
    "mode": "sales"
  },
  {
    "id": "clinics_dashboard",
    "group": "Clinics & Hospitals",
    "label": "Clinics Dashboard",
    "icon": "🏥",
    "builtin": false,
    "cols": [
      "Facility ID",
      "Clinic / Hospital",
      "City",
      "Beds / Capacity",
      "Active Doctors",
      "Revenue",
      "Status"
    ],
    "source": "Clinics & hospital management system",
    "mode": "schema"
  },
  {
    "id": "all_clinics",
    "group": "Clinics & Hospitals",
    "label": "All Clinics",
    "icon": "🏥",
    "builtin": false,
    "cols": [
      "Facility ID",
      "Clinic / Hospital",
      "City",
      "Beds / Capacity",
      "Active Doctors",
      "Revenue",
      "Status"
    ],
    "source": "Clinics & hospital management system",
    "mode": "schema"
  },
  {
    "id": "hospitals",
    "group": "Clinics & Hospitals",
    "label": "Hospitals",
    "icon": "🏥",
    "builtin": false,
    "cols": [
      "Facility ID",
      "Clinic / Hospital",
      "City",
      "Beds / Capacity",
      "Active Doctors",
      "Revenue",
      "Status"
    ],
    "source": "Clinics & hospital management system",
    "mode": "schema"
  },
  {
    "id": "clinic_performance",
    "group": "Clinics & Hospitals",
    "label": "Clinic Performance",
    "icon": "🏥",
    "builtin": false,
    "cols": [
      "Facility ID",
      "Clinic / Hospital",
      "City",
      "Beds / Capacity",
      "Active Doctors",
      "Revenue",
      "Status"
    ],
    "source": "Clinics & hospital management system",
    "mode": "schema"
  },
  {
    "id": "clinic_revenue",
    "group": "Clinics & Hospitals",
    "label": "Clinic Revenue",
    "icon": "🏥",
    "builtin": false,
    "cols": [
      "Facility ID",
      "Clinic / Hospital",
      "City",
      "Beds / Capacity",
      "Active Doctors",
      "Revenue",
      "Status"
    ],
    "source": "Clinics & hospital management system",
    "mode": "schema"
  },
  {
    "id": "clinic_orders",
    "group": "Clinics & Hospitals",
    "label": "Clinic Orders",
    "icon": "🏥",
    "builtin": false,
    "cols": [
      "Facility ID",
      "Clinic / Hospital",
      "City",
      "Beds / Capacity",
      "Active Doctors",
      "Revenue",
      "Status"
    ],
    "source": "Clinics & hospital management system",
    "mode": "schema"
  },
  {
    "id": "clinic_patients",
    "group": "Clinics & Hospitals",
    "label": "Clinic Patients",
    "icon": "🏥",
    "builtin": false,
    "cols": [
      "Facility ID",
      "Clinic / Hospital",
      "City",
      "Beds / Capacity",
      "Active Doctors",
      "Revenue",
      "Status"
    ],
    "source": "Clinics & hospital management system",
    "mode": "schema"
  },
  {
    "id": "clinic_doctors",
    "group": "Clinics & Hospitals",
    "label": "Clinic Doctors",
    "icon": "🏥",
    "builtin": false,
    "cols": [
      "Facility ID",
      "Clinic / Hospital",
      "City",
      "Beds / Capacity",
      "Active Doctors",
      "Revenue",
      "Status"
    ],
    "source": "Clinics & hospital management system",
    "mode": "schema"
  },
  {
    "id": "clinic_commissions",
    "group": "Clinics & Hospitals",
    "label": "Clinic Commissions",
    "icon": "🏥",
    "builtin": false,
    "cols": [
      "Facility ID",
      "Clinic / Hospital",
      "City",
      "Beds / Capacity",
      "Active Doctors",
      "Revenue",
      "Status"
    ],
    "source": "Clinics & hospital management system",
    "mode": "schema"
  },
  {
    "id": "clinic_network",
    "group": "Clinics & Hospitals",
    "label": "Clinic Network",
    "icon": "🏥",
    "builtin": false,
    "cols": [
      "Facility ID",
      "Clinic / Hospital",
      "City",
      "Beds / Capacity",
      "Active Doctors",
      "Revenue",
      "Status"
    ],
    "source": "Clinics & hospital management system",
    "mode": "schema"
  },
  {
    "id": "customer_dashboard",
    "group": "Customers 360°",
    "label": "Customer Dashboard",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "all_customers",
    "group": "Customers 360°",
    "label": "All Customers",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "new_customers",
    "group": "Customers 360°",
    "label": "New Customers",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "active_customers",
    "group": "Customers 360°",
    "label": "Active Customers",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "repeat_customers",
    "group": "Customers 360°",
    "label": "Repeat Customers",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "customer_lifetime_value",
    "group": "Customers 360°",
    "label": "Customer Lifetime Value",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "customer_segmentation",
    "group": "Customers 360°",
    "label": "Customer Segmentation",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "customer_orders",
    "group": "Customers 360°",
    "label": "Customer Orders",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "customer_revenue",
    "group": "Customers 360°",
    "label": "Customer Revenue",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "customer_retention",
    "group": "Customers 360°",
    "label": "Customer Retention",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "customer_complaints",
    "group": "Customers 360°",
    "label": "Customer Complaints",
    "icon": "👥",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Last Order",
      "Total Spend"
    ],
    "source": "Live sales customer accounts",
    "mode": "sales"
  },
  {
    "id": "all_pets",
    "group": "Pets 360°",
    "label": "All Pets",
    "icon": "🐾",
    "builtin": false,
    "cols": [
      "Pet ID",
      "Pet Name",
      "Species / Breed",
      "Owner",
      "Vaccination",
      "Last Visit",
      "Status"
    ],
    "source": "Pet health records (EMR) database",
    "mode": "schema"
  },
  {
    "id": "pet_profiles",
    "group": "Pets 360°",
    "label": "Pet Profiles",
    "icon": "🐾",
    "builtin": false,
    "cols": [
      "Pet ID",
      "Pet Name",
      "Species / Breed",
      "Owner",
      "Vaccination",
      "Last Visit",
      "Status"
    ],
    "source": "Pet health records (EMR) database",
    "mode": "schema"
  },
  {
    "id": "pet_health_records",
    "group": "Pets 360°",
    "label": "Pet Health Records",
    "icon": "🐾",
    "builtin": false,
    "cols": [
      "Pet ID",
      "Pet Name",
      "Species / Breed",
      "Owner",
      "Vaccination",
      "Last Visit",
      "Status"
    ],
    "source": "Pet health records (EMR) database",
    "mode": "schema"
  },
  {
    "id": "vaccination_records",
    "group": "Pets 360°",
    "label": "Vaccination Records",
    "icon": "🐾",
    "builtin": false,
    "cols": [
      "Pet ID",
      "Pet Name",
      "Species / Breed",
      "Owner",
      "Vaccination",
      "Last Visit",
      "Status"
    ],
    "source": "Pet health records (EMR) database",
    "mode": "schema"
  },
  {
    "id": "treatment_history",
    "group": "Pets 360°",
    "label": "Treatment History",
    "icon": "🐾",
    "builtin": false,
    "cols": [
      "Pet ID",
      "Pet Name",
      "Species / Breed",
      "Owner",
      "Vaccination",
      "Last Visit",
      "Status"
    ],
    "source": "Pet health records (EMR) database",
    "mode": "schema"
  },
  {
    "id": "prescription_history",
    "group": "Pets 360°",
    "label": "Prescription History",
    "icon": "🐾",
    "builtin": false,
    "cols": [
      "Pet ID",
      "Pet Name",
      "Species / Breed",
      "Owner",
      "Vaccination",
      "Last Visit",
      "Status"
    ],
    "source": "Pet health records (EMR) database",
    "mode": "schema"
  },
  {
    "id": "pet_analytics",
    "group": "Pets 360°",
    "label": "Pet Analytics",
    "icon": "🐾",
    "builtin": false,
    "cols": [
      "Pet ID",
      "Pet Name",
      "Species / Breed",
      "Owner",
      "Vaccination",
      "Last Visit",
      "Status"
    ],
    "source": "Pet health records (EMR) database",
    "mode": "schema"
  },
  {
    "id": "pet_health_insights",
    "group": "Pets 360°",
    "label": "Pet Health Insights",
    "icon": "🐾",
    "builtin": false,
    "cols": [
      "Pet ID",
      "Pet Name",
      "Species / Breed",
      "Owner",
      "Vaccination",
      "Last Visit",
      "Status"
    ],
    "source": "Pet health records (EMR) database",
    "mode": "schema"
  },
  {
    "id": "hr_dashboard",
    "group": "Employees & HR",
    "label": "HR Dashboard",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "all_employees",
    "group": "Employees & HR",
    "label": "All Employees",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "departments",
    "group": "Employees & HR",
    "label": "Departments",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "employee_performance",
    "group": "Employees & HR",
    "label": "Employee Performance",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "employee_targets",
    "group": "Employees & HR",
    "label": "Employee Targets",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "employee_productivity",
    "group": "Employees & HR",
    "label": "Employee Productivity",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "attendance",
    "group": "Employees & HR",
    "label": "Attendance",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "leave_management",
    "group": "Employees & HR",
    "label": "Leave Management",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "payroll",
    "group": "Employees & HR",
    "label": "Payroll",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "salary_cost",
    "group": "Employees & HR",
    "label": "Salary Cost",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "recruitment",
    "group": "Employees & HR",
    "label": "Recruitment",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "onboarding",
    "group": "Employees & HR",
    "label": "Onboarding",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "employee_expenses",
    "group": "Employees & HR",
    "label": "Employee Expenses",
    "icon": "🧑‍💼",
    "builtin": false,
    "cols": [
      "Employee ID",
      "Name",
      "Department",
      "Role",
      "Target / KPI",
      "Attendance",
      "Status"
    ],
    "source": "HR & payroll system",
    "mode": "schema"
  },
  {
    "id": "finance_dashboard",
    "group": "Finance & Accounting",
    "label": "Finance Dashboard",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "profit_loss",
    "group": "Finance & Accounting",
    "label": "Profit & Loss",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "balance_sheet",
    "group": "Finance & Accounting",
    "label": "Balance Sheet",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "cash_flow",
    "group": "Finance & Accounting",
    "label": "Cash Flow",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "revenue",
    "group": "Finance & Accounting",
    "label": "Revenue",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "expenses",
    "group": "Finance & Accounting",
    "label": "Expenses",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "cogs",
    "group": "Finance & Accounting",
    "label": "COGS",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "gross_profit",
    "group": "Finance & Accounting",
    "label": "Gross Profit",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "ebitda",
    "group": "Finance & Accounting",
    "label": "EBITDA",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "net_profit",
    "group": "Finance & Accounting",
    "label": "Net Profit",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "accounts_receivable",
    "group": "Finance & Accounting",
    "label": "Accounts Receivable",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "accounts_payable",
    "group": "Finance & Accounting",
    "label": "Accounts Payable",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "invoices",
    "group": "Finance & Accounting",
    "label": "Invoices",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "payments",
    "group": "Finance & Accounting",
    "label": "Payments",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "refunds",
    "group": "Finance & Accounting",
    "label": "Refunds",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "taxes",
    "group": "Finance & Accounting",
    "label": "Taxes",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "financial_forecast",
    "group": "Finance & Accounting",
    "label": "Financial Forecast",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "cost_analysis",
    "group": "Finance & Accounting",
    "label": "Cost Analysis",
    "icon": "📊",
    "builtin": false,
    "cols": [
      "Line Item / Ref",
      "Category",
      "Period",
      "Debit / Out",
      "Credit / In",
      "Net",
      "Status"
    ],
    "source": "Accounting & ERP ledger",
    "mode": "sales"
  },
  {
    "id": "marketing_dashboard",
    "group": "Marketing",
    "label": "Marketing Dashboard",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "campaigns",
    "group": "Marketing",
    "label": "Campaigns",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "leads",
    "group": "Marketing",
    "label": "Leads",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "lead_sources",
    "group": "Marketing",
    "label": "Lead Sources",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "website_analytics",
    "group": "Marketing",
    "label": "Website Analytics",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "app_analytics",
    "group": "Marketing",
    "label": "App Analytics",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "metrics"
  },
  {
    "id": "social_media",
    "group": "Marketing",
    "label": "Social Media",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "advertising",
    "group": "Marketing",
    "label": "Advertising",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "marketing_spend",
    "group": "Marketing",
    "label": "Marketing Spend",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "customer_acquisition",
    "group": "Marketing",
    "label": "Customer Acquisition",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "cac",
    "group": "Marketing",
    "label": "CAC",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "roas",
    "group": "Marketing",
    "label": "ROAS",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "marketing_roi",
    "group": "Marketing",
    "label": "Marketing ROI",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "conversion_funnel",
    "group": "Marketing",
    "label": "Conversion Funnel",
    "icon": "🚀",
    "builtin": false,
    "cols": [
      "Campaign / Channel",
      "Platform",
      "Spend",
      "Leads",
      "Conversions",
      "ROAS",
      "Status"
    ],
    "source": "Marketing & ad attribution connectors",
    "mode": "schema"
  },
  {
    "id": "vendor_dashboard",
    "group": "Vendors & Procurement",
    "label": "Vendor Dashboard",
    "icon": "🏭",
    "builtin": false,
    "cols": [
      "Vendor / PO #",
      "Supplier",
      "Category",
      "Order Date",
      "Amount",
      "Lead Time",
      "Status"
    ],
    "source": "Procurement & vendor ERP",
    "mode": "schema"
  },
  {
    "id": "all_vendors",
    "group": "Vendors & Procurement",
    "label": "All Vendors",
    "icon": "🏭",
    "builtin": false,
    "cols": [
      "Vendor / PO #",
      "Supplier",
      "Category",
      "Order Date",
      "Amount",
      "Lead Time",
      "Status"
    ],
    "source": "Procurement & vendor ERP",
    "mode": "schema"
  },
  {
    "id": "vendor_performance",
    "group": "Vendors & Procurement",
    "label": "Vendor Performance",
    "icon": "🏭",
    "builtin": false,
    "cols": [
      "Vendor / PO #",
      "Supplier",
      "Category",
      "Order Date",
      "Amount",
      "Lead Time",
      "Status"
    ],
    "source": "Procurement & vendor ERP",
    "mode": "schema"
  },
  {
    "id": "vendor_payments",
    "group": "Vendors & Procurement",
    "label": "Vendor Payments",
    "icon": "🏭",
    "builtin": false,
    "cols": [
      "Vendor / PO #",
      "Supplier",
      "Category",
      "Order Date",
      "Amount",
      "Lead Time",
      "Status"
    ],
    "source": "Procurement & vendor ERP",
    "mode": "schema"
  },
  {
    "id": "purchase_orders",
    "group": "Vendors & Procurement",
    "label": "Purchase Orders",
    "icon": "🏭",
    "builtin": false,
    "cols": [
      "Vendor / PO #",
      "Supplier",
      "Category",
      "Order Date",
      "Amount",
      "Lead Time",
      "Status"
    ],
    "source": "Procurement & vendor ERP",
    "mode": "schema"
  },
  {
    "id": "procurement",
    "group": "Vendors & Procurement",
    "label": "Procurement",
    "icon": "🏭",
    "builtin": false,
    "cols": [
      "Vendor / PO #",
      "Supplier",
      "Category",
      "Order Date",
      "Amount",
      "Lead Time",
      "Status"
    ],
    "source": "Procurement & vendor ERP",
    "mode": "schema"
  },
  {
    "id": "purchase_history",
    "group": "Vendors & Procurement",
    "label": "Purchase History",
    "icon": "🏭",
    "builtin": false,
    "cols": [
      "Vendor / PO #",
      "Supplier",
      "Category",
      "Order Date",
      "Amount",
      "Lead Time",
      "Status"
    ],
    "source": "Procurement & vendor ERP",
    "mode": "schema"
  },
  {
    "id": "supplier_pricing",
    "group": "Vendors & Procurement",
    "label": "Supplier Pricing",
    "icon": "🏭",
    "builtin": false,
    "cols": [
      "Vendor / PO #",
      "Supplier",
      "Category",
      "Order Date",
      "Amount",
      "Lead Time",
      "Status"
    ],
    "source": "Procurement & vendor ERP",
    "mode": "schema"
  },
  {
    "id": "supplier_performance",
    "group": "Vendors & Procurement",
    "label": "Supplier Performance",
    "icon": "🏭",
    "builtin": false,
    "cols": [
      "Vendor / PO #",
      "Supplier",
      "Category",
      "Order Date",
      "Amount",
      "Lead Time",
      "Status"
    ],
    "source": "Procurement & vendor ERP",
    "mode": "schema"
  },
  {
    "id": "procurement_savings",
    "group": "Vendors & Procurement",
    "label": "Procurement Savings",
    "icon": "🏭",
    "builtin": false,
    "cols": [
      "Vendor / PO #",
      "Supplier",
      "Category",
      "Order Date",
      "Amount",
      "Lead Time",
      "Status"
    ],
    "source": "Procurement & vendor ERP",
    "mode": "schema"
  },
  {
    "id": "logistics_dashboard",
    "group": "Logistics & Delivery",
    "label": "Logistics Dashboard",
    "icon": "🛵",
    "builtin": false,
    "cols": [
      "Shipment / Hub",
      "Order Ref",
      "City",
      "Courier",
      "ETA / SLA",
      "Cost",
      "Status"
    ],
    "source": "Logistics & fleet tracking API",
    "mode": "schema"
  },
  {
    "id": "delivery_orders",
    "group": "Logistics & Delivery",
    "label": "Delivery Orders",
    "icon": "🛵",
    "builtin": false,
    "cols": [
      "Shipment / Hub",
      "Order Ref",
      "City",
      "Courier",
      "ETA / SLA",
      "Cost",
      "Status"
    ],
    "source": "Logistics & fleet tracking API",
    "mode": "schema"
  },
  {
    "id": "delivery_partners",
    "group": "Logistics & Delivery",
    "label": "Delivery Partners",
    "icon": "🛵",
    "builtin": false,
    "cols": [
      "Shipment / Hub",
      "Order Ref",
      "City",
      "Courier",
      "ETA / SLA",
      "Cost",
      "Status"
    ],
    "source": "Logistics & fleet tracking API",
    "mode": "schema"
  },
  {
    "id": "delivery_tracking",
    "group": "Logistics & Delivery",
    "label": "Delivery Tracking",
    "icon": "🛵",
    "builtin": false,
    "cols": [
      "Shipment / Hub",
      "Order Ref",
      "City",
      "Courier",
      "ETA / SLA",
      "Cost",
      "Status"
    ],
    "source": "Logistics & fleet tracking API",
    "mode": "schema"
  },
  {
    "id": "60_minute_delivery",
    "group": "Logistics & Delivery",
    "label": "60-Minute Delivery",
    "icon": "🛵",
    "builtin": false,
    "cols": [
      "Shipment / Hub",
      "Order Ref",
      "City",
      "Courier",
      "ETA / SLA",
      "Cost",
      "Status"
    ],
    "source": "Logistics & fleet tracking API",
    "mode": "schema"
  },
  {
    "id": "delivery_sla",
    "group": "Logistics & Delivery",
    "label": "Delivery SLA",
    "icon": "🛵",
    "builtin": false,
    "cols": [
      "Shipment / Hub",
      "Order Ref",
      "City",
      "Courier",
      "ETA / SLA",
      "Cost",
      "Status"
    ],
    "source": "Logistics & fleet tracking API",
    "mode": "schema"
  },
  {
    "id": "delivery_cost",
    "group": "Logistics & Delivery",
    "label": "Delivery Cost",
    "icon": "🛵",
    "builtin": false,
    "cols": [
      "Shipment / Hub",
      "Order Ref",
      "City",
      "Courier",
      "ETA / SLA",
      "Cost",
      "Status"
    ],
    "source": "Logistics & fleet tracking API",
    "mode": "schema"
  },
  {
    "id": "failed_deliveries",
    "group": "Logistics & Delivery",
    "label": "Failed Deliveries",
    "icon": "🛵",
    "builtin": false,
    "cols": [
      "Shipment / Hub",
      "Order Ref",
      "City",
      "Courier",
      "ETA / SLA",
      "Cost",
      "Status"
    ],
    "source": "Logistics & fleet tracking API",
    "mode": "schema"
  },
  {
    "id": "delivery_performance",
    "group": "Logistics & Delivery",
    "label": "Delivery Performance",
    "icon": "🛵",
    "builtin": false,
    "cols": [
      "Shipment / Hub",
      "Order Ref",
      "City",
      "Courier",
      "ETA / SLA",
      "Cost",
      "Status"
    ],
    "source": "Logistics & fleet tracking API",
    "mode": "schema"
  },
  {
    "id": "fashion_dashboard",
    "group": "Zenve Fashion",
    "label": "Fashion Dashboard",
    "icon": "👗",
    "builtin": false,
    "cols": [
      "SKU / Order",
      "Product",
      "Collection",
      "Channel",
      "Units",
      "Revenue",
      "Status"
    ],
    "source": "Zenve Fashion DB (orders_order, product, designer, settlements, showrooms)",
    "mode": "fashion"
  },
  {
    "id": "fashion_products",
    "group": "Zenve Fashion",
    "label": "Fashion Products",
    "icon": "👗",
    "builtin": false,
    "cols": [
      "SKU",
      "Product",
      "Designer",
      "Category",
      "Collection",
      "Price",
      "Units Sold",
      "Revenue",
      "Status"
    ],
    "source": "Zenve Fashion DB (product, collections, orders_orderitem, media)",
    "mode": "fashion"
  },
  {
    "id": "fashion_orders",
    "group": "Zenve Fashion",
    "label": "Fashion Orders",
    "icon": "👗",
    "builtin": false,
    "cols": [
      "Order #",
      "Date",
      "Customer",
      "City",
      "Units",
      "Total",
      "Pay Status",
      "Order Status"
    ],
    "source": "Zenve Fashion DB (orders_order, payments_payment, orders_shipment, orders_returnrequest*)",
    "mode": "fashion"
  },
  {
    "id": "fashion_customers",
    "group": "Zenve Fashion",
    "label": "Fashion Customers",
    "icon": "👗",
    "builtin": false,
    "cols": [
      "Customer",
      "City",
      "Orders",
      "Paid Orders",
      "Total Spend",
      "Last Order"
    ],
    "source": "Zenve Fashion DB (accounts_customer*, orders_order, cart_*, wishlist_*)",
    "mode": "fashion"
  },
  {
    "id": "fashion_inventory",
    "group": "Zenve Fashion",
    "label": "Fashion Inventory",
    "icon": "👗",
    "builtin": false,
    "cols": [
      "SKU",
      "Product",
      "Location",
      "Online Qty",
      "Offline Qty",
      "Total Qty",
      "Health"
    ],
    "source": "Zenve Fashion DB (product, product_size_stock)",
    "mode": "fashion"
  },
  {
    "id": "fashion_showrooms",
    "group": "Zenve Fashion",
    "label": "Fashion Showrooms",
    "icon": "👗",
    "builtin": false,
    "cols": [
      "Date",
      "Visitor",
      "Guests",
      "Pet",
      "Service Interest",
      "Status"
    ],
    "source": "Zenve Fashion DB (showroom_appointments, offline_plan_request, offline_fashion_credit)",
    "mode": "fashion"
  },
  {
    "id": "online_fashion_sales",
    "group": "Zenve Fashion",
    "label": "Online Fashion Sales",
    "icon": "👗",
    "builtin": false,
    "cols": [
      "Date",
      "Category",
      "SKU",
      "Product",
      "Selling Price"
    ],
    "source": "Zenve Fashion DB (orders_order, payments_payment, online_fashion_credit, daily_featured_selection)",
    "mode": "fashion"
  },
  {
    "id": "fashion_revenue",
    "group": "Zenve Fashion",
    "label": "Fashion Revenue",
    "icon": "👗",
    "builtin": false,
    "cols": [
      "Designer",
      "Revenue",
      "Share %"
    ],
    "source": "Zenve Fashion DB (orders_order, orders_orderitem, product, designer)",
    "mode": "fashion"
  },
  {
    "id": "fashion_profitability",
    "group": "Zenve Fashion",
    "label": "Fashion Profitability",
    "icon": "👗",
    "builtin": false,
    "cols": [
      "Designer",
      "GMV",
      "Commission",
      "PG Fee",
      "Payout",
      "Margin %"
    ],
    "source": "Zenve Fashion DB (orders_settlement, designer, designer_credit_statement)",
    "mode": "fashion"
  },
  {
    "id": "fashion_designers",
    "group": "Zenve Fashion",
    "label": "Designers & KYC",
    "icon": "🧵",
    "builtin": false,
    "cols": ["Code", "Brand", "City", "Stage", "KYC", "Bank", "Lifetime GMV"],
    "source": "Zenve Fashion DB (designer, designer_account_details, designer_credit_wallet)",
    "mode": "fashion"
  },
  {
    "id": "fashion_credits",
    "group": "Zenve Fashion",
    "label": "Credits & Plans",
    "icon": "💳",
    "builtin": false,
    "cols": ["Designer", "Online Plan", "Online Cr.", "Offline Plan", "Offline Cr.", "Used"],
    "source": "Zenve Fashion DB (designer_credit_*, online_fashion_credit, offline_*)",
    "mode": "fashion"
  },
  {
    "id": "fashion_returns",
    "group": "Zenve Fashion",
    "label": "Fashion Returns",
    "icon": "↩️",
    "builtin": false,
    "cols": ["Req ID", "Order #", "Customer", "Reason", "Status", "Qty", "Refund"],
    "source": "Zenve Fashion DB (orders_returnrequest, orders_returnrequestitem, orders_returnrequestimage)",
    "mode": "fashion"
  },
  {
    "id": "fashion_shipments",
    "group": "Zenve Fashion",
    "label": "Fashion Shipments",
    "icon": "📦",
    "builtin": false,
    "cols": ["Tracking #", "Order #", "Customer", "Courier", "Status", "Destination"],
    "source": "Zenve Fashion DB (orders_shipment)",
    "mode": "fashion"
  },
  {
    "id": "fashion_payments",
    "group": "Zenve Fashion",
    "label": "Fashion Payments",
    "icon": "💰",
    "builtin": false,
    "cols": ["Payment ID", "Order #", "Gateway", "Amount", "Status", "Date"],
    "source": "Zenve Fashion DB (payments_payment — signature excluded)",
    "mode": "fashion"
  },
  {
    "id": "fashion_intent",
    "group": "Zenve Fashion",
    "label": "Cart & Wishlist Intent",
    "icon": "🛍️",
    "builtin": false,
    "cols": ["SKU", "Product", "Units", "Shoppers", "Cart Value"],
    "source": "Zenve Fashion DB (cart_*, wishlist_*, daily_featured_selection)",
    "mode": "fashion"
  },
  {
    "id": "fashion_ops",
    "group": "Zenve Fashion",
    "label": "Media & Email Ops",
    "icon": "📡",
    "builtin": false,
    "cols": ["Pipeline", "Status", "Attempts", "Last Error"],
    "source": "Zenve Fashion DB (products_media*, designers_designeremail*, accounts_notificationread)",
    "mode": "fashion"
  },
  {
    "id": "fashion_employees",
    "group": "Zenve Fashion",
    "label": "Fashion Staff",
    "icon": "👥",
    "builtin": false,
    "cols": ["Employee ID", "Designation", "City", "Joining Date", "Status"],
    "source": "Zenve Fashion DB (accounts_employee)",
    "mode": "fashion"
  },
  {
    "id": "fashion_status",
    "group": "Zenve Fashion",
    "label": "Fashion DB Status",
    "icon": "🗄️",
    "builtin": false,
    "cols": ["Table Name", "Status", "Columns Detected", "Row Count"],
    "source": "Zenve Fashion DB (all 33 schema tables)",
    "mode": "fashion"
  },
  {
    "id": "b2b_dashboard",
    "group": "B2B / Enterprise",
    "label": "B2B Dashboard",
    "icon": "🏢",
    "builtin": false,
    "cols": [
      "Account ID",
      "Organization",
      "Contract Tier",
      "Orders",
      "Receivables",
      "Revenue",
      "Status"
    ],
    "source": "B2B CRM & contract ledger",
    "mode": "schema"
  },
  {
    "id": "enterprise_customers",
    "group": "B2B / Enterprise",
    "label": "Enterprise Customers",
    "icon": "🏢",
    "builtin": false,
    "cols": [
      "Account ID",
      "Organization",
      "Contract Tier",
      "Orders",
      "Receivables",
      "Revenue",
      "Status"
    ],
    "source": "B2B CRM & contract ledger",
    "mode": "schema"
  },
  {
    "id": "corporate_accounts",
    "group": "B2B / Enterprise",
    "label": "Corporate Accounts",
    "icon": "🏢",
    "builtin": false,
    "cols": [
      "Account ID",
      "Organization",
      "Contract Tier",
      "Orders",
      "Receivables",
      "Revenue",
      "Status"
    ],
    "source": "B2B CRM & contract ledger",
    "mode": "schema"
  },
  {
    "id": "b2b_orders",
    "group": "B2B / Enterprise",
    "label": "B2B Orders",
    "icon": "🏢",
    "builtin": false,
    "cols": [
      "Account ID",
      "Organization",
      "Contract Tier",
      "Orders",
      "Receivables",
      "Revenue",
      "Status"
    ],
    "source": "B2B CRM & contract ledger",
    "mode": "schema"
  },
  {
    "id": "b2b_sales",
    "group": "B2B / Enterprise",
    "label": "B2B Sales",
    "icon": "🏢",
    "builtin": false,
    "cols": [
      "Account ID",
      "Organization",
      "Contract Tier",
      "Orders",
      "Receivables",
      "Revenue",
      "Status"
    ],
    "source": "B2B CRM & contract ledger",
    "mode": "schema"
  },
  {
    "id": "b2b_revenue",
    "group": "B2B / Enterprise",
    "label": "B2B Revenue",
    "icon": "🏢",
    "builtin": false,
    "cols": [
      "Account ID",
      "Organization",
      "Contract Tier",
      "Orders",
      "Receivables",
      "Revenue",
      "Status"
    ],
    "source": "B2B CRM & contract ledger",
    "mode": "schema"
  },
  {
    "id": "contracts",
    "group": "B2B / Enterprise",
    "label": "Contracts",
    "icon": "🏢",
    "builtin": false,
    "cols": [
      "Account ID",
      "Organization",
      "Contract Tier",
      "Orders",
      "Receivables",
      "Revenue",
      "Status"
    ],
    "source": "B2B CRM & contract ledger",
    "mode": "schema"
  },
  {
    "id": "enterprise_pricing",
    "group": "B2B / Enterprise",
    "label": "Enterprise Pricing",
    "icon": "🏢",
    "builtin": false,
    "cols": [
      "Account ID",
      "Organization",
      "Contract Tier",
      "Orders",
      "Receivables",
      "Revenue",
      "Status"
    ],
    "source": "B2B CRM & contract ledger",
    "mode": "schema"
  },
  {
    "id": "b2b_receivables",
    "group": "B2B / Enterprise",
    "label": "B2B Receivables",
    "icon": "🏢",
    "builtin": false,
    "cols": [
      "Account ID",
      "Organization",
      "Contract Tier",
      "Orders",
      "Receivables",
      "Revenue",
      "Status"
    ],
    "source": "B2B CRM & contract ledger",
    "mode": "schema"
  },
  {
    "id": "import_dashboard",
    "group": "Import & Export",
    "label": "Import Dashboard",
    "icon": "🌐",
    "builtin": false,
    "cols": [
      "Shipment Ref",
      "Counterparty",
      "Origin / Dest",
      "Customs Docs",
      "HS Code",
      "Value",
      "Status"
    ],
    "source": "Trade & customs documentation system",
    "mode": "schema"
  },
  {
    "id": "export_dashboard",
    "group": "Import & Export",
    "label": "Export Dashboard",
    "icon": "🌐",
    "builtin": false,
    "cols": [
      "Shipment Ref",
      "Counterparty",
      "Origin / Dest",
      "Customs Docs",
      "HS Code",
      "Value",
      "Status"
    ],
    "source": "Trade & customs documentation system",
    "mode": "schema"
  },
  {
    "id": "import_orders",
    "group": "Import & Export",
    "label": "Import Orders",
    "icon": "🌐",
    "builtin": false,
    "cols": [
      "Shipment Ref",
      "Counterparty",
      "Origin / Dest",
      "Customs Docs",
      "HS Code",
      "Value",
      "Status"
    ],
    "source": "Trade & customs documentation system",
    "mode": "schema"
  },
  {
    "id": "export_orders",
    "group": "Import & Export",
    "label": "Export Orders",
    "icon": "🌐",
    "builtin": false,
    "cols": [
      "Shipment Ref",
      "Counterparty",
      "Origin / Dest",
      "Customs Docs",
      "HS Code",
      "Value",
      "Status"
    ],
    "source": "Trade & customs documentation system",
    "mode": "schema"
  },
  {
    "id": "suppliers",
    "group": "Import & Export",
    "label": "Suppliers",
    "icon": "🌐",
    "builtin": false,
    "cols": [
      "Shipment Ref",
      "Counterparty",
      "Origin / Dest",
      "Customs Docs",
      "HS Code",
      "Value",
      "Status"
    ],
    "source": "Trade & customs documentation system",
    "mode": "schema"
  },
  {
    "id": "buyers",
    "group": "Import & Export",
    "label": "Buyers",
    "icon": "🌐",
    "builtin": false,
    "cols": [
      "Shipment Ref",
      "Counterparty",
      "Origin / Dest",
      "Customs Docs",
      "HS Code",
      "Value",
      "Status"
    ],
    "source": "Trade & customs documentation system",
    "mode": "schema"
  },
  {
    "id": "customs_documentation",
    "group": "Import & Export",
    "label": "Customs & Documentation",
    "icon": "🌐",
    "builtin": false,
    "cols": [
      "Shipment Ref",
      "Counterparty",
      "Origin / Dest",
      "Customs Docs",
      "HS Code",
      "Value",
      "Status"
    ],
    "source": "Trade & customs documentation system",
    "mode": "schema"
  },
  {
    "id": "logistics",
    "group": "Import & Export",
    "label": "Logistics",
    "icon": "🌐",
    "builtin": false,
    "cols": [
      "Shipment Ref",
      "Counterparty",
      "Origin / Dest",
      "Customs Docs",
      "HS Code",
      "Value",
      "Status"
    ],
    "source": "Trade & customs documentation system",
    "mode": "schema"
  },
  {
    "id": "import_export_profitability",
    "group": "Import & Export",
    "label": "Import/Export Profitability",
    "icon": "🌐",
    "builtin": false,
    "cols": [
      "Shipment Ref",
      "Counterparty",
      "Origin / Dest",
      "Customs Docs",
      "HS Code",
      "Value",
      "Status"
    ],
    "source": "Trade & customs documentation system",
    "mode": "schema"
  },
  {
    "id": "subscription_dashboard",
    "group": "Subscriptions",
    "label": "Subscription Dashboard",
    "icon": "🔁",
    "builtin": false,
    "cols": [
      "Subscription ID",
      "Customer",
      "Plan",
      "Renewal Date",
      "MRR",
      "Churn Risk",
      "Status"
    ],
    "source": "Subscription billing engine",
    "mode": "schema"
  },
  {
    "id": "active_subscriptions",
    "group": "Subscriptions",
    "label": "Active Subscriptions",
    "icon": "🔁",
    "builtin": false,
    "cols": [
      "Subscription ID",
      "Customer",
      "Plan",
      "Renewal Date",
      "MRR",
      "Churn Risk",
      "Status"
    ],
    "source": "Subscription billing engine",
    "mode": "schema"
  },
  {
    "id": "new_subscriptions",
    "group": "Subscriptions",
    "label": "New Subscriptions",
    "icon": "🔁",
    "builtin": false,
    "cols": [
      "Subscription ID",
      "Customer",
      "Plan",
      "Renewal Date",
      "MRR",
      "Churn Risk",
      "Status"
    ],
    "source": "Subscription billing engine",
    "mode": "schema"
  },
  {
    "id": "renewals",
    "group": "Subscriptions",
    "label": "Renewals",
    "icon": "🔁",
    "builtin": false,
    "cols": [
      "Subscription ID",
      "Customer",
      "Plan",
      "Renewal Date",
      "MRR",
      "Churn Risk",
      "Status"
    ],
    "source": "Subscription billing engine",
    "mode": "schema"
  },
  {
    "id": "expiring_subscriptions",
    "group": "Subscriptions",
    "label": "Expiring Subscriptions",
    "icon": "🔁",
    "builtin": false,
    "cols": [
      "Subscription ID",
      "Customer",
      "Plan",
      "Renewal Date",
      "MRR",
      "Churn Risk",
      "Status"
    ],
    "source": "Subscription billing engine",
    "mode": "schema"
  },
  {
    "id": "churn",
    "group": "Subscriptions",
    "label": "Churn",
    "icon": "🔁",
    "builtin": false,
    "cols": [
      "Subscription ID",
      "Customer",
      "Plan",
      "Renewal Date",
      "MRR",
      "Churn Risk",
      "Status"
    ],
    "source": "Subscription billing engine",
    "mode": "schema"
  },
  {
    "id": "subscription_revenue",
    "group": "Subscriptions",
    "label": "Subscription Revenue",
    "icon": "🔁",
    "builtin": false,
    "cols": [
      "Subscription ID",
      "Customer",
      "Plan",
      "Renewal Date",
      "MRR",
      "Churn Risk",
      "Status"
    ],
    "source": "Subscription billing engine",
    "mode": "schema"
  },
  {
    "id": "subscription_analytics",
    "group": "Subscriptions",
    "label": "Subscription Analytics",
    "icon": "🔁",
    "builtin": false,
    "cols": [
      "Subscription ID",
      "Customer",
      "Plan",
      "Renewal Date",
      "MRR",
      "Churn Risk",
      "Status"
    ],
    "source": "Subscription billing engine",
    "mode": "schema"
  },
  {
    "id": "sales_reports",
    "group": "Reports & Analytics",
    "label": "Sales Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "sales"
  },
  {
    "id": "revenue_reports",
    "group": "Reports & Analytics",
    "label": "Revenue Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "sales"
  },
  {
    "id": "customer_reports",
    "group": "Reports & Analytics",
    "label": "Customer Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "sales"
  },
  {
    "id": "pet_reports",
    "group": "Reports & Analytics",
    "label": "Pet Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "report"
  },
  {
    "id": "doctor_reports",
    "group": "Reports & Analytics",
    "label": "Doctor Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "report"
  },
  {
    "id": "clinic_reports",
    "group": "Reports & Analytics",
    "label": "Clinic Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "report"
  },
  {
    "id": "product_reports",
    "group": "Reports & Analytics",
    "label": "Product Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "inventory"
  },
  {
    "id": "inventory_reports",
    "group": "Reports & Analytics",
    "label": "Inventory Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "inventory"
  },
  {
    "id": "finance_reports",
    "group": "Reports & Analytics",
    "label": "Finance Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "report"
  },
  {
    "id": "hr_reports",
    "group": "Reports & Analytics",
    "label": "HR Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "report"
  },
  {
    "id": "marketing_reports",
    "group": "Reports & Analytics",
    "label": "Marketing Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "report"
  },
  {
    "id": "operations_reports",
    "group": "Reports & Analytics",
    "label": "Operations Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "report"
  },
  {
    "id": "vendor_reports",
    "group": "Reports & Analytics",
    "label": "Vendor Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "report"
  },
  {
    "id": "custom_reports",
    "group": "Reports & Analytics",
    "label": "Custom Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "report"
  },
  {
    "id": "scheduled_reports",
    "group": "Reports & Analytics",
    "label": "Scheduled Reports",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "report"
  },
  {
    "id": "export_center",
    "group": "Reports & Analytics",
    "label": "Export Center",
    "icon": "📑",
    "builtin": false,
    "cols": [
      "Report Name",
      "Scope",
      "Records",
      "Date Range",
      "Format",
      "Action"
    ],
    "source": "Reporting engine (CSV / JSON)",
    "mode": "sales"
  },
  {
    "id": "ask_zenve_ai",
    "group": "AI Assistant",
    "label": "Ask Zenve AI",
    "icon": "🤖",
    "builtin": false,
    "cols": [
      "Signal / Insight",
      "Model / Rule",
      "Period",
      "Confidence",
      "Impact",
      "Status"
    ],
    "source": "Zenve AI & ML inference service",
    "mode": "ai"
  },
  {
    "id": "business_insights",
    "group": "AI Assistant",
    "label": "Business Insights",
    "icon": "🤖",
    "builtin": false,
    "cols": [
      "Signal / Insight",
      "Model / Rule",
      "Period",
      "Confidence",
      "Impact",
      "Status"
    ],
    "source": "Zenve AI & ML inference service",
    "mode": "ai"
  },
  {
    "id": "revenue_intelligence",
    "group": "AI Assistant",
    "label": "Revenue Intelligence",
    "icon": "🤖",
    "builtin": false,
    "cols": [
      "Signal / Insight",
      "Model / Rule",
      "Period",
      "Confidence",
      "Impact",
      "Status"
    ],
    "source": "Zenve AI & ML inference service",
    "mode": "ai"
  },
  {
    "id": "demand_forecast",
    "group": "AI Assistant",
    "label": "Demand Forecast",
    "icon": "🤖",
    "builtin": false,
    "cols": [
      "Signal / Insight",
      "Model / Rule",
      "Period",
      "Confidence",
      "Impact",
      "Status"
    ],
    "source": "Zenve AI & ML inference service",
    "mode": "ai"
  },
  {
    "id": "inventory_prediction",
    "group": "AI Assistant",
    "label": "Inventory Prediction",
    "icon": "🤖",
    "builtin": false,
    "cols": [
      "Signal / Insight",
      "Model / Rule",
      "Period",
      "Confidence",
      "Impact",
      "Status"
    ],
    "source": "Zenve AI & ML inference service",
    "mode": "ai"
  },
  {
    "id": "customer_prediction",
    "group": "AI Assistant",
    "label": "Customer Prediction",
    "icon": "🤖",
    "builtin": false,
    "cols": [
      "Signal / Insight",
      "Model / Rule",
      "Period",
      "Confidence",
      "Impact",
      "Status"
    ],
    "source": "Zenve AI & ML inference service",
    "mode": "ai"
  },
  {
    "id": "churn_prediction",
    "group": "AI Assistant",
    "label": "Churn Prediction",
    "icon": "🤖",
    "builtin": false,
    "cols": [
      "Signal / Insight",
      "Model / Rule",
      "Period",
      "Confidence",
      "Impact",
      "Status"
    ],
    "source": "Zenve AI & ML inference service",
    "mode": "ai"
  },
  {
    "id": "profit_prediction",
    "group": "AI Assistant",
    "label": "Profit Prediction",
    "icon": "🤖",
    "builtin": false,
    "cols": [
      "Signal / Insight",
      "Model / Rule",
      "Period",
      "Confidence",
      "Impact",
      "Status"
    ],
    "source": "Zenve AI & ML inference service",
    "mode": "ai"
  },
  {
    "id": "anomaly_detection",
    "group": "AI Assistant",
    "label": "Anomaly Detection",
    "icon": "🤖",
    "builtin": false,
    "cols": [
      "Signal / Insight",
      "Model / Rule",
      "Period",
      "Confidence",
      "Impact",
      "Status"
    ],
    "source": "Zenve AI & ML inference service",
    "mode": "ai"
  },
  {
    "id": "ai_recommendations",
    "group": "AI Assistant",
    "label": "AI Recommendations",
    "icon": "🤖",
    "builtin": false,
    "cols": [
      "Signal / Insight",
      "Model / Rule",
      "Period",
      "Confidence",
      "Impact",
      "Status"
    ],
    "source": "Zenve AI & ML inference service",
    "mode": "ai"
  },
  {
    "id": "critical_alerts",
    "group": "Alerts & Notifications",
    "label": "Critical Alerts",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "revenue_alerts",
    "group": "Alerts & Notifications",
    "label": "Revenue Alerts",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "inventory_alerts",
    "group": "Alerts & Notifications",
    "label": "Inventory Alerts",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "payment_alerts",
    "group": "Alerts & Notifications",
    "label": "Payment Alerts",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "order_alerts",
    "group": "Alerts & Notifications",
    "label": "Order Alerts",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "delivery_alerts",
    "group": "Alerts & Notifications",
    "label": "Delivery Alerts",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "finance_alerts",
    "group": "Alerts & Notifications",
    "label": "Finance Alerts",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "hr_alerts",
    "group": "Alerts & Notifications",
    "label": "HR Alerts",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "system_alerts",
    "group": "Alerts & Notifications",
    "label": "System Alerts",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "alert_rules",
    "group": "Alerts & Notifications",
    "label": "Alert Rules",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "notification_center",
    "group": "Alerts & Notifications",
    "label": "Notification Center",
    "icon": "🔔",
    "builtin": false,
    "cols": [
      "Alert ID",
      "Severity",
      "Module",
      "Message",
      "Triggered At",
      "Owner",
      "Status"
    ],
    "source": "Alerting & notification engine",
    "mode": "schema"
  },
  {
    "id": "audit_log",
    "group": "Audit & Compliance",
    "label": "Audit Log",
    "icon": "🛡️",
    "builtin": false,
    "cols": [
      "Event ID",
      "Timestamp",
      "Actor",
      "Action",
      "Entity",
      "IP / Source",
      "Status"
    ],
    "source": "Audit log store",
    "mode": "schema"
  },
  {
    "id": "user_activity",
    "group": "Audit & Compliance",
    "label": "User Activity",
    "icon": "🛡️",
    "builtin": false,
    "cols": [
      "Event ID",
      "Timestamp",
      "Actor",
      "Action",
      "Entity",
      "IP / Source",
      "Status"
    ],
    "source": "Audit log store",
    "mode": "schema"
  },
  {
    "id": "login_history",
    "group": "Audit & Compliance",
    "label": "Login History",
    "icon": "🛡️",
    "builtin": false,
    "cols": [
      "Event ID",
      "Timestamp",
      "Actor",
      "Action",
      "Entity",
      "IP / Source",
      "Status"
    ],
    "source": "Audit log store",
    "mode": "schema"
  },
  {
    "id": "data_changes",
    "group": "Audit & Compliance",
    "label": "Data Changes",
    "icon": "🛡️",
    "builtin": false,
    "cols": [
      "Event ID",
      "Timestamp",
      "Actor",
      "Action",
      "Entity",
      "IP / Source",
      "Status"
    ],
    "source": "Audit log store",
    "mode": "schema"
  },
  {
    "id": "financial_audit_trail",
    "group": "Audit & Compliance",
    "label": "Financial Audit Trail",
    "icon": "🛡️",
    "builtin": false,
    "cols": [
      "Event ID",
      "Timestamp",
      "Actor",
      "Action",
      "Entity",
      "IP / Source",
      "Status"
    ],
    "source": "Audit log store",
    "mode": "schema"
  },
  {
    "id": "order_audit_trail",
    "group": "Audit & Compliance",
    "label": "Order Audit Trail",
    "icon": "🛡️",
    "builtin": false,
    "cols": [
      "Event ID",
      "Timestamp",
      "Actor",
      "Action",
      "Entity",
      "IP / Source",
      "Status"
    ],
    "source": "Audit log store",
    "mode": "schema"
  },
  {
    "id": "inventory_audit_trail",
    "group": "Audit & Compliance",
    "label": "Inventory Audit Trail",
    "icon": "🛡️",
    "builtin": false,
    "cols": [
      "Event ID",
      "Timestamp",
      "Actor",
      "Action",
      "Entity",
      "IP / Source",
      "Status"
    ],
    "source": "Audit log store",
    "mode": "schema"
  },
  {
    "id": "approval_history",
    "group": "Audit & Compliance",
    "label": "Approval History",
    "icon": "🛡️",
    "builtin": false,
    "cols": [
      "Event ID",
      "Timestamp",
      "Actor",
      "Action",
      "Entity",
      "IP / Source",
      "Status"
    ],
    "source": "Audit log store",
    "mode": "schema"
  },
  {
    "id": "compliance_dashboard",
    "group": "Audit & Compliance",
    "label": "Compliance Dashboard",
    "icon": "🛡️",
    "builtin": false,
    "cols": [
      "Event ID",
      "Timestamp",
      "Actor",
      "Action",
      "Entity",
      "IP / Source",
      "Status"
    ],
    "source": "Audit log store",
    "mode": "schema"
  },
  {
    "id": "application_health",
    "group": "System Health",
    "label": "Application Health",
    "icon": "💚",
    "builtin": false,
    "cols": [
      "Service",
      "Endpoint",
      "Status",
      "Latency",
      "Checked At",
      "Details"
    ],
    "source": "Live service health probe",
    "mode": "health"
  },
  {
    "id": "api_health",
    "group": "System Health",
    "label": "API Health",
    "icon": "💚",
    "builtin": false,
    "cols": [
      "Service",
      "Endpoint",
      "Status",
      "Latency",
      "Checked At",
      "Details"
    ],
    "source": "Live service health probe",
    "mode": "health"
  },
  {
    "id": "database_health",
    "group": "System Health",
    "label": "Database Health",
    "icon": "💚",
    "builtin": false,
    "cols": [
      "Service",
      "Endpoint",
      "Status",
      "Latency",
      "Checked At",
      "Details"
    ],
    "source": "Live service health probe",
    "mode": "health"
  },
  {
    "id": "payment_gateway",
    "group": "System Health",
    "label": "Payment Gateway",
    "icon": "💚",
    "builtin": false,
    "cols": [
      "Service",
      "Endpoint",
      "Status",
      "Latency",
      "Checked At",
      "Details"
    ],
    "source": "Live service health probe",
    "mode": "schema"
  },
  {
    "id": "crm_status",
    "group": "System Health",
    "label": "CRM Status",
    "icon": "💚",
    "builtin": false,
    "cols": [
      "Service",
      "Endpoint",
      "Status",
      "Latency",
      "Checked At",
      "Details"
    ],
    "source": "Live service health probe",
    "mode": "schema"
  },
  {
    "id": "inventory_system",
    "group": "System Health",
    "label": "Inventory System",
    "icon": "💚",
    "builtin": false,
    "cols": [
      "Service",
      "Endpoint",
      "Status",
      "Latency",
      "Checked At",
      "Details"
    ],
    "source": "Live service health probe",
    "mode": "health"
  },
  {
    "id": "accounting_system",
    "group": "System Health",
    "label": "Accounting System",
    "icon": "💚",
    "builtin": false,
    "cols": [
      "Service",
      "Endpoint",
      "Status",
      "Latency",
      "Checked At",
      "Details"
    ],
    "source": "Live service health probe",
    "mode": "schema"
  },
  {
    "id": "marketing_integrations",
    "group": "System Health",
    "label": "Marketing Integrations",
    "icon": "💚",
    "builtin": false,
    "cols": [
      "Service",
      "Endpoint",
      "Status",
      "Latency",
      "Checked At",
      "Details"
    ],
    "source": "Live service health probe",
    "mode": "schema"
  },
  {
    "id": "notification_services",
    "group": "System Health",
    "label": "Notification Services",
    "icon": "💚",
    "builtin": false,
    "cols": [
      "Service",
      "Endpoint",
      "Status",
      "Latency",
      "Checked At",
      "Details"
    ],
    "source": "Live service health probe",
    "mode": "schema"
  },
  {
    "id": "integration_logs",
    "group": "System Health",
    "label": "Integration Logs",
    "icon": "💚",
    "builtin": false,
    "cols": [
      "Service",
      "Endpoint",
      "Status",
      "Latency",
      "Checked At",
      "Details"
    ],
    "source": "Live service health probe",
    "mode": "schema"
  },
  {
    "id": "company_settings",
    "group": "Settings",
    "label": "Company Settings",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "business_units",
    "group": "Settings",
    "label": "Business Units",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "locations",
    "group": "Settings",
    "label": "Locations",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "users",
    "group": "Settings",
    "label": "Users",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "roles_permissions",
    "group": "Settings",
    "label": "Roles & Permissions",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "approval_workflows",
    "group": "Settings",
    "label": "Approval Workflows",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "notification_settings",
    "group": "Settings",
    "label": "Notification Settings",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "dashboard_settings",
    "group": "Settings",
    "label": "Dashboard Settings",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "tax_settings",
    "group": "Settings",
    "label": "Tax Settings",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "payment_settings",
    "group": "Settings",
    "label": "Payment Settings",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "delivery_settings",
    "group": "Settings",
    "label": "Delivery Settings",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "api_integrations",
    "group": "Settings",
    "label": "API & Integrations",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "security",
    "group": "Settings",
    "label": "Security",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  },
  {
    "id": "backup_recovery",
    "group": "Settings",
    "label": "Backup & Recovery",
    "icon": "⚙️",
    "builtin": false,
    "cols": [
      "Setting Key",
      "Label",
      "Current Value",
      "Scope",
      "Updated At",
      "Status"
    ],
    "source": "Platform configuration store",
    "mode": "settings"
  }
];

  function initSidebarModules() {
    if (!window.ZenveDashboard) {
      setTimeout(initSidebarModules, 100);
      return;
    }

    var ZD = window.ZenveDashboard;
    var u = ZD.utils;
    function fmt(n) { return u.inr ? u.inr.format(Number(n) || 0) : '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN'); }
    function esc(s) { return u.esc(s == null ? '' : String(s)); }

    function downloadCsv(filename, headers, rows) {
      var lines = [headers.map(function(h){ return '"' + String(h).replace(/"/g, '""') + '"'; }).join(',')];
      (rows || []).forEach(function(r){
        lines.push(r.map(function(v){ return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','));
      });
      var blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 200);
    }

    function toolbarHtml(sp, extraBtn) {
      return '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">' +
        '<div><h3 style="font-size:16px;font-weight:600;color:var(--foreground);margin:0;">' + esc(sp.icon) + ' ' + esc(sp.label) + '</h3>' +
        '<p style="font-size:12px;color:var(--muted-foreground);margin:2px 0 0 0;">' + esc(sp.group) + ' · Source: ' + esc(sp.source) + '</p></div>' +
        '<div style="display:flex;gap:8px;align-items:center;">' +
        '<input type="search" class="zsd-search zsd-mod-search" placeholder="Filter table…" style="height:32px;padding:0 10px;font-size:12px;" aria-label="Filter ' + esc(sp.label) + '">' +
        (extraBtn || '') +
        '<button type="button" class="zsd-btn zsd-mod-export">⭳ Export CSV</button>' +
        '</div></div>';
    }

    function tableHtml(cols, rowsHtml, emptyMsg) {
      var head = '<thead><tr>' + cols.map(function(c){ return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead>';
      var body = rowsHtml && rowsHtml.length
        ? '<tbody>' + rowsHtml + '</tbody>'
        : '<tbody><tr><td colspan="' + cols.length + '" style="text-align:center;padding:32px 16px;color:var(--muted-foreground);">' + esc(emptyMsg) + '</td></tr></tbody>';
      return '<div class="zsd-tbl-wrap"><table class="zsd-tbl">' + head + body + '</table></div>';
    }

    function wireSearch(container) {
      var inp = container.querySelector('.zsd-mod-search');
      if (!inp) return;
      inp.oninput = function() {
        var q = inp.value.trim().toLowerCase();
        container.querySelectorAll('tbody tr').forEach(function(tr){
          if (tr.querySelector('td[colspan]')) return;
          tr.style.display = (!q || tr.textContent.toLowerCase().indexOf(q) >= 0) ? '' : 'none';
        });
      };
    }

    function renderSalesBacked(sp, state, container) {
      var list = u.rows(state.from, state.to);
      var paidList = u.paid(list);
      var pendingList = list.filter(function(s){ return s.status === 'Pending'; });
      var refundedList = list.filter(function(s){ return s.status === 'Refunded'; });
      var cancelledList = list.filter(function(s){ return s.status === 'Cancelled'; });
      var metrics = (state.data && state.data.metrics) || [];
      var fMetrics = metrics.filter(function(m){
        return (!state.from || m.business_date >= state.from) && (!state.to || m.business_date <= state.to);
      });
      var downloads = fMetrics.reduce(function(a, m){ return a + (Number(m.android_downloads) || 0) + (Number(m.ios_downloads) || 0); }, 0);
      var gross = u.sum(paidList);
      var pendingAmt = u.sum(pendingList);
      var refundAmt = u.sum(refundedList);
      var custMap = {};
      list.forEach(function(s){
        var k = s.person || 'Unknown';
        if (!custMap[k]) custMap[k] = { name: k, city: s.city || '—', orders: 0, paidOrders: 0, last: '', rev: 0 };
        custMap[k].orders += 1;
        var d = u.safeDay(s.sold_at);
        if (d && d > custMap[k].last) custMap[k].last = d;
        if (s.status === 'Paid') {
          custMap[k].paidOrders += 1;
          custMap[k].rev += u.num(s.amount);
        }
      });
      var custs = Object.keys(custMap).map(function(k){ return custMap[k]; }).sort(function(a,b){ return b.rev - a.rev; });
      var repeatCusts = custs.filter(function(c){ return c.orders > 1; });

      var isCustomer = sp.group === 'Customers 360°' || sp.id === 'customer_reports';
      var isFinance = sp.group === 'Finance & Accounting';
      var isExec = sp.group === 'Executive Dashboard';

      var kpis, cols, rowsData, emptyMsg;

      if (isCustomer) {
        var filteredCusts = custs;
        if (sp.id === 'repeat_customers') filteredCusts = repeatCusts;
        else if (sp.id === 'new_customers') filteredCusts = custs.filter(function(c){ return c.orders === 1; });
        else if (sp.id === 'customer_complaints') filteredCusts = [];
        var avgLtv = custs.length ? gross / custs.length : 0;
        var retRate = custs.length ? ((repeatCusts.length / custs.length) * 100).toFixed(1) + '%' : '—';
        kpis = [
          ['Customers in View', String(filteredCusts.length), '<div class="zsd-delta">From live sales</div>'],
          ['Repeat Rate', retRate, '<div class="zsd-delta">' + repeatCusts.length + ' repeat accounts</div>'],
          ['Avg Paid Spend', fmt(avgLtv), '<div class="zsd-delta">Per customer</div>'],
          ['Total Paid Revenue', fmt(gross), '<div class="zsd-delta">Selected range</div>']
        ];
        cols = ['Customer', 'City', 'Orders', 'Paid Orders', 'Last Order', 'Total Spend'];
        rowsData = filteredCusts.map(function(c){ return [c.name, c.city, c.orders, c.paidOrders, c.last || '—', fmt(c.rev)]; });
        emptyMsg = sp.id === 'customer_complaints'
          ? 'No support/complaints source connected yet. Zero mock complaints displayed.'
          : 'No customer records in the selected date range yet. Record or upload live sales to populate.';
      } else if (isFinance) {
        var connected = sp.id === 'revenue' || sp.id === 'refunds' || sp.id === 'payments' || sp.id === 'invoices' || sp.id === 'accounts_receivable' || sp.id === 'finance_dashboard' || sp.id === 'profit_loss';
        kpis = [
          ['Paid Revenue', fmt(gross), '<div class="zsd-delta">' + paidList.length + ' paid orders</div>'],
          ['Pending / AR', fmt(pendingAmt), '<div class="zsd-delta">' + pendingList.length + ' pending orders</div>'],
          ['Refunds', fmt(refundAmt), '<div class="zsd-delta">' + refundedList.length + ' refunded orders</div>'],
          ['Ledger Fields (COGS/OpEx/Tax)', '—', '<div class="zsd-delta">' + (connected ? 'Partial live sales feed' : 'Accounting ledger not connected') + '</div>']
        ];
        cols = ['Reference', 'Category', 'Date', 'Status', 'Amount'];
        var finRows = sp.id === 'refunds' ? refundedList : (sp.id === 'accounts_receivable' ? pendingList : (sp.id === 'payments' || sp.id === 'invoices' || sp.id === 'revenue' ? paidList : list));
        if (!connected) finRows = [];
        rowsData = finRows.map(function(s){ return [s.transaction_ref || '—', s.source || '—', u.safeDay(s.sold_at) || '—', s.status || '—', fmt(s.amount)]; });
        emptyMsg = connected
          ? 'No matching financial transactions yet in the selected period.'
          : 'Connect your accounting/ERP ledger to populate ' + sp.label + '. Zero mock figures displayed.';
      } else if (sp.id === 'sales_funnel') {
        var funnel = [
          ['App Downloads (Tracked)', downloads, '—'],
          ['Total Orders Created', list.length, downloads ? ((list.length / downloads) * 100).toFixed(1) + '%' : '—'],
          ['Paid Orders', paidList.length, list.length ? ((paidList.length / list.length) * 100).toFixed(1) + '%' : '—'],
          ['Pending Orders', pendingList.length, list.length ? ((pendingList.length / list.length) * 100).toFixed(1) + '%' : '—'],
          ['Cancelled / Refunded', cancelledList.length + refundedList.length, list.length ? (((cancelledList.length + refundedList.length) / list.length) * 100).toFixed(1) + '%' : '—']
        ];
        kpis = [
          ['App Installs', String(downloads), '<div class="zsd-delta">Tracked daily metrics</div>'],
          ['Orders Created', String(list.length), '<div class="zsd-delta">Live pipeline</div>'],
          ['Paid Conversion', list.length ? ((paidList.length / list.length) * 100).toFixed(1) + '%' : '—', '<div class="zsd-delta">' + paidList.length + ' settled</div>'],
          ['Net Revenue', fmt(gross - refundAmt), '<div class="zsd-delta">Paid minus refunds</div>']
        ];
        cols = ['Funnel Stage', 'Count', 'Conversion %'];
        rowsData = funnel;
        emptyMsg = 'No funnel events recorded yet.';
      } else if (sp.id === 'targets_achievement' || sp.id === 'sales_forecast') {
        kpis = [
          ['Actual Paid Revenue', fmt(gross), '<div class="zsd-delta">' + paidList.length + ' paid orders</div>'],
          ['Target / Quota', '—', '<div class="zsd-delta">Not configured</div>'],
          ['Achievement %', '—', '<div class="zsd-delta">Awaiting target values</div>'],
          ['Forecast Run Rate', fmt(fMetrics.length ? (gross / fMetrics.length) * 30 : 0), '<div class="zsd-delta">' + (fMetrics.length ? '30-day projection from live pace' : 'Need daily metrics') + '</div>']
        ];
        cols = ['Date', 'Daily Sales', 'Android Installs', 'iOS Installs'];
        rowsData = fMetrics.map(function(m){ return [m.business_date, fmt(m.sales_total), m.android_downloads, m.ios_downloads]; });
        emptyMsg = 'No daily metrics available yet to compute targets or forecast.';
      } else if (isExec || sp.id === 'sales_reports' || sp.id === 'revenue_reports' || sp.id === 'export_center') {
        kpis = [
          ['Paid Revenue', fmt(gross), '<div class="zsd-delta">' + paidList.length + ' settled orders</div>'],
          ['Active Customers', String(custs.length), '<div class="zsd-delta">' + repeatCusts.length + ' repeat</div>'],
          ['App Downloads', String(downloads), '<div class="zsd-delta">Android + iOS</div>'],
          ['AOV', fmt(paidList.length ? gross / paidList.length : 0), '<div class="zsd-delta">Avg paid order</div>']
        ];
        cols = ['Order Ref', 'Date', 'Customer', 'Service / Product', 'Channel', 'Status', 'Amount'];
        rowsData = list.map(function(s){ return [s.transaction_ref || '—', u.safeDay(s.sold_at) || '—', s.person || '—', s.source || '—', s.app_source || '—', s.status || '—', fmt(s.amount)]; });
        emptyMsg = 'No live records available yet. Upload a CSV/JSON dataset or record a transaction to populate ' + sp.label + '.';
      } else {
        kpis = [
          ['Total Orders', String(list.length), '<div class="zsd-delta">Selected period</div>'],
          ['Paid Revenue', fmt(gross), '<div class="zsd-delta">' + paidList.length + ' paid</div>'],
          ['Pending', String(pendingList.length), '<div class="zsd-delta">Awaiting settlement</div>'],
          ['Refunds / Cancellations', String(refundedList.length + cancelledList.length), '<div class="zsd-delta">Live count</div>']
        ];
        cols = sp.cols;
        rowsData = [];
        emptyMsg = 'No records in ' + sp.label + ' yet.';
      }

      var rowsHtml = rowsData.map(function(r){
        return '<tr>' + r.map(function(cell){ return '<td>' + esc(cell) + '</td>'; }).join('') + '</tr>';
      }).join('');

      container.innerHTML = u.renderKpiCards(kpis) +
        '<div class="zsd-card zsd-panel" style="margin-top:12px;">' +
        toolbarHtml(sp) + tableHtml(cols, rowsHtml, emptyMsg) + '</div>';

      wireSearch(container);
      var exp = container.querySelector('.zsd-mod-export');
      if (exp) exp.onclick = function(){ downloadCsv(sp.id + '.csv', cols, rowsData); };
    }

    function renderMetricsBacked(sp, state, container) {
      var metrics = ((state.data && state.data.metrics) || []).filter(function(m){
        return (!state.from || m.business_date >= state.from) && (!state.to || m.business_date <= state.to);
      });
      var android = metrics.reduce(function(a, m){ return a + (Number(m.android_downloads) || 0); }, 0);
      var ios = metrics.reduce(function(a, m){ return a + (Number(m.ios_downloads) || 0); }, 0);
      var total = android + ios;
      var kpis = [
        ['Total App Downloads', String(total), '<div class="zsd-delta">Android + iOS</div>'],
        ['Android Downloads', String(android), '<div class="zsd-delta">' + (total ? ((android/total)*100).toFixed(1) + '%' : '—') + ' share</div>'],
        ['iOS Downloads', String(ios), '<div class="zsd-delta">' + (total ? ((ios/total)*100).toFixed(1) + '%' : '—') + ' share</div>'],
        ['Days Tracked', String(metrics.length), '<div class="zsd-delta">Live daily metrics</div>']
      ];
      var cols = ['Business Date', 'Android Downloads', 'iOS Downloads', 'Total Downloads', 'Sales Total'];
      var rowsData = metrics.map(function(m){
        var t = (Number(m.android_downloads)||0) + (Number(m.ios_downloads)||0);
        return [m.business_date, m.android_downloads, m.ios_downloads, t, fmt(m.sales_total)];
      });
      var rowsHtml = rowsData.map(function(r){ return '<tr>' + r.map(function(v){ return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('');
      container.innerHTML = u.renderKpiCards(kpis) +
        '<div class="zsd-card zsd-panel" style="margin-top:12px;">' +
        toolbarHtml(sp) + tableHtml(cols, rowsHtml, 'No app download metrics recorded yet.') + '</div>';
      wireSearch(container);
      var exp = container.querySelector('.zsd-mod-export');
      if (exp) exp.onclick = function(){ downloadCsv(sp.id + '.csv', cols, rowsData); };
    }

    function renderInventoryBacked(sp, state, container) {
      container.innerHTML = u.renderKpiCards([
        ['Status', 'Loading…', '<div class="zsd-delta">Fetching /api/v1/inventory</div>'],
        ['SKUs', '—', '<div class="zsd-delta">Live inventory</div>']
      ]) + '<div class="zsd-card zsd-panel" style="margin-top:12px;">' + toolbarHtml(sp) + '<div class="zsd-msg">Loading inventory…</div></div>';
      fetch('/api/v1/inventory')
        .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function(d){
          var items = (d && d.items) || [];
          var low = items.filter(function(it){ return it.quantity <= it.reorder_level; }).length;
          var val = items.reduce(function(a, it){ return a + (Number(it.quantity)||0) * (Number(it.unit_price)||0); }, 0);
          var cols = ['SKU', 'Name', 'Category', 'Quantity', 'Reorder Level', 'Unit Price', 'Value'];
          var rowsData = items.map(function(it){ return [it.sku, it.name, it.category, it.quantity, it.reorder_level, fmt(it.unit_price), fmt((Number(it.quantity)||0)*(Number(it.unit_price)||0))]; });
          var rowsHtml = rowsData.map(function(r){ return '<tr>' + r.map(function(v){ return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('');
          container.innerHTML = u.renderKpiCards([
            ['Total SKUs', String(items.length), '<div class="zsd-delta">From /api/v1/inventory</div>'],
            ['Low Stock SKUs', String(low), '<div class="zsd-delta">At or below reorder level</div>'],
            ['Inventory Value', fmt(val), '<div class="zsd-delta">Quantity × unit price</div>'],
            ['Mode', esc((d && d.mode) || 'live'), '<div class="zsd-delta">Real API response</div>']
          ]) + '<div class="zsd-card zsd-panel" style="margin-top:12px;">' + toolbarHtml(sp) + tableHtml(cols, rowsHtml, 'No inventory items stored yet. Add items via the Inventory panel or /api/v1/inventory/save.') + '</div>';
          wireSearch(container);
          var exp = container.querySelector('.zsd-mod-export');
          if (exp) exp.onclick = function(){ downloadCsv(sp.id + '.csv', cols, rowsData); };
        })
        .catch(function(err){
          container.innerHTML = u.renderKpiCards([['Status', 'Error', '<div class="zsd-delta">' + esc(err.message) + '</div>']]) +
            '<div class="zsd-card zsd-panel" style="margin-top:12px;">' + toolbarHtml(sp) + '<div class="zsd-msg">Could not load inventory: ' + esc(err.message) + '</div></div>';
        });
    }

    function renderAiBacked(sp, state, container) {
      var boxId = 'zsd-ai-out-' + sp.id;
      var btnId = 'zsd-ai-run-' + sp.id;
      container.innerHTML =
        u.renderKpiCards([
          ['Engine', 'Live API', '<div class="zsd-delta">POST /api/v1/ai/brief</div>'],
          ['Module', esc(sp.label), '<div class="zsd-delta">' + esc(sp.group) + '</div>'],
          ['Sales Records Used', String((state.data.sales || []).length), '<div class="zsd-delta">Current database count</div>'],
          ['Data Mode', 'Live', '<div class="zsd-delta">Zero synthetic output</div>']
        ]) +
        '<div class="zsd-card zsd-panel" style="margin-top:12px;">' +
        toolbarHtml(sp, '<button type="button" class="zsd-btn primary" id="' + btnId + '">↻ Regenerate Brief</button>') +
        '<div id="' + boxId + '" style="background:rgba(0,113,227,0.06);border:1px solid rgba(0,113,227,0.2);padding:16px;border-radius:8px;line-height:1.6;font-size:13px;white-space:pre-wrap;">Generating live intelligence brief…</div>' +
        '</div>';

      function runBrief() {
        var el = document.getElementById(boxId);
        if (el) el.textContent = 'Generating live intelligence brief…';
        fetch('/api/v1/ai/brief', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: { start: state.from, end: state.to, focus: sp.label } })
        })
          .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(function(d){
            var out = document.getElementById(boxId);
            if (out) out.textContent = d.text || 'No brief returned.';
          })
          .catch(function(err){
            var out = document.getElementById(boxId);
            if (out) out.textContent = 'Could not load AI brief: ' + err.message;
          });
      }
      var btn = document.getElementById(btnId);
      if (btn) btn.onclick = runBrief;
      var exp = container.querySelector('.zsd-mod-export');
      if (exp) exp.onclick = function(){
        var txt = (document.getElementById(boxId) || {}).textContent || '';
        downloadCsv(sp.id + '.csv', ['Module', 'Generated Brief'], [[sp.label, txt]]);
      };
      runBrief();
    }

    function renderHealthBacked(sp, state, container) {
      var t0 = performance.now();
      var endpoints = [
        ['/api/v1/data', 'Dashboard & Sales API'],
        ['/api/v1/inventory', 'Inventory API'],
        ['/api/v1/pipeline/template', 'Pipeline Template Endpoint']
      ];
      container.innerHTML = '<div class="zsd-card zsd-panel">' + toolbarHtml(sp) + '<div class="zsd-msg">Probing live backend endpoints…</div></div>';
      Promise.all(endpoints.map(function(ep){
        var s = performance.now();
        return fetch(ep[0]).then(function(r){
          return [ep[1], ep[0], r.ok ? 'Online' : ('HTTP ' + r.status), Math.round(performance.now() - s) + ' ms', new Date().toISOString().slice(11, 19), r.ok ? 'Healthy' : 'Error'];
        }).catch(function(err){
          return [ep[1], ep[0], 'Unreachable', Math.round(performance.now() - s) + ' ms', new Date().toISOString().slice(11, 19), err.message];
        });
      })).then(function(rowsData){
        var online = rowsData.filter(function(r){ return r[2] === 'Online'; }).length;
        var rowsHtml = rowsData.map(function(r){
          var color = r[2] === 'Online' ? 'var(--success,#10b981)' : 'var(--destructive,#ef4444)';
          return '<tr><td><b>' + esc(r[0]) + '</b></td><td><code>' + esc(r[1]) + '</code></td><td style="color:' + color + ';font-weight:600;">● ' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td><td>' + esc(r[4]) + '</td><td>' + esc(r[5]) + '</td></tr>';
        }).join('');
        container.innerHTML = u.renderKpiCards([
          ['Endpoints Online', online + ' / ' + rowsData.length, '<div class="zsd-delta">Live HTTP probe</div>'],
          ['Probe Total Time', Math.round(performance.now() - t0) + ' ms', '<div class="zsd-delta">Browser → Backend</div>'],
          ['Sales Records', String((state.data.sales || []).length), '<div class="zsd-delta">Database count</div>'],
          ['Daily Metric Rows', String((state.data.metrics || []).length), '<div class="zsd-delta">Database count</div>']
        ]) + '<div class="zsd-card zsd-panel" style="margin-top:12px;">' + toolbarHtml(sp, '<button type="button" class="zsd-btn primary" id="zsd-reprobe">↻ Re-check</button>') + tableHtml(sp.cols, rowsHtml, 'No endpoints configured.') + '</div>';
        wireSearch(container);
        var rp = document.getElementById('zsd-reprobe');
        if (rp) rp.onclick = function(){ renderHealthBacked(sp, state, container); };
        var exp = container.querySelector('.zsd-mod-export');
        if (exp) exp.onclick = function(){ downloadCsv(sp.id + '.csv', sp.cols, rowsData); };
      });
    }

    function renderSettingsOrSchema(sp, state, container) {
      var isSettings = sp.mode === 'settings';
      var isReport = sp.mode === 'report';
      var kpis = [
        ['Module Status', isSettings ? 'Config Ready' : 'Not Connected', '<div class="zsd-delta">Zero mock data</div>'],
        ['Active Records', '0', '<div class="zsd-delta">Awaiting live source</div>'],
        ['Data Source', esc(sp.group), '<div class="zsd-delta">' + esc(sp.source) + '</div>'],
        ['Export Schema', sp.cols.length + ' columns', '<div class="zsd-delta">CSV header ready</div>']
      ];
      var emptyMsg = isSettings
        ? 'No persisted settings loaded for ' + sp.label + '. Connect backend configuration storage to edit values.'
        : (isReport
            ? 'No live dataset connected for ' + sp.label + ' yet. Export CSV to download the report column schema.'
            : 'No live data connected for ' + sp.label + '. Connect ' + sp.source + ' to populate this dashboard.');
      container.innerHTML = u.renderKpiCards(kpis) +
        '<div class="zsd-card zsd-panel" style="margin-top:12px;">' +
        toolbarHtml(sp) + tableHtml(sp.cols, '', emptyMsg) + '</div>';
      wireSearch(container);
      var exp = container.querySelector('.zsd-mod-export');
      if (exp) exp.onclick = function(){ downloadCsv(sp.id + '_template.csv', sp.cols, []); };
    }

    SUBTOPIC_SPECS.forEach(function(sp) {
      ZD.registerTab({
        id: sp.id,
        group: sp.group,
        label: sp.label,
        title: sp.label,
        sub: sp.group + ' · ' + sp.source,
        bc: sp.label,
        icon: sp.icon,
        render: function(state, container) {
          if (sp.mode === 'fashion' && window.ZenveFashion) window.ZenveFashion.render(sp, state, container);
          else if (sp.mode === 'sales') renderSalesBacked(sp, state, container);
          else if (sp.mode === 'metrics') renderMetricsBacked(sp, state, container);
          else if (sp.mode === 'inventory') renderInventoryBacked(sp, state, container);
          else if (sp.mode === 'ai') renderAiBacked(sp, state, container);
          else if (sp.mode === 'health') renderHealthBacked(sp, state, container);
          else renderSettingsOrSchema(sp, state, container);
        }
      });
    });

    function cleanupRadixDialogs() {
      try {
        document.querySelectorAll('[role="dialog"]').forEach(function (d) {
          if (d.closest('#zsd-root')) return;
          try { d.remove(); } catch (err) {}
        });
        document.querySelectorAll('[data-radix-focus-guard], [data-radix-popper-content-wrapper], .radix-overlay').forEach(function (g) {
          try { g.remove(); } catch (err) {}
        });
        document.body.style.pointerEvents = '';
        document.body.style.overflow = '';
        document.body.removeAttribute('data-scroll-locked');
      } catch (e) {}
    }

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var b = t.closest('.sidebar-scope button, .sidebar-scope a, nav button, nav a');
      if (!b) return;
      if (b.closest('#zsd-root')) return;

      if (b.getAttribute('aria-label') === 'Search menu') return;
      if (b.getAttribute('aria-expanded') !== null) return;

      var label = b.textContent ? b.textContent.trim() : '';
      if (!label) return;
      var cleanLabel = label.replace(/\d+$/, '').trim();

      var targetTab = b.getAttribute('data-tab') || EXACT_SIDEBAR_MAP[cleanLabel] || EXACT_SIDEBAR_MAP[label];
      if (!targetTab) return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      cleanupRadixDialogs();
      ZD.open(targetTab);
      setTimeout(cleanupRadixDialogs, 50);
      setTimeout(cleanupRadixDialogs, 200);
    }, true);
  }

  if (document.readyState === 'complete') initSidebarModules();
  else window.addEventListener('load', initSidebarModules);
})();
