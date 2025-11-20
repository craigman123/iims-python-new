const caseListSaved = document.getElementById('case-list-saved'); 
const editCaseFormContainer = document.getElementById('edit-case-form'); 
const placeholder = document.getElementById('form-placeholder');
const lockIcon = document.getElementById('lock');
const today = new Date().toISOString().split('T')[0];

let caseRecords = []; // Only declare once

document.addEventListener('DOMContentLoaded', () => {
    // Load pre-existing records from JSON script
    const jsonElement = document.getElementById('case-data');
    caseRecords = jsonElement ? JSON.parse(jsonElement.textContent) : [];

    renderCaseList();
    setAutoDate();

    // Add Record button
    const addRecordBtn = document.getElementById('add-record-button');
    if (addRecordBtn) {
        addRecordBtn.addEventListener('click', addNewRecord);
    }

    // Event listener for Edit/Delete
    caseListSaved.addEventListener('click', handleRecordClick);
});

function renderCaseList() {
    caseListSaved.innerHTML = '';
    caseRecords.forEach((rec, i) => {
        const div = document.createElement('div');
        div.classList.add('saved-record');
        div.innerHTML = `
            <strong>${rec.case_number || ''}</strong> - ${rec.crime} (${rec.status})
            <div class="record-actions" style="margin-top:5px;">
                <button type="button" class="edit-btn" data-index="${i}">✏️ Edit</button>
                <button type="button" class="delete-btn" data-index="${i}">🗑️ Delete</button>
            </div>
        `;
        caseListSaved.appendChild(div);
    });
}

function setAutoDate() {
    const recordDateInput = document.getElementById('record_date');
    if (recordDateInput && !recordDateInput.value) {
        recordDateInput.value = today;
    }
}

function handleRecordClick(e) {
    const index = e.target.dataset.index;
    if (index === undefined) return;
    const rec = caseRecords[index];

    // EDIT
    if (e.target.classList.contains('edit-btn')) {
        placeholder.style.display = 'none';
        lockIcon.style.display = 'none';
        editCaseFormContainer.style.display = 'block';

        document.getElementById('edit-crime').value = rec.crime;
        document.getElementById('edit-address').value = rec.addressCommitted;
        document.getElementById('edit-years').value = rec.convictionYears;
        document.getElementById('edit-fine').value = rec.fine;
        document.getElementById('edit-court').value = rec.court;
        document.getElementById('edit-status').value = rec.status;
        document.getElementById('edit-date').value = rec.recordDate || today;
        document.getElementById('edit-remarks').value = rec.remarks || "";

        document.getElementById('save-edit-btn').onclick = () => {
            rec.crime = document.getElementById('edit-crime').value.trim();
            rec.addressCommitted = document.getElementById('edit-address').value.trim();
            rec.convictionYears = parseInt(document.getElementById('edit-years').value) || 0;
            rec.fine = parseFloat(document.getElementById('edit-fine').value) || 0;
            rec.court = document.getElementById('edit-court').value.trim();
            rec.status = document.getElementById('edit-status').value;
            rec.recordDate = document.getElementById('edit-date').value || today;
            rec.remarks = document.getElementById('edit-remarks').value.trim();

            renderCaseList();
            alert('Record updated!');

            editCaseFormContainer.style.display = 'none';
            placeholder.style.display = 'block';
            lockIcon.style.display = 'block';
        };
    }

    // DELETE
    if (e.target.classList.contains('delete-btn')) {
        if (confirm('Are you sure you want to delete this record?')) {
            caseRecords.splice(index, 1);
            renderCaseList();
        }
    }
}

function addNewRecord() {
    const form = document.getElementById('edit-case-form');

    const newRecord = {
        case_number: form.querySelector('input[name="case_number[]"]').value.trim(),
        crime: form.querySelector('input[name="crime_description[]"]').value.trim(),
        addressCommitted: form.querySelector('input[name="address_committed[]"]').value.trim(),
        convictionYears: parseInt(form.querySelector('input[name="conviction_years[]"]').value) || 0,
        fine: parseFloat(form.querySelector('input[name="fine[]"]').value) || 0,
        court: form.querySelector('input[name="court_branch[]"]').value.trim(),
        status: form.querySelector('select[name="status[]"]').value,
        recordDate: form.querySelector('input[name="record_date[]"]').value || today,
        remarks: form.querySelector('textarea[name="remarks[]"]').value.trim(),
    };

    if (!newRecord.case_number || !newRecord.crime || !newRecord.addressCommitted || !newRecord.convictionYears || !newRecord.court || !newRecord.status) {
        alert("Please fill all required fields.");
        return;
    }

    caseRecords.push(newRecord);
    renderCaseList();

    form.querySelectorAll('input, textarea').forEach(i => i.value = '');
    form.querySelector('select').selectedIndex = 0;
    setAutoDate();
}

function updateHiddenInputs() {
    const wrapper = document.getElementById('edit-record-form');
    wrapper.innerHTML = '';
    caseRecords.forEach((rec, i) => {
        wrapper.innerHTML += `
            <input type="hidden" name="record_id[]" value="${rec.id || ''}">
            <input type="hidden" name="case_number[]" value="${rec.case_number}">
            <input type="hidden" name="crime_description[]" value="${rec.crime}">
            <input type="hidden" name="address_committed[]" value="${rec.addressCommitted}">
            <input type="hidden" name="conviction_years[]" value="${rec.convictionYears}">
            <input type="hidden" name="fine[]" value="${rec.fine}">
            <input type="hidden" name="court_branch[]" value="${rec.court}">
            <input type="hidden" name="status[]" value="${rec.status}">
            <input type="hidden" name="record_date[]" value="${rec.recordDate}">
            <input type="hidden" name="remarks[]" value="${rec.remarks}">
        `;
    });
}

// Call this before submitting the form
document.getElementById('add-record-button').onsubmit = () => {
    updateHiddenInputs();
};

