const caseListSaved = document.getElementById('case-list-saved'); 
const editCaseFormContainer = document.getElementById('edit-case-form'); 
const placeholder = document.getElementById('form-placeholder');
const lockIcon = document.getElementById('lock');
const inmateForm = document.getElementById("edit-inmate-form");
const today = new Date().toISOString().split('T')[0];
const recButton = document.getElementById('add-record-button');
const saveBtn = document.getElementById('save-edit-btn');
const editCaseFormWrapper = document.getElementById('edit-case-form-wrapper');

let caseRecords = []; // Only declare once
let currentEditIndex = null; // Track which record is being edited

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

    if (caseRecords.length === 0) {
        caseListSaved.innerHTML = '<p>No records yet.</p>';
        return;
    }

    caseRecords.forEach((rec, i) => {
        const div = document.createElement('div');
        div.classList.add('saved-record');
        div.style.backgroundColor = '#2b2b2b';
        div.style.padding = '10px';
        div.style.borderRadius = '8px';
        div.style.marginBottom = '10px';

        // Visible record + hidden inputs
        div.innerHTML = `
            <input type="hidden" name="record_id[]" value="${rec.id || ''}">
            <input type="hidden" name="case_number[]" value="${rec.case_number || ''}">
            <input type="hidden" name="crime_description[]" value="${rec.crime || ''}">
            <input type="hidden" name="address_committed[]" value="${rec.addressCommitted || ''}">
            <input type="hidden" name="conviction_years[]" value="${rec.convictionYears || 0}">
            <input type="hidden" name="fine[]" value="${rec.fine || 0}">
            <input type="hidden" name="court_branch[]" value="${rec.court || ''}">
            <input type="hidden" name="status[]" value="${rec.status || ''}">
            <input type="hidden" name="record_date[]" value="${rec.recordDate || today}">
            <input type="hidden" name="remarks[]" value="${rec.remarks || ''}">

            <strong>${rec.case_number || ''}</strong> - ${rec.crime || ''} (${rec.status || ''})
            <div class="record-actions" style="margin-top:5px; display:flex; gap:5px;">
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

document.getElementById('save-case-record-form').addEventListener('submit', (e) => {
    e.preventDefault(); // stop normal form submission

    document.getElementById('edit-record-id').value = rec.id;
    if (!recId) return alert("Record ID missing!");

    const data = {
        crime: document.getElementById('edit-crime').value.trim(),
        address: document.getElementById('edit-address').value.trim(),
        convictionYears: parseInt(document.getElementById('edit-years').value) || 0,
        fine: parseFloat(document.getElementById('edit-fine').value) || 0,
        court: document.getElementById('edit-court').value.trim(),
        status: document.getElementById('edit-status').value,
        recordDate: document.getElementById('edit-date').value || today,
        remarks: document.getElementById('edit-remarks').value.trim()
    };

    fetch(`/inmate/${INMATE_ID}/edit_record/${recId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(resp => {
        if(resp.success) {
            // Update JS array
            const index = caseRecords.findIndex(r => r.id == recId);
            if (index !== -1) Object.assign(caseRecords[index], data);

            renderCaseList(); // re-render UI

            // Hide edit form, show placeholder again
            editCaseFormWrapper.style.display = 'none';
            placeholder.style.display = 'block';
            lockIcon.style.display = 'block';

            alert("✅ Record updated successfully!");
        } else {
            alert("❌ Error: " + resp.error);
        }
    })
    .catch(err => alert("AJAX error: " + err));
});


function handleRecordClick(e) {
    const index = e.target.dataset.index;
    if (index === undefined) return;

    const rec = caseRecords[index];
    const recordId = rec.id; // Use the ID from the JS array

    // EDIT
    if (e.target.classList.contains('edit-btn')) {
        currentEditIndex = index;

        placeholder.style.display = 'none';
        lockIcon.style.display = 'none';
        editCaseFormWrapper.style.display = 'block';
        
        document.getElementById('edit-record-id').value = rec.id;
        document.getElementById('edit-crime').value = rec.crime;
        document.getElementById('edit-address').value = rec.addressCommitted;
        document.getElementById('edit-years').value = rec.convictionYears;
        document.getElementById('edit-fine').value = rec.fine;
        document.getElementById('edit-court').value = rec.court;
        document.getElementById('edit-status').value = rec.status;
        document.getElementById('edit-date').value = rec.recordDate || today;
        document.getElementById('edit-remarks').value = rec.remarks || "";

        document.getElementById('edit-btn').onclick = () => {
            rec.crime = document.getElementById('edit-crime').value.trim();
            rec.addressCommitted = document.getElementById('edit-address').value.trim();
            rec.convictionYears = parseInt(document.getElementById('edit-years').value) || 0;
            rec.fine = parseFloat(document.getElementById('edit-fine').value) || 0;
            rec.court = document.getElementById('edit-court').value.trim();
            rec.status = document.getElementById('edit-status').value;
            rec.recordDate = document.getElementById('edit-date').value || today;
            rec.remarks = document.getElementById('edit-remarks').value.trim();

            renderCaseList();

            // Hide edit form, show placeholder again
            editCaseFormWrapper.style.display = 'none';
            placeholder.style.display = 'block';
            lockIcon.style.display = 'block';
        };
    }

    // DELETE
    if (e.target.classList.contains('delete-btn')) {
        e.stopPropagation(); // Prevent other listeners from firing

        if (!recordId) return;

        if (confirm('Are you sure you want to delete this record?')) {
            fetch(`/inmate/${INMATE_ID}/delete_record/${recordId}`, {
                method: "POST", // backend expects POST
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    // Remove from JS array
                    caseRecords.splice(index, 1);
                    renderCaseList();
                    alert("Record deleted!");
                } else {
                    alert("Failed to delete record: " + data.error);
                }
            })
            .catch(err => alert("AJAX error: " + err));
        }
    }
}

function addNewRecord() {
    const form = document.getElementById('edit-case-form');

    const newRecord = {
        crime: form.querySelector('input[name="crime_description[]"]').value.trim(),
        addressCommitted: form.querySelector('input[name="address_committed[]"]').value.trim(),
        convictionYears: parseInt(form.querySelector('input[name="conviction_years[]"]').value) || 0,
        fine: parseFloat(form.querySelector('input[name="fine[]"]').value) || 0,
        court: form.querySelector('input[name="court_branch[]"]').value.trim(),
        status: form.querySelector('select[name="status[]"]').value,
        recordDate: form.querySelector('input[name="record_date[]"]').value || new Date().toISOString().split('T')[0],
        remarks: form.querySelector('textarea[name="remarks[]"]').value.trim(),
    };

    if (!newRecord.crime || !newRecord.addressCommitted || !newRecord.court || !newRecord.status) {
        alert("Please fill all required fields.");
        return;
    }

    // Save to backend first
    fetch(`/inmate/${INMATE_ID}/add_record`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(newRecord)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            // Add the returned record (with id) to caseRecords
            caseRecords.push(data.record);
            renderCaseList();  // refresh visible list
            updateHiddenInputs();  // sync hidden inputs

            // Clear form
            form.reset();
            form.querySelector('input[name="record_date[]"]').value = new Date().toISOString().split('T')[0];

            alert("✅ Record added and saved to DB!");
        } else {
            alert("❌ Failed to save record: " + data.error);
        }
    })
    .catch(err => alert("❌ AJAX error: " + err));
}



function updateHiddenInputs() {
    const savedRecordsDiv = document.getElementById('case-list-saved');
    if (!savedRecordsDiv) return;

    // Remove only previous hidden inputs inside saved records
    savedRecordsDiv.querySelectorAll('input[type="hidden"]').forEach(input => input.remove());

    // Add hidden inputs for each record
    caseRecords.forEach((rec, index) => {
        const recordDiv = savedRecordsDiv.children[index];

        if (recordDiv) {
            recordDiv.innerHTML = `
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
            ` + recordDiv.innerHTML; // keep the visible content
        }
    });
}


// --- Ensure all records sync before final save ---
document.addEventListener('DOMContentLoaded', () => {
  const inmateForm = document.getElementById('edit-inmate-form');
  if (inmateForm) {
    inmateForm.addEventListener('submit', (e) => {
      // Before sending to server, update hidden record inputs
      updateHiddenInputs();
      console.log("✅ Case records synced before submission:", caseRecords);
    });
  }
});

// -----------------------------------------------
// FINAL SAVE HANDLER — ensure all case records sync
// -----------------------------------------------
document.addEventListener("DOMContentLoaded", () => {

  if (!inmateForm) return;

  inmateForm.addEventListener("submit", (e) => {
    // Safety check
    if (caseRecords.length === 0) {
      e.preventDefault();
      alert("You must have at least one case record before saving.");
      return;
    }

    // Update the hidden record list
    updateHiddenInputs();

    // ALSO include JSON version for backend (optional redundancy)
    let existingHidden = inmateForm.querySelector('input[name="case_records_json"]');
    if (existingHidden) existingHidden.remove();

    const hidden = document.createElement("input");
    hidden.type = "hidden";
    hidden.name = "case_records_json";
    hidden.value = JSON.stringify(caseRecords);

    inmateForm.appendChild(hidden);

    console.log("✅ Injected updated case records before submitting:", caseRecords);
  });
});

function addCaseRecordToForm(record = {}) {
  const container = document.createElement("div");
  container.classList.add("case-record");

  container.innerHTML = `
    <input type="hidden" name="record_id[]" value="${record.id || ''}">
    <input type="text" name="crime_description[]" value="${record.crime || ''}" placeholder="Crime">
    <input type="text" name="address_committed[]" value="${record.addressCommitted || ''}" placeholder="Address Committed">
    <input type="number" name="conviction_years[]" value="${record.years || ''}" placeholder="Years">
    <input type="text" name="fine[]" value="${record.fine || ''}" placeholder="Fine">
    <input type="text" name="court_branch[]" value="${record.court || ''}" placeholder="Court">
    <select name="status[]">
      <option value="Active" ${record.status === "Active" ? "selected" : ""}>Active</option>
      <option value="Closed" ${record.status === "Closed" ? "selected" : ""}>Closed</option>
    </select>
    <input type="date" name="record_date[]" value="${record.currentDate || new Date().toISOString().split('T')[0]}">
    <textarea name="remarks[]">${record.remarks || ''}</textarea>
  `;

  document.getElementById("case-list-saved").appendChild(container);
}

document.addEventListener("DOMContentLoaded", () => {
  const inmateForm = document.getElementById("edit-inmate-form");

  if (!inmateForm) return;

  inmateForm.addEventListener("submit", (e) => {
    updateHiddenInputs(); // ✅ sync records to backend
    console.log("✅ Injected updated case records before submitting:", caseRecords);
  });
});

const caseData = JSON.parse(document.getElementById('case-data').textContent);
const editContainer = document.getElementById('edit-case-container');
const editFormWrapper = document.getElementById('edit-case-form-wrapper');

document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const index = parseInt(e.target.dataset.index);
        const rec = caseData[index];

        // Populate inputs
        document.getElementById('edit-record-id').value = rec.id;
        document.getElementById('edit-crime').value = rec.crime;
        document.getElementById('edit-address').value = rec.addressCommitted;
        document.getElementById('edit-years').value = rec.convictionYears;
        document.getElementById('edit-fine').value = rec.fine;
        document.getElementById('edit-court').value = rec.court;
        document.getElementById('edit-status').value = rec.status;
        document.getElementById('edit-date').value = rec.recordDate;
        document.getElementById('edit-remarks').value = rec.remarks;

        // Show form
        placeholder.style.display = 'none';
        lockIcon.style.display = 'none';
        editFormWrapper.style.display = 'block';
    });
});

saveBtn.addEventListener('click', async (e) => {
    e.preventDefault(); // prevent form submission

    const recordId = document.getElementById('edit-record-id').value;
    if (!recordId) return alert("Record ID missing");

    // Collect data from inputs
    const data = {
        crime: document.getElementById('edit-crime').value.trim(),
        addressCommitted: document.getElementById('edit-address').value.trim(),
        convictionYears: parseInt(document.getElementById('edit-years').value) || 0,
        fine: parseFloat(document.getElementById('edit-fine').value) || 0,
        court: document.getElementById('edit-court').value.trim(),
        status: document.getElementById('edit-status').value,
        recordDate: document.getElementById('edit-date').value,
        remarks: document.getElementById('edit-remarks').value.trim()
    };

    try {
        const res = await fetch(`/inmate/${INMATE_ID}/edit_record/${recordId}`, {
            method: 'PATCH',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const resp = await res.json();

        if (!resp.success) {
            return alert("Error: " + resp.error);
        }

        // Update JS array
        if (currentEditIndex !== null) {
            const rec = caseRecords[currentEditIndex];
            Object.assign(rec, data);
        }

        // Refresh DOM
        renderCaseList();

        // Hide edit form
        editFormWrapper.style.display = 'none';
        placeholder.style.display = 'block';
        lockIcon.style.display = 'block';
        currentEditIndex = null;

        alert("Record updated!");
    } catch (err) {
        alert("AJAX error: " + err);
    }
});





