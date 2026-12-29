"""Unit tests for exporter utilities."""
from app.utils.exporter import (
    export_records_to_csv,
    export_records_to_json,
    generate_executive_summary_report,
)


def test_export_records_to_csv():
    records = [
        {"id": 1, "product": "Dog Food", "revenue": 150.0},
        {"id": 2, "product": "Cat Toy", "revenue": 45.5},
    ]
    csv_output = export_records_to_csv(records)
    assert "id,product,revenue" in csv_output
    assert "Dog Food" in csv_output
    assert "Cat Toy" in csv_output


def test_export_records_to_json():
    records = [{"region": "North", "sales": 1000}]
    json_output = export_records_to_json(records)
    assert '"region": "North"' in json_output
    assert '"sales": 1000' in json_output


def test_generate_executive_summary_report():
    metrics = {
        "total_revenue": 50000.0,
        "total_transactions": 250,
        "growth_rate": "+12.5%",
        "health_score": 95,
    }
    report = generate_executive_summary_report(metrics)
    assert report["status"] == "success"
    assert report["key_performance_indicators"]["total_revenue"] == 50000.0
    assert report["key_performance_indicators"]["average_ticket_size"] == 200.0
