import frappe
from frappe import _
import json
from frappe.utils import get_datetime


# =========================================================
# CREATE CUSTOMER
# API:
# POST /api/method/your_app.api.create_customer
# =========================================================

@frappe.whitelist(allow_guest=False)
def create_customer():

    # Allow only POST
    if frappe.request.method != "POST":
        frappe.throw(_("Only POST method allowed"))

    # Get JSON Data
    data = frappe.request.get_json()

    # =====================================================
    # CREATE CUSTOMER
    # =====================================================

    customer = frappe.new_doc("Customer")

    customer.customer_name = data.get("customer_name")
    customer.customer_type = "Company"

    # Optional standard fields
    customer.mobile_no = data.get("mobile_no")
    customer.email_id = data.get("email")
    customer.website = data.get("website")

    # Custom fields
    customer.custom_contact_person = data.get("contact_person")
    customer.custom_customer_employee = data.get("customer_employee")

    customer.custom_latitude = data.get("latitude")
    customer.custom_longitude = data.get("longitude")

    customer.insert(ignore_permissions=True)

    # =====================================================
    # CREATE ADDRESS
    # =====================================================

    address = frappe.new_doc("Address")

    address.address_title = customer.customer_name
    address.address_type = "Billing"

    address.address_line1 = data.get("address")

    address.city = data.get("city")
    address.state = data.get("state")
    address.country = data.get("country")

    # Link Address to Customer
    address.append(
        "links",
        {
            "link_doctype": "Customer",
            "link_name": customer.name
        }
    )

    address.insert(ignore_permissions=True)

    # =====================================================
    # CREATE CONTACT
    # =====================================================

    contact = frappe.new_doc("Contact")

    contact.first_name = data.get("contact_person")

    # Email
    if data.get("email"):
        contact.append(
            "email_ids",
            {
                "email_id": data.get("email"),
                "is_primary": 1
            }
        )

    # Mobile
    if data.get("mobile_no"):
        contact.append(
            "phone_nos",
            {
                "phone": data.get("mobile_no"),
                "is_primary_mobile_no": 1
            }
        )

    # Link Contact to Customer
    contact.append(
        "links",
        {
            "link_doctype": "Customer",
            "link_name": customer.name
        }
    )

    contact.insert(ignore_permissions=True)

    # =====================================================
    # COMMIT
    # =====================================================

    frappe.db.commit()

    return {
        "status": "success",
        "message": "Customer Created Successfully",
        "customer_id": customer.name,
        "address_id": address.name,
        "contact_id": contact.name
    }

# =========================================================
# CREATE LEAD VISIT
# API:
# POST /api/method/your_app.api.create_lead_visit
# =========================================================

@frappe.whitelist(allow_guest=False)
def create_customer_visit():

    if frappe.request.method != "POST":
        frappe.throw(_("Only POST method allowed"))

    data = frappe.form_dict

    visit = frappe.new_doc("Customer Visit")

    visit.naming_series = "DCV.-"

    visit.customer_id = data.get("customer_id")
    visit.customer_name = data.get("customer_name")

    visit.visit_date = data.get("visit_date")

    visit.in_time = data.get("in_time")
    visit.out_time = data.get("out_time")

    # Latitude & Longitude
    visit.latitude = data.get("latitude")
    visit.longitude = data.get("longitude")

    visit.next_followup_date = data.get("next_followup_date")
    visit.next_followup_activity = data.get("next_followup_activity")
    visit.create_followup_todo = data.get("create_followup_todo")
    visit.outcome_of_visit = data.get("outcome_of_visit")

    visit.sales_person = data.get("sales_person")
    visit.sales_person_name = data.get("sales_person_name")

    visit.contacted = data.get("contacted")
    visit.projectsitems = data.get("projectsitems")

    visit.payment_collected = data.get("payment_collected")
    visit.direction = data.get("direction")

    visit.remarks = data.get("remarks")

    visit.insert(ignore_permissions=True)

    # Upload one or more files
    if "file" in frappe.request.files:

        for uploaded_file in frappe.request.files.getlist("file"):

            file_doc = frappe.get_doc({
                "doctype": "File",
                "file_name": uploaded_file.filename,
                "attached_to_doctype": "Customer Visit",
                "attached_to_name": visit.name,
                "content": uploaded_file.stream.read(),
                "is_private": 0
            })

            file_doc.insert(ignore_permissions=True)

    frappe.db.commit()

    return {
        "status": "success",
        "message": "Customer Visit Created Successfully",
        "visit_id": visit.name
    }


@frappe.whitelist(allow_guest=False)
def create_todo():

    if frappe.request.method != "POST":
        frappe.throw(_("Only POST method allowed"))

    data = frappe.request.get_json()

    todo = frappe.new_doc("ToDo")

    todo.description = data.get("description")
    todo.status = data.get("status", "Open")
    todo.priority = data.get("priority", "Medium")
    todo.date = data.get("due_date")

    todo.allocated_to = data.get("allocated_to") or frappe.session.user

    if data.get("reference_type") and data.get("reference_name"):
        todo.reference_type = data.get("reference_type")
        todo.reference_name = data.get("reference_name")

    todo.insert(ignore_permissions=True)

    frappe.db.commit()

    return {
        "status": "success",
        "message": "ToDo Created Successfully",
        "todo_id": todo.name
    }
    
    
# =========================================================
# LOCATION LOG (SINGLE + BULK)
# API:
# POST /api/method/your_app.api.location_log
# =========================================================

@frappe.whitelist(allow_guest=False)
def location_log():

    if frappe.request.method != "POST":
        frappe.throw(_("Only POST method allowed"))

    data = frappe.request.get_json()

    # Convert single object to list
    if isinstance(data, dict):
        data = [data]

    created_records = []

    for row in data:

        log = frappe.new_doc("Employee Location Log")

        log.employee_id = row.get("employee_id")
        log.latitude = row.get("latitude")
        log.longitude = row.get("longitude")
        log.event_time = row.get("event_time")

        log.insert(ignore_permissions=True)

        created_records.append(log.name)

    frappe.db.commit()

    return {
        "status": "success",
        "message": "Location Logs Created Successfully",
        "records": created_records
    }






@frappe.whitelist(allow_guest=True)
def log_employee_tracking():
    import json

    try:
        # Parse request body
        data = frappe.request.data
        if isinstance(data, bytes):
            data = data.decode("utf-8")

        events = json.loads(data)

        if not isinstance(events, list) or len(events) == 0:
            frappe.throw(_("Expected a non-empty list of tracking events."))

        # All events belong to one employee
        employee_id = str(events[0].get("employee_id"))

        # Check if doc already exists for this employee
        existing = frappe.db.exists("Employee Tracking", {"employee_id": employee_id})

        if existing:
            doc = frappe.get_doc("Employee Tracking", existing)
            action = "updated"
        else:
            doc = frappe.new_doc("Employee Tracking")
            doc.employee_id = employee_id
            action = "created"

        # Append each location point into login_details child table
        for event in events:
            doc.append("login_details", {
                "latitude": float(event.get("latitude")),    # Float
                "longitude": float(event.get("longitude")),  # Float
                "event_time": get_datetime(event.get("event_time"))  # Datetime
            })

        if action == "created":
            doc.insert(ignore_permissions=True)
        else:
            doc.save(ignore_permissions=True)

        frappe.db.commit()

        return {
            "status": "success",
            "action": action,
            "employee_id": employee_id,
            "rows_added": len(events),
            "docname": doc.name
        }

    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Employee Tracking API Error")
        return {
            "status": "error",
            "message": str(e)
        }