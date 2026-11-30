import frappe


@frappe.whitelist()
def switch_theme(theme: str):
    if theme in ["Dark", "Light", "Automatic", "Sage Teal", "Sage-Teal"]:
        val = "Sage Teal" if theme in ("Sage Teal", "Sage-Teal") else theme
        frappe.db.set_value("User", frappe.session.user, "desk_theme", val, update_modified=False)
        frappe.db.commit()


def extend_bootinfo(bootinfo):
    if frappe.session.user and frappe.session.user != "Guest":
        saved = frappe.db.get_value("User", frappe.session.user, "desk_theme") or "Sage Teal"
        if bootinfo.get("user"):
            bootinfo["user"]["desk_theme"] = saved
