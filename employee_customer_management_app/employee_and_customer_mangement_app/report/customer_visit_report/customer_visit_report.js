frappe.query_reports["Customer Visit Report"] = {
    filters: [

        {
            fieldname: "visit_id",
            label: "Visit ID",
            fieldtype: "Link",
            options: "Customer Visit"
        },

        {
            fieldname: "from_date",
            label: "From Date",
            fieldtype: "Date"
        },
        {
            fieldname: "to_date",
            label: "To Date",
            fieldtype: "Date"
        },
        {
            fieldname: "sales_person",
            label: "Sales Person",
            fieldtype: "Link",
            options: "Sales Person"
        }
    ]
};