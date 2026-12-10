document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.delete-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      if (!window.confirm('Delete this record? This action cannot be undone.')) event.preventDefault();
    });
  });
  document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('show');
  });
  window.setTimeout(() => {
    document.querySelectorAll('.auto-dismiss').forEach((alert) => bootstrap.Alert.getOrCreateInstance(alert).close());
  }, 4500);
  document.querySelectorAll('[data-table-search]').forEach((input) => {
    input.addEventListener('input', () => {
      document.querySelectorAll(input.dataset.tableSearch + ' tbody tr').forEach((row) => {
        row.hidden = !row.textContent.toLowerCase().includes(input.value.toLowerCase());
      });
    });
  });
});
