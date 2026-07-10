import frappe


def execute(filters=None):
    columns = get_columns()
    data = get_data(filters)

    return columns, data


def get_columns():
    return [
        
        {
            "label": "Visit ID",
            "fieldname": "name",
            "fieldtype": "Link",
            "options": "Customer Visit",
            "width": 170,
        },

        {
            "label": "Customer Name",
            "fieldname": "customer_name",
            "fieldtype": "Data",
            "width": 220,
        },
        {
            "label": "Visit Date",
            "fieldname": "visit_date",
            "fieldtype": "Date",
            "width": 120,
        },
        {
            "label": "Sales Person",
            "fieldname": "sales_person",
            "fieldtype": "Link",
            "options": "Sales Person",
            "width": 180,
        },
        {
            "label": "In Time",
            "fieldname": "in_time",
            "fieldtype": "Datetime",
            "width": 170,
        },
        {
            "label": "Out Time",
            "fieldname": "out_time",
            "fieldtype": "Datetime",
            "width": 170,
        },
        {
            "label": "Next Follow-up",
            "fieldname": "next_followup_date",
            "fieldtype": "Date",
            "width": 150,
        },
        {
            "label": "Outcome of Visit",
            "fieldname": "outcome_of_visit",
            "fieldtype": "Small Text",
            "width": 300,
        },
    ]


def get_data(filters):
    filters = filters or {}

    conditions = {}

    # Visit ID Filter
    if filters.get("visit_id"):
        conditions["name"] = filters.get("visit_id")

    # Sales Person Filter
    if filters.get("sales_person"):
        conditions["sales_person"] = filters.get("sales_person")

    # Date Filters
    if filters.get("from_date") and filters.get("to_date"):
        conditions["visit_date"] = [
            "between",
            [filters.get("from_date"), filters.get("to_date")]
        ]
    elif filters.get("from_date"):
        conditions["visit_date"] = [
            ">=",
            filters.get("from_date")
        ]
    elif filters.get("to_date"):
        conditions["visit_date"] = [
            "<=",
            filters.get("to_date")
        ]

    return frappe.get_all(
        "Customer Visit",
        filters=conditions,
        fields=[
            "name",
            "customer_name",
            "visit_date",
            "sales_person",
            "in_time",
            "out_time",
            "next_followup_date",
            "outcome_of_visit",
        ],
        order_by="visit_date desc",
    )