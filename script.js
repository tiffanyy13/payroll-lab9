//id
const payrollForm = document.getElementById("payrollForm");
const empName = document.getElementById("empName");
const hours = document.getElementById("hours");
const rate = document.getElementById("rate");
const tax = document.getElementById("tax");
const otherDed = document.getElementById("otherDed");
const submitBtn = document.getElementById("submitBtn");
const resetBtn = document.getElementById("resetBtn");  
const msg = document.getElementById("msg");
const payrollTbody = document.getElementById("payrollTbody");
const sumEmployees = document.getElementById("sumEmployees");
const sumGross = document.getElementById("sumGross");
const sumDed = document.getElementById("sumDed");
const sumNet = document.getElementById("sumNet");
const clearAllBtn = document.getElementById("clearAllBtn");

let editingRow = null;

// Add payroll record
payrollForm.addEventListener("submit", function(e) {
  e.preventDefault();
  
  const name = empName.value.trim();
  const hoursWorked = parseFloat(hours.value);
  const hourlyRate = parseFloat(rate.value);
  const taxPercent = parseFloat(tax.value);
  const otherDeductions = parseFloat(otherDed.value);
  
  // Calculate payroll
  const gross = hoursWorked * hourlyRate;
  const taxDeduction = gross * (taxPercent / 100);
  const netPay = gross - taxDeduction - otherDeductions;
  
  if (editingRow) {
    updateRow(editingRow, name, hoursWorked, hourlyRate, taxPercent, otherDeductions, gross, taxDeduction, netPay);
    editingRow = null;
    submitBtn.textContent = "Add Payroll";
    showMessage("Record updated successfully!", "ok");
  } else {
    addRow(name, hoursWorked, hourlyRate, taxPercent, otherDeductions, gross, taxDeduction, netPay);
    showMessage("Record added successfully!", "ok");
  }
  
  payrollForm.reset();
  tax.value = "10";
  otherDed.value = "0";
  updateSummary();
});

// Add row to table
function addRow(name, hoursWorked, hourlyRate, taxPercent, otherDeductions, gross, taxDeduction, netPay) {
  const tr = document.createElement("tr");
  const rowNumber = payrollTbody.children.length + 1;
  
  tr.innerHTML = `
    <td>${rowNumber}</td>
    <td>${name}</td>
    <td>${hoursWorked.toFixed(2)}</td>
    <td>₱${hourlyRate.toFixed(2)}</td>
    <td>₱${gross.toFixed(2)}</td>
    <td>₱${taxDeduction.toFixed(2)}</td>
    <td>₱${otherDeductions.toFixed(2)}</td>
    <td>₱${netPay.toFixed(2)}</td>
    <td>
      <button class="edit-btn" style="margin-right:6px;padding:6px 10px;font-size:.85rem">Edit</button>
      <button class="delete-btn" style="padding:6px 10px;font-size:.85rem;background:rgba(255,107,107,.25)">Delete</button>
    </td>
  `;
  
  // Store data in row for calculations
  tr.dataset.name = name;
  tr.dataset.hours = hoursWorked;
  tr.dataset.rate = hourlyRate;
  tr.dataset.taxPercent = taxPercent;
  tr.dataset.otherDed = otherDeductions;
  tr.dataset.gross = gross;
  tr.dataset.taxDed = taxDeduction;
  tr.dataset.net = netPay;
  
  // Add event listeners
  const editBtn = tr.querySelector(".edit-btn");
  const deleteBtn = tr.querySelector(".delete-btn");
  
  editBtn.addEventListener("click", function() {
    editRow(tr);
  });
  
  deleteBtn.addEventListener("click", function() {
    deleteRow(tr);
  });
  
  payrollTbody.appendChild(tr);
}

// Update existing row
function updateRow(tr, name, hoursWorked, hourlyRate, taxPercent, otherDeductions, gross, taxDeduction, netPay) {
  const cells = tr.children;
  
  cells[1].textContent = name;
  cells[2].textContent = hoursWorked.toFixed(2);
  cells[3].textContent = `₱${hourlyRate.toFixed(2)}`;
  cells[4].textContent = `₱${gross.toFixed(2)}`;
  cells[5].textContent = `₱${taxDeduction.toFixed(2)}`;
  cells[6].textContent = `₱${otherDeductions.toFixed(2)}`;
  cells[7].textContent = `₱${netPay.toFixed(2)}`;
  
  // Update stored data
  tr.dataset.name = name;
  tr.dataset.hours = hoursWorked;
  tr.dataset.rate = hourlyRate;
  tr.dataset.taxPercent = taxPercent;
  tr.dataset.otherDed = otherDeductions;
  tr.dataset.gross = gross;
  tr.dataset.taxDed = taxDeduction;
  tr.dataset.net = netPay;
}

// Edit row (load values back to form)
function editRow(tr) {
  empName.value = tr.dataset.name;
  hours.value = tr.dataset.hours;
  rate.value = tr.dataset.rate;
  tax.value = tr.dataset.taxPercent;
  otherDed.value = tr.dataset.otherDed;
  
  editingRow = tr;
  submitBtn.textContent = "Update Payroll";
  showMessage("Editing record. Click 'Update Payroll' to save changes.", "ok");
  
  // Scroll to form
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Delete row
function deleteRow(tr) {
  if (confirm("Are you sure you want to delete this record?")) {
    tr.remove();
    renumberRows();
    updateSummary();
    showMessage("Record deleted successfully!", "ok");
    
    // Clear editing state if deleted row was being edited
    if (editingRow === tr) {
      editingRow = null;
      submitBtn.textContent = "Add Payroll";
      payrollForm.reset();
      tax.value = "10";
      otherDed.value = "0";
    }
  }
}

// Renumber rows after deletion
function renumberRows() {
  const rows = payrollTbody.children;
  for (let i = 0; i < rows.length; i++) {
    rows[i].children[0].textContent = i + 1;
  }
}

// Update summary totals
function updateSummary() {
  const rows = payrollTbody.children;
  const count = rows.length;
  
  let totalGross = 0;
  let totalDeductions = 0;
  let totalNet = 0;
  
  for (let i = 0; i < count; i++) {
    const row = rows[i];
    totalGross += parseFloat(row.dataset.gross);
    totalDeductions += parseFloat(row.dataset.taxDed) + parseFloat(row.dataset.otherDed);
    totalNet += parseFloat(row.dataset.net);
  }
  
  sumEmployees.textContent = count;
  sumGross.textContent = `₱${totalGross.toFixed(2)}`;
  sumDed.textContent = `₱${totalDeductions.toFixed(2)}`;
  sumNet.textContent = `₱${totalNet.toFixed(2)}`;
}

// Clear all records
clearAllBtn.addEventListener("click", function() {
  if (payrollTbody.children.length === 0) {
    showMessage("No records to clear.", "muted");
    return;
  }
  
  if (confirm("Are you sure you want to clear all payroll records?")) {
    payrollTbody.innerHTML = "";
    updateSummary();
    showMessage("All records cleared!", "ok");
    
    // Reset editing state
    if (editingRow) {
      editingRow = null;
      submitBtn.textContent = "Add Payroll";
      payrollForm.reset();
      tax.value = "10";
      otherDed.value = "0";
    }
  }
});

// Reset form button
resetBtn.addEventListener("click", function() {
  payrollForm.reset();
  tax.value = "10";
  otherDed.value = "0";
  
  if (editingRow) {
    editingRow = null;
    submitBtn.textContent = "Add Payroll";
    showMessage("Form cleared. Ready to add new record.", "ok");
  } else {
    showMessage("Form cleared.", "ok");
  }
});

// Show message
function showMessage(text, type) {
  msg.textContent = text;
  msg.style.color = type === "ok" ? "var(--ok)" : "var(--muted)";
  
  setTimeout(() => {
    msg.textContent = "";
  }, 3000);
}