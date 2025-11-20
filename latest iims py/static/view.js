document.addEventListener('DOMContentLoaded', () => {
    const editForm = document.getElementById('edit-case-form');
    const formPlaceholder = document.getElementById('form-placeholder');
    const lockIcon = document.getElementById('lock');
    const editInputs = editForm.querySelectorAll('input, select, textarea');

    document.addEventListener('click', function(e) {
        const btn = e.target.closest('button.edit-record-btn');
        if (!btn) return;

        const recordData = {
            crime: btn.dataset.crime || '',
            years: btn.dataset.years || '',
            address: btn.dataset.address || '',
            fine: btn.dataset.fine || '',
            court: btn.dataset.court || '',
            status: btn.dataset.status || '',
            remarks: btn.dataset.remarks || '',
            date: btn.dataset.date || ''
        };

        // Show the form and hide placeholders
        editForm.style.display = 'block';
        formPlaceholder.style.display = 'none';
        lockIcon.style.display = 'none';

        // Populate form
        document.getElementById('edit-crime').value = recordData.crime;
        document.getElementById('edit-years').value = recordData.years;
        document.getElementById('edit-address').value = recordData.address;
        document.getElementById('edit-fine').value = recordData.fine;
        document.getElementById('edit-court').value = recordData.court;
        document.getElementById('edit-status').value = recordData.status;
        document.getElementById('edit-remarks').value = recordData.remarks;
        document.getElementById('edit-date').value = recordData.date;

        // Disable fields if you want read-only
        editInputs.forEach(i => i.disabled = true);
    });
});
