 // api enspoint
const API = {
    medicines: '/api/medicines',
    sales: '/api/sales'
};
 
let allMedicines = [];
 
function $(selector) {
    return document.querySelector(selector);
}

// Shortcut for document 
function $$(selector) {
    return document.querySelectorAll(selector);
}

// Format  "10/7/2026"
function fmtDate(dateString) {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
}

// Check if a medicine expires within 30 days
function isExpiringSoon(medicine) {
    const today = new Date();
    const expiry = new Date(medicine.expiryDate);
    const diffMs = expiry - today;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    return diffDays < 30;
}

// Make text safe to insert into HTML (prevents broken layout / XSS)
function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text)
        .replace(/&/g, '&amp;')
         .replace(/</g, '&lt;')
         .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
}

 

const tabButtons = $$('.tab');

tabButtons.forEach(function (button) {
    button.addEventListener('click', function () { 
        $$('.tab').forEach(function (b) { b.classList.remove('active'); });
          $$('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
 
          button.classList.add('active');
          const panelId = '#tab-' + button.dataset.tab;
        $(panelId).classList.add('active');
 
          if (button.dataset.tab === 'sales') {
            loadSales();
        }
    });
});

 // loading medicine from server
async function loadMedicines(searchText) { 
    if (searchText === undefined) searchText = '';
 
    let url = API.medicines;
     if (searchText) {
        url = API.medicines + '?search=' + encodeURIComponent(searchText);
      }
 
       const response = await fetch(url);
     allMedicines = await response.json();
 
    renderMedicines(allMedicines);
}

function renderMedicines(list) {
    const tbody = $('#medicinesTable tbody');
    tbody.innerHTML = '';  

    if (list.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="6" style="text-align:center">No medicines found.</td></tr>';
        return;
    }
 
    list.forEach(function (med) {
        const tr = document.createElement('tr');
 
        if (isExpiringSoon(med)) {
            tr.classList.add('expiring');
        } else if (med.quantity < 10) {
            tr.classList.add('low-stock');
        }

        tr.innerHTML =
            '<td>' + escapeHtml(med.fullName) + '</td>' +
            '<td>' + escapeHtml(med.brand) + '</td>' +
            '<td>' + fmtDate(med.expiryDate) + '</td>' +
            '<td>' + med.quantity + '</td>' +
            '<td>' + Number(med.price).toFixed(2) + '</td>' +
            '<td class="actions">' +
                '<button class="sell" data-id="' + med.id + '">Sell</button>' +
                '<button class="edit" data-id="' + med.id + '">Edit</button>' +
                '<button class="delete" data-id="' + med.id + '">Delete</button>' +
            '</td>';

        tbody.appendChild(tr);
    });
 
    tbody.querySelectorAll('.sell').forEach(function (btn) {
        btn.onclick = function () {
            openSellModal(Number(btn.dataset.id));
        };
    });

    tbody.querySelectorAll('.edit').forEach(function (btn) {
        btn.onclick = function () {
            openEditModal(Number(btn.dataset.id));
        };
    });

    tbody.querySelectorAll('.delete').forEach(function (btn) {
        btn.onclick = function () {
            deleteMedicine(Number(btn.dataset.id));
        };
    });
}
 
let searchTimer = null;

$('#searchInput').addEventListener('input', function (event) {
    clearTimeout(searchTimer);
 
    searchTimer = setTimeout(function () {
        loadMedicines(event.target.value.trim());
    }, 250);
});
 
const modal = $('#medicineModal');
const form = $('#medicineForm');
 
$('#addMedicineBtn').onclick = function () {
    form.reset();
    $('#medicineId').value = '';
    $('#modalTitle').textContent = 'Add Medicine';
    modal.classList.remove('hidden');
};
 
$('#cancelBtn').onclick = function () {
    modal.classList.add('hidden');
};
 
function openEditModal(id) {
    const med = allMedicines.find(function (m) { return m.id === id; });
    if (!med) return;

    $('#medicineId').value  = med.id;
    $('#fullName').value        = med.fullName;
    $('#brand').value            = med.brand;
    $('#notes').value              = med.notes || '';
    $('#expiryDate').value     = med.expiryDate.substring(0, 10);
    $('#quantity').value        = med.quantity;
    $('#price').value            = med.price;
    $('#modalTitle').textContent = 'Edit Medicine';
    modal.classList.remove('hidden');
}
 
form.onsubmit = async function (event) {
    event.preventDefault();

    const id = $('#medicineId').value;

    const payload = {
        fullName: $('#fullName').value.trim(),
        brand: $('#brand').value.trim(),
        notes: $('#notes').value.trim(),
        expiryDate: $('#expiryDate').value,
        quantity: parseInt($('#quantity').value, 10),
        price: parseFloat($('#price').value)
    };

    let url = API.medicines;
    let method = 'POST';

    if (id) {
        url = API.medicines + '/' + id;
        method = 'PUT';
    }

    const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        alert('Save failed');
        return;
    }

    modal.classList.add('hidden');
    loadMedicines($('#searchInput').value.trim());
};
 
async function deleteMedicine(id) {
    if (!confirm('Delete this medicine?')) return;

    const response = await fetch(API.medicines + '/' + id, {
        method: 'DELETE'
    });

    if (response.ok) {
        loadMedicines($('#searchInput').value.trim());
    }
}
 
const sellModal = $('#sellModal');
const sellForm = $('#sellForm');

function openSellModal(id) {
    const med = allMedicines.find(function (m) { return m.id === id; });
    if (!med) return;

    $('#sellMedicineId').value = med.id;
    $('#sellMedicineName').textContent =
        med.fullName + ' (In stock: ' + med.quantity + ')';
    $('#sellQuantity').value = 1;
    $('#sellQuantity').max = med.quantity;

    sellModal.classList.remove('hidden');
}

$('#cancelSellBtn').onclick = function () {
    sellModal.classList.add('hidden');
};

sellForm.onsubmit = async function (event) {
    event.preventDefault();

    const payload = {
        medicineId: parseInt($('#sellMedicineId').value, 10),
        quantity: parseInt($('#sellQuantity').value, 10)
    };

    const response = await fetch(API.sales, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const error = await response.json();
        alert(error.message || 'Sale failed');
        return;
    }

    sellModal.classList.add('hidden');
    loadMedicines($('#searchInput').value.trim());
};
   
async function loadSales() {
      const response = await fetch(API.sales);
    const sales = await response.json();
    const tbody = $('#salesTable tbody');
      tbody.innerHTML = '';

    if (sales.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="6" style="text-align:center">No sales yet.</td></tr>';
        return;
    }
 
    const reversedSales = sales.slice().reverse();

    reversedSales.forEach(function (sale) {
        const tr = document.createElement('tr');
        tr.innerHTML =
            '<td>' + sale.id + '</td>' +
            '<td>' + escapeHtml(sale.medicineName) + '</td>' +
            '<td>' + sale.quantitySold + '</td>' +
            '<td>' + Number(sale.unitPrice).toFixed(2) + '</td>' +
            '<td>' + Number(sale.totalAmount).toFixed(2) + '</td>' +
            '<td>' + new Date(sale.soldOn).toLocaleString() + '</td>';
        tbody.appendChild(tr);
    });
}
// load after initiate
loadMedicines();