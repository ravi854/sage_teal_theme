frappe.ui.form.on('User', {
  refresh(frm) {
    const df = frm.get_docfield('desk_theme');
    if (!df) return;
    let opts = Array.isArray(df.options)
      ? df.options.slice()
      : String(df.options || 'Light\nDark\nAutomatic')
          .split('\n')
          .map((o) => o.trim())
          .filter(Boolean);

    if (!opts.includes('Sage Teal')) {
      opts.push('Sage Teal');
      frm.set_df_property('desk_theme', 'options', opts);
      frm.refresh_field('desk_theme');
    }
  },
});
