import frappe
from frappe.custom.doctype.property_setter.property_setter import make_property_setter


def setup_sage_teal_theme():
    """Append 'Sage Teal' to existing User.desk_theme options without removing other custom themes."""
    meta = frappe.get_meta("User")
    field = meta.get_field("desk_theme")
    existing_raw = (field.options if field and field.options else "Light\nDark\nAutomatic")
    options = [opt.strip() for opt in existing_raw.split("\n") if opt.strip()]

    if "Sage Teal" not in options:
        options.append("Sage Teal")
        make_property_setter(
            "User",
            "desk_theme",
            "options",
            "\n".join(options),
            "Text",
            validate_fields_for_doctype=False,
        )
        frappe.db.commit()


def after_install():
    setup_sage_teal_theme()


def after_migrate():
    setup_sage_teal_theme()
