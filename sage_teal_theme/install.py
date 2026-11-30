import frappe
from frappe.custom.doctype.property_setter.property_setter import make_property_setter


def setup_sage_teal_theme():
    """Ensure 'Sage Teal' is registered in User.desk_theme options on every install/migrate."""
    make_property_setter(
        "User",
        "desk_theme",
        "options",
        "Light\nDark\nAutomatic\nSage Teal",
        "Text",
        validate_fields_for_doctype=False,
    )
    frappe.db.commit()


def after_install():
    setup_sage_teal_theme()


def after_migrate():
    setup_sage_teal_theme()
