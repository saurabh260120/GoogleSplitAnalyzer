// Global state
let allExpenses = [];
let filteredExpenses = [];
let allMembers = new Set();
let lastSelectedGroup = localStorage.getItem('lastSelectedGroup') || '';

// Elements
const fileInput = document.getElementById('fileInput');
const fileName = document.getElementById('fileName');
const uploadError = document.getElementById('uploadError');
const filtersSection = document.getElementById('filtersSection');
const resultsSection = document.getElementById('resultsSection');
const groupSelect = document.getElementById('groupSelect');
const startDateInput = document.getElementById('startDate');
const endDateInput = document.getElementById('endDate');
const includeClosedCheckbox = document.getElementById('includeClosed');
const applyFiltersBtn = document.getElementById('applyFilters');
const resetFiltersBtn = document.getElementById('resetFilters');
const tableHeader = document.getElementById('tableHeader');
const tableBody = document.getElementById('tableBody');
const noResults = document.getElementById('noResults');
const resultStats = document.getElementById('resultStats');
const exportPDFBtn = document.getElementById('exportPDF');
const exportCSVBtn = document.getElementById('exportCSV');
const loadingSpinner = document.getElementById('loadingSpinner');
const helpBtn = document.getElementById('helpBtn');
const helpModal = document.getElementById('helpModal');
const closeHelp = document.getElementById('closeHelp');

// Event Listeners
fileInput.addEventListener('change', handleFileUpload);
applyFiltersBtn.addEventListener('click', applyFilters);
resetFiltersBtn.addEventListener('click', resetFilters);
exportPDFBtn.addEventListener('click', exportToPDF);
exportCSVBtn.addEventListener('click', exportToCSV);
helpBtn.addEventListener('click', openHelpModal);
closeHelp.addEventListener('click', closeHelpModal);
window.addEventListener('click', closeModalOnOutsideClick);

// Parse currency string and return number
function parseCurrency(currencyStr) {
    if (typeof currencyStr !== 'string') return 0;
    return parseFloat(currencyStr.replace(/[^0-9.-]/g, '')) || 0;
}

// Format number as currency (without symbol)
function formatCurrency(amount) {
    return parseFloat(amount).toFixed(2);
}

// Format date/time
function formatDateTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString('en-IN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// Handle file upload
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    uploadError.textContent = '';
    fileName.textContent = file.name;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            showLoading(true);
            const data = JSON.parse(e.target.result);

            if (!data.Group_expenses || !Array.isArray(data.Group_expenses)) {
                throw new Error('Invalid file format. Expected Group_expenses array.');
            }

            allExpenses = data.Group_expenses;
            allMembers = new Set();

            // Extract all unique members
            allExpenses.forEach(expense => {
                if (expense.items && Array.isArray(expense.items)) {
                    expense.items.forEach(item => {
                        if (item.payer) {
                            allMembers.add(item.payer);
                        }
                    });
                }
            });

            allMembers = Array.from(allMembers).sort();

            // Populate groups dropdown
            populateGroupsDropdown();

            // Restore last selected group if available
            if (lastSelectedGroup) {
                groupSelect.value = lastSelectedGroup;
            }

            filtersSection.style.display = 'block';
            showLoading(false);
        } catch (error) {
            uploadError.textContent = 'Error: ' + error.message;
            filtersSection.style.display = 'none';
            resultsSection.style.display = 'none';
            showLoading(false);
        }
    };
    reader.readAsText(file);
}

// Populate groups dropdown
function populateGroupsDropdown() {
    const groups = [...new Set(allExpenses.map(e => e.group_name))].sort();
    
    // Clear existing options (keep the placeholder)
    groupSelect.innerHTML = '<option value="">-- Select a Group --</option>';
    
    groups.forEach(group => {
        const option = document.createElement('option');
        option.value = group;
        option.textContent = group;
        groupSelect.appendChild(option);
    });
}

// Apply filters
function applyFilters() {
    const selectedGroup = groupSelect.value;
    const startDate = startDateInput.value;
    const endDate = endDateInput.value;
    const includeClosed = includeClosedCheckbox.checked;

    if (!selectedGroup) {
        uploadError.textContent = 'Please select a group.';
        return;
    }

    uploadError.textContent = '';
    showLoading(true);

    // Save last selected group
    localStorage.setItem('lastSelectedGroup', selectedGroup);
    lastSelectedGroup = selectedGroup;

    // Filter expenses
    filteredExpenses = allExpenses.filter(expense => {
        // Filter by group
        if (expense.group_name !== selectedGroup) return false;

        // Filter by state (CLOSED)
        if (!includeClosed && expense.state === 'CLOSED') return false;

        // Filter by date range
        if (startDate || endDate) {
            const expenseDate = new Date(expense.creation_time);
            if (startDate) {
                const start = new Date(startDate + 'T00:00:00');
                if (expenseDate < start) return false;
            }
            if (endDate) {
                const end = new Date(endDate + 'T23:59:59');
                if (expenseDate > end) return false;
            }
        }

        return true;
    });

    // Sort by creation_time (newest first)
    filteredExpenses.sort((a, b) => new Date(b.creation_time) - new Date(a.creation_time));

    // Extract only members from the selected group's expenses
    const groupMembers = new Set();
    filteredExpenses.forEach(expense => {
        if (expense.items && Array.isArray(expense.items)) {
            expense.items.forEach(item => {
                if (item.payer) {
                    groupMembers.add(item.payer);
                }
            });
        }
    });
    
    // Update allMembers to only include group members
    allMembers = Array.from(groupMembers).sort();

    // Render results
    renderResults();
    showLoading(false);
}

// Render results table
function renderResults() {
    resultsSection.style.display = 'block';

    if (filteredExpenses.length === 0) {
        noResults.style.display = 'block';
        tableHeader.innerHTML = '';
        tableBody.innerHTML = '';
        resultStats.innerHTML = '';
        return;
    }

    noResults.style.display = 'none';

    // Build table header
    const headerRow = document.createElement('tr');
    const headers = ['Creation Date', 'Creator', 'Title', 'Total Amount', ...allMembers];
    
    headers.forEach(header => {
        const th = document.createElement('th');
        th.textContent = header;
        headerRow.appendChild(th);
    });

    tableHeader.innerHTML = '';
    tableHeader.appendChild(headerRow);

    // Build table body
    tableBody.innerHTML = '';
    let totalAmount = 0;

    filteredExpenses.forEach(expense => {
        const row = document.createElement('tr');

        // Basic info
        const dateCell = document.createElement('td');
        dateCell.textContent = formatDateTime(expense.creation_time);
        row.appendChild(dateCell);

        const creatorCell = document.createElement('td');
        creatorCell.textContent = expense.creator || '';
        row.appendChild(creatorCell);

        const titleCell = document.createElement('td');
        titleCell.textContent = expense.title || '';
        row.appendChild(titleCell);

        const totalCell = document.createElement('td');
        const expenseAmount = parseCurrency(expense.total_amount);
        totalCell.textContent = formatCurrency(expenseAmount);
        totalCell.className = 'amount-cell';
        row.appendChild(totalCell);

        totalAmount += expenseAmount;

        // Member amounts
        const memberAmounts = {};
        if (expense.items && Array.isArray(expense.items)) {
            expense.items.forEach(item => {
                memberAmounts[item.payer] = parseCurrency(item.amount);
            });
        }

        allMembers.forEach(member => {
            const memberCell = document.createElement('td');
            const amount = memberAmounts[member];
            memberCell.textContent = amount ? formatCurrency(amount) : '0.00';
            memberCell.className = 'amount-cell';
            row.appendChild(memberCell);
        });

        tableBody.appendChild(row);
    });

    // Add totals row
    const totalsRow = document.createElement('tr');
    totalsRow.className = 'totals-row';
    
    const totalLabelCell = document.createElement('td');
    totalLabelCell.colSpan = 4;
    totalLabelCell.textContent = 'TOTAL';
    totalLabelCell.style.fontWeight = 'bold';
    totalLabelCell.style.textAlign = 'right';
    totalsRow.appendChild(totalLabelCell);
    
    const memberTotals = {};
    allMembers.forEach(member => {
        memberTotals[member] = 0;
    });
    
    filteredExpenses.forEach(expense => {
        const memberAmounts = {};
        if (expense.items && Array.isArray(expense.items)) {
            expense.items.forEach(item => {
                memberAmounts[item.payer] = parseCurrency(item.amount);
            });
        }
        allMembers.forEach(member => {
            if (memberAmounts[member]) {
                memberTotals[member] += memberAmounts[member];
            }
        });
    });
    
    allMembers.forEach(member => {
        const totalCell = document.createElement('td');
        totalCell.textContent = formatCurrency(memberTotals[member]);
        totalCell.className = 'amount-cell';
        totalCell.style.fontWeight = 'bold';
        totalCell.style.backgroundColor = '#e8f4f8';
        totalsRow.appendChild(totalCell);
    });
    
    tableBody.appendChild(totalsRow);

    // Display stats
    resultStats.innerHTML = `
        <div class="stat">
            <strong>Total Expenses:</strong> ${filteredExpenses.length}
        </div>
        <div class="stat">
            <strong>Total Amount:</strong> ${formatCurrency(totalAmount)}
        </div>
    `;
}

// Reset filters
function resetFilters() {
    groupSelect.value = '';
    startDateInput.value = '';
    endDateInput.value = '';
    includeClosedCheckbox.checked = false;
    uploadError.textContent = '';
    resultsSection.style.display = 'none';
    noResults.style.display = 'none';
    localStorage.removeItem('lastSelectedGroup');
    lastSelectedGroup = '';
}

// Export to PDF
function exportToPDF() {
    if (filteredExpenses.length === 0) {
        alert('No data to export.');
        return;
    }

    const groupName = groupSelect.value;
    const includeClosed = includeClosedCheckbox.checked;
    const startDate = startDateInput.value;
    const endDate = endDateInput.value;

    // Create a summary
    let filtersText = `Group: ${groupName}`;
    if (startDate) filtersText += ` | From: ${startDate}`;
    if (endDate) filtersText += ` | To: ${endDate}`;
    if (!includeClosed) filtersText += ` | Excluding Closed Transactions`;

    // Create a dedicated container for PDF content
    const pdfContainer = document.createElement('div');
    pdfContainer.style.cssText = 'padding: 15px; font-family: Arial, sans-serif;';
    
    // Add title
    const title = document.createElement('h1');
    title.textContent = `Group Expense Report: ${groupName}`;
    title.style.cssText = 'margin: 0 0 10px 0; font-size: 18px; color: #667eea;';
    pdfContainer.appendChild(title);
    
    // Add filters info
    const filtersDiv = document.createElement('div');
    filtersDiv.style.cssText = 'margin-bottom: 15px; font-weight: bold; font-size: 11px; padding: 10px; background-color: #f0f0f0; border-left: 4px solid #667eea;';
    filtersDiv.textContent = 'Filters Applied: ' + filtersText;
    pdfContainer.appendChild(filtersDiv);
    
    // Clone the table
    const table = document.getElementById('resultsTable').cloneNode(true);
    table.style.cssText = 'width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10px;';
    
    // Style table headers
    const tableHeaders = table.querySelectorAll('th');
    tableHeaders.forEach(th => {
        th.style.cssText = 'padding: 6px; text-align: left; background-color: #667eea; color: white; border: 1px solid #999; font-weight: bold; font-size: 10px;';
    });
    
    // Style table cells
    const tableCells = table.querySelectorAll('td');
    tableCells.forEach(td => {
        td.style.cssText = 'padding: 5px; border: 1px solid #ddd; font-size: 10px;';
    });
    
    // Highlight totals row
    const totalRows = table.querySelectorAll('.totals-row');
    totalRows.forEach(row => {
        row.style.backgroundColor = '#e8f4f8';
        const cells = row.querySelectorAll('td');
        cells.forEach(cell => {
            cell.style.fontWeight = 'bold';
            cell.style.backgroundColor = '#e8f4f8';
        });
    });
    
    pdfContainer.appendChild(table);
    
    // Add export timestamp
    const timestamp = document.createElement('p');
    timestamp.style.cssText = 'margin: 15px 0 0 0; font-size: 9px; color: #999;';
    timestamp.textContent = `Exported on: ${new Date().toLocaleString('en-IN')}`;
    pdfContainer.appendChild(timestamp);

    // Configure PDF options with landscape
    const opt = {
        margin: 10,
        filename: `expenses_${groupName}_${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, logging: false },
        jsPDF: { orientation: 'landscape', unit: 'mm', format: 'a4' },
        pagebreak: { mode: ['avoid-all'] }
    };

    html2pdf().set(opt).from(pdfContainer).save();
}

// Export to CSV
function exportToCSV() {
    if (filteredExpenses.length === 0) {
        alert('No data to export.');
        return;
    }

    const groupName = groupSelect.value;
    let csv = [];

    // Header
    const headers = ['Creation Date', 'Creator', 'Title', 'Total Amount', ...allMembers];
    csv.push(headers.map(h => `"${h}"`).join(','));

    // Data rows
    filteredExpenses.forEach(expense => {
        const row = [];

        // Basic info
        row.push(`"${formatDateTime(expense.creation_time)}"`);
        row.push(`"${(expense.creator || '').replace(/"/g, '""')}"`);
        row.push(`"${(expense.title || '').replace(/"/g, '""')}"`);
        
        const expenseAmount = parseCurrency(expense.total_amount);
        row.push(`"${formatCurrency(expenseAmount)}"`);

        // Member amounts
        const memberAmounts = {};
        if (expense.items && Array.isArray(expense.items)) {
            expense.items.forEach(item => {
                memberAmounts[item.payer] = parseCurrency(item.amount);
            });
        }

        allMembers.forEach(member => {
            const amount = memberAmounts[member];
            row.push(`"${amount ? formatCurrency(amount) : '0.00'}"`);
        });

        csv.push(row.join(','));
    });

    // Create blob and download
    const csvContent = csv.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `expenses_${groupName}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Show/hide loading spinner
function showLoading(show) {
    loadingSpinner.style.display = show ? 'flex' : 'none';
}

// Help Modal Functions
function openHelpModal() {
    helpModal.style.display = 'flex';
}

function closeHelpModal() {
    helpModal.style.display = 'none';
}

function closeModalOnOutsideClick(event) {
    if (event.target === helpModal) {
        closeHelpModal();
    }
}
