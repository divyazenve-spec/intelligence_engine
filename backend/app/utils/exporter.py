"""Exporter utility for converting intelligence metrics to CSV and JSON formats."""
import csv
import json
import io
from typing import List, Dict, Any


def export_records_to_csv(records: List[Dict[str, Any]]) -> str:
    """Exports a list of dictionary records to a CSV formatted string.

    Args:
        records: List of dictionaries representing dataset rows.

    Returns:
        CSV string representation.
    """
    if not records:
        return ""

    fieldnames = list(records[0].keys())
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()
    for row in records:
        writer.writerow(row)

    return output.getvalue()


def export_records_to_json(records: List[Dict[str, Any]], indent: int = 2) -> str:
    """Exports data records to formatted JSON string.

    Args:
        records: List of data dictionaries.
        indent: JSON indentation formatting level.

    Returns:
        JSON string.
    """
    return json.dumps(records, indent=indent, default=str)


def generate_executive_summary_report(metrics_summary: Dict[str, Any]) -> Dict[str, Any]:
    """Generates structured report summary from telemetry data.

    Args:
        metrics_summary: Key business performance metrics.

    Returns:
        Formatted summary report metadata dictionary.
    """
    total_revenue = metrics_summary.get("total_revenue", 0.0)
    total_transactions = metrics_summary.get("total_transactions", 0)
    avg_ticket = (total_revenue / total_transactions) if total_transactions > 0 else 0.0

    return {
        "status": "success",
        "generated_at": metrics_summary.get("timestamp"),
        "key_performance_indicators": {
            "total_revenue": round(total_revenue, 2),
            "total_transactions": total_transactions,
            "average_ticket_size": round(avg_ticket, 2),
            "growth_rate": metrics_summary.get("growth_rate", "N/A"),
        },
        "health_score": metrics_summary.get("health_score", 100),
    }
