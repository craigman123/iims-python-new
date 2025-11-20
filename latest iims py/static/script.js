// -----------------------------------------------
// INITIAL REFERENCES
// -----------------------------------------------
const saveCaseBtn = document.getElementById('save-case-btn');
const caseListContainer = document.getElementById('case-list-saved');
const addInmateForm = document.getElementById('add-inmate-form');
const editForm = document.getElementById('edit-case-form');
const editInputs = editForm?.querySelectorAll('input, select, textarea') || [];
const formPlaceholder = document.getElementById('form-placeholder');
const unlock = document.getElementById('lock');
const currentCaseDisplay = document.getElementById('case-list-current');
const numberRec = document.getElementById('number-rec');
const currentDateInput = document.getElementById('current-date');
const recordDateInput = document.getElementById('record-date');
const recButton = document.getElementById('rec-button');

let caseRecords = [];
let currentEditIndex = null;
// Array to hold new records temporaril

const editInmateForm = document.getElementById('edit-inmate-form');
let tempCaseRecords = [];
document.getElementById('rec-button').addEventListener('click', () => {
    const caseNumber = document.getElementById('case-number').value.trim();
    const crime = document.getElementById('crime').value.trim();
    const address = document.getElementById('address_committed').value.trim();
    const years = document.getElementById('conviction-year').value.trim();
    const fine = document.getElementById('fine-charge').value.trim();
    const court = document.getElementById('court-branch').value.trim();
    const status = document.getElementById('status').value.trim();
    let date = document.getElementById('record-date').value.trim();
    const remarks = document.getElementById('remarks').value.trim();
    const evidenceFile = document.getElementById('evidence-file').files[0];


    // Required fields check
    if (!caseNumber || !crime || !address || !years || !court || !status) {
        alert("Please fill in all required fields.");
        return;
    }

    // Auto-date if empty
    if (!date) {
        const today = new Date();
        date = today.toISOString().split('T')[0];
    }

    editInmateForm.push({
        case_number: caseNumber,
        crime: crime,
        address_committed: address,
        conviction_years: parseInt(years),
        fine: fine ? parseInt(fine) : 0,
        court_branch: court,
        status: status,
        record_date: date,
        remarks: remarks || "",
        evidence_file: evidenceFile || null
    });

    // Update number-rec
    document.getElementById('number-rec').innerText = `${tempCaseRecords.length} record(s)`;

    // Update preview
    const savedList = document.getElementById('case-list-saved');
    savedList.innerHTML = '';
    tempCaseRecords.forEach(r => {
        savedList.innerHTML += `<div class="saved-record">
            <strong>${r.case_number}</strong> - ${r.crime} (${r.status})
        </div>`;
    });

    // Reset inputs
    document.getElementById('case-number').value = '';
    document.getElementById('crime').value = '';
    document.getElementById('address_committed').value = '';
    document.getElementById('conviction-year').value = '';
    document.getElementById('fine-charge').value = '';
    document.getElementById('court-branch').value = '';
    document.getElementById('status').selectedIndex = 0;
    document.getElementById('remarks').value = '';
    document.getElementById('evidence-file').value = '';
});

// On final form submit, attach the JSON of new records
addInmateForm?.addEventListener('submit', e => {
    if (caseRecords.length > 0) {
        const hidden = document.createElement('input');
        hidden.type = 'hidden';
        hidden.name = 'case_records_json';
        hidden.value = JSON.stringify(caseRecords);
        addInmateForm.appendChild(hidden);
    }
});

// -----------------------------------------------
// CASE COUNTER
// -----------------------------------------------
const caseCountDisplay = document.createElement('p');
caseCountDisplay.id = 'case-count';
caseCountDisplay.style.fontWeight = 'bold';
caseCountDisplay.style.marginTop = '10px';
caseCountDisplay.style.color = 'white';
currentCaseDisplay?.appendChild(caseCountDisplay);

function updateCaseCount() {
    caseCountDisplay.textContent = `Number of Case Records: ${caseRecords.length}`;
}

// -----------------------------------------------
// RENDER SAVED CASE LIST
// -----------------------------------------------
function renderCaseList() {
    caseListContainer.innerHTML = '';

    if (caseRecords.length === 0) {
        caseListContainer.innerHTML = '<p id="number-rec">No records yet.</p>';
        numberRec.style.display = 'block';
        editForm.style.display = 'none';
        unlock.style.display = 'block';
        formPlaceholder.style.display = 'block';
        updateCaseCount();
        return;
    }

    numberRec.style.display = 'none';

    caseRecords.forEach((record, index) => {
        const line = document.createElement('div');
        line.classList.add('case-line');

        line.innerHTML = `
            <span><strong>(${index + 1}) ${record.crime}</strong> - ${record.years} yr(s), Status: ${record.status}</span>
            <span class="edit-btn" style="cursor:pointer;">✏️ Edit</span>
            <span class="delete-btn" style="cursor:pointer; color:red; margin-left:10px;">🗑️ Delete</span>
        `;

        // EDIT BUTTON
        line.querySelector('.edit-btn').addEventListener('click', () => {
            currentEditIndex = index;

            editForm.style.display = 'block';
            unlock.style.display = 'none';
            formPlaceholder.style.display = 'none';

            editInputs.forEach(i => i.disabled = false);

            editForm.querySelector('#edit-crime').value = record.crime;
            editForm.querySelector('#edit-years').value = record.years;
            editForm.querySelector('#edit-dateConvicted').value = record.addressCommitted;
            editForm.querySelector('#edit-fine').value = record.fine;
            editForm.querySelector('#edit-court').value = record.court;
            editForm.querySelector('#edit-status').value = record.status;
            editForm.querySelector('#edit-remarks').value = record.remarks;
            editForm.querySelector('#edit-DateAdded').value = record.currentDate;
        });

        // DELETE BUTTON
        line.querySelector('.delete-btn').addEventListener('click', () => {
            if (confirm(`Delete case: ${record.crime}?`)) {
                caseRecords.splice(index, 1);
                renderCaseList();
            }
        });

        caseListContainer.appendChild(line);
    });

    updateCaseCount();
}

// -----------------------------------------------
// ADD NEW CASE RECORD
// -----------------------------------------------
recButton.addEventListener('click', () => {
    const crime = document.getElementById('crime').value.trim();
    const years = document.getElementById('conviction-year').value.trim();
    const addressCommitted = document.getElementById('address_committed').value.trim();
    const fine = document.getElementById('fine-charge').value.trim() || 0;
    const court = document.getElementById('court-branch').value.trim();
    const status = document.getElementById('status').value.trim();
    const remarks = document.getElementById('remarks').value.trim();
    const recordDateInput = document.getElementById('record-date');
    const currentDate = recordDateInput?.value || new Date().toISOString().split('T')[0];


    if (!crime || !years || !addressCommitted || !court || !status || !currentDate) {
        alert("Fill all required case fields.");
        return;
    }

    caseRecords.push({
        crime,
        years: parseInt(years) || 0,
        addressCommitted,
        fine: parseFloat(fine) || 0,
        court,
        status,
        remarks,
        currentDate
    });

    renderCaseList();
    document.getElementById('inmate-case-form')?.reset();
});


// -----------------------------------------------
// SAVE INMATE RECORD (HIDDEN JSON)
// -----------------------------------------------
addInmateForm?.addEventListener('submit', e => {
    if (caseRecords.length === 0) {
        e.preventDefault();
        alert("Add at least one case record before saving.");
        return;
    }

    const hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = 'case_records_json';
    hidden.value = JSON.stringify(caseRecords);

    addInmateForm.appendChild(hidden);
});


// -----------------------------------------------
// AUTO-DATE
// -----------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];

    const currentDateInput = document.getElementById('current-date');
    if (currentDateInput) currentDateInput.value = today;

    const recordDateInput = document.getElementById('record-date');
    if (recordDateInput) recordDateInput.value = today;
});


// remove record
document.addEventListener('click', e => {
    if (e.target.classList.contains('remove-record-btn')) {
        const recordDiv = e.target.closest('.case-record');
        recordDiv.remove();
    }
});

const saveEditBtn = document.getElementById("save-edit-btn");

saveEditBtn.addEventListener("click", () => {
    if (currentEditIndex === null) {
        alert("No record selected for editing.");
        return;
    }

    // Collect edited values
    const updatedRecord = {
        crime: document.getElementById("edit-crime").value.trim(),
        years: document.getElementById("edit-years").value.trim(),
        addressCommitted: document.getElementById("edit-dateConvicted").value.trim(),
        fine: document.getElementById("edit-fine").value.trim(),
        court: document.getElementById("edit-court").value.trim(),
        status: document.getElementById("edit-status").value.trim(),
        remarks: document.getElementById("edit-remarks").value.trim(),
        currentDate: document.getElementById("edit-DateAdded").value.trim()
    };

    // Update the record in array
    caseRecords[currentEditIndex] = updatedRecord;

    // Re-render list
    renderCaseList();

    // Reset editing window
    editForm.style.display = "none";
    formPlaceholder.style.display = "block";
    unlock.style.display = "block";

    currentEditIndex = null;
});


console.log("JS loaded!");


