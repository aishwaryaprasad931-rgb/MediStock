
// MediStock - Medicine Inventory Management

const LOW_STOCK_LIMIT = 10;

// Sample medicine data for first-time users
const sampleMedicines = [
    {
        id: 1,
        name: "Paracetamol",
        category: "Tablet",
        quantity: 120,
        price: 2.50,
        expiry: "2027-08-15",
        supplier: "HealthCare Ltd"
    },
    {
        id: 2,
        name: "Amoxicillin",
        category: "Capsule",
        quantity: 8,
        price: 12,
        expiry: "2027-05-20",
        supplier: "MediSupply"
    },
    {
        id: 3,
        name: "Cough Syrup",
        category: "Syrup",
        quantity: 45,
        price: 85,
        expiry: "2027-01-10",
        supplier: "LifeCare"
    },
    {
        id: 4,
        name: "Vitamin C",
        category: "Tablet",
        quantity: 5,
        price: 3,
        expiry: "2026-11-20",
        supplier: "MedPlus"
    },
    {
        id: 5,
        name: "Insulin",
        category: "Injection",
        quantity: 25,
        price: 250,
        expiry: "2027-09-10",
        supplier: "PharmaCare"
    }
];

let medicines = JSON.parse(
    localStorage.getItem("medistock")
) || sampleMedicines;

let nextId = Math.max(0, ...medicines.map(m => m.id)) + 1;

function saveData() {
    localStorage.setItem("medistock", JSON.stringify(medicines));
}

// Escape user-provided text before inserting into HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Determine medicine status
function getStatus(medicine) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiryDate = new Date(medicine.expiry + "T00:00:00");

    if (expiryDate < today) {
        return "Expired";
    }

    if (medicine.quantity <= LOW_STOCK_LIMIT) {
        return "Low Stock";
    }

    return "Available";
}

// Update dashboard statistics
function updateDashboard() {
    document.getElementById("totalMedicines").textContent =
        medicines.length;

    document.getElementById("totalStock").textContent =
        medicines.reduce((sum, m) => sum + m.quantity, 0);

    document.getElementById("lowStock").textContent =
        medicines.filter(m => getStatus(m) === "Low Stock").length;

    document.getElementById("expiredStock").textContent =
        medicines.filter(m => getStatus(m) === "Expired").length;
}

// Display medicine inventory
function displayMedicines() {
    const table = document.getElementById("medicineTable");

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const category = document.getElementById("categoryFilter").value;

    const status = document.getElementById("statusFilter").value;

    const filtered = medicines.filter(m => {
        const matchesSearch =
            m.name.toLowerCase().includes(search) ||
            m.supplier.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || m.category === category;

        const matchesStatus =
            status === "All" || getStatus(m) === status;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    table.innerHTML = filtered.map(m => {
        const currentStatus = getStatus(m);

        const statusClass = {
            "Available": "available",
            "Low Stock": "low",
            "Expired": "expired"
        }[currentStatus];

        return `
            <tr>
                <td>
                    <span class="medicine-name">
                        ${escapeHTML(m.name)}
                    </span>
                </td>

                <td>${escapeHTML(m.category)}</td>

                <td>${m.quantity}</td>

                <td>₹${m.price.toFixed(2)}</td>

                <td>${m.expiry}</td>

                <td>
                    <span class="status ${statusClass}">
                        ${currentStatus}
                    </span>
                </td>

                <td>
                    <button class="action-btn edit"
                        onclick="editMedicine(${m.id})"
                        title="Edit">✎</button>

                    <button class="action-btn delete"
                        onclick="deleteMedicine(${m.id})"
                        title="Delete">🗑</button>
                </td>
            </tr>
        `;
    }).join("");

    document.getElementById("emptyMessage").style.display =
        filtered.length === 0 ? "block" : "none";

    updateDashboard();
    displayAlerts();
}

// Open medicine form
function openForm() {
    document.getElementById("medicineForm").reset();
    document.getElementById("medicineId").value = "";
    document.getElementById("modalTitle").textContent =
        "Add New Medicine";

    document.getElementById("medicineModal").style.display = "flex";
}

// Close medicine form
function closeForm() {
    document.getElementById("medicineModal").style.display = "none";
}

// Add or update medicine
document.getElementById("medicineForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const id = document.getElementById("medicineId").value;

        const medicine = {
            id: id ? Number(id) : nextId++,
            name: document.getElementById("name").value.trim(),
            category: document.getElementById("category").value,
            quantity: Number(document.getElementById("quantity").value),
            price: Number(document.getElementById("price").value),
            expiry: document.getElementById("expiry").value,
            supplier: document.getElementById("supplier").value.trim()
        };

        if (!medicine.name || !medicine.category ||
            !medicine.expiry ||
            medicine.quantity < 0 ||
            medicine.price < 0 ||
            !Number.isFinite(medicine.quantity) ||
            !Number.isFinite(medicine.price)) {
            showToast("Please enter valid medicine details.");
            return;
        }

        if (id) {
            const index = medicines.findIndex(m => m.id === Number(id));

            if (index !== -1) {
                medicines[index] = medicine;
                showToast("Medicine updated successfully!");
            }
        } else {
            medicines.push(medicine);
            showToast("Medicine added successfully!");
        }

        saveData();
        closeForm();
        displayMedicines();
    }
);

// Edit medicine
function editMedicine(id) {
    const medicine = medicines.find(m => m.id === id);

    if (!medicine) return;

    document.getElementById("medicineId").value = medicine.id;
    document.getElementById("name").value = medicine.name;
    document.getElementById("category").value = medicine.category;
    document.getElementById("quantity").value = medicine.quantity;
    document.getElementById("price").value = medicine.price;
    document.getElementById("expiry").value = medicine.expiry;
    document.getElementById("supplier").value = medicine.supplier;

    document.getElementById("modalTitle").textContent =
        "Edit Medicine";

    document.getElementById("medicineModal").style.display = "flex";
}

// Delete medicine
function deleteMedicine(id) {
    const medicine = medicines.find(m => m.id === id);

    if (!medicine) return;

    if (confirm(`Are you sure you want to delete ${medicine.name}?`)) {
        medicines = medicines.filter(m => m.id !== id);

        saveData();
        displayMedicines();

        showToast("Medicine deleted successfully!");
    }
}

// Display stock and expiry alerts
function displayAlerts() {
    const alertList = document.getElementById("alertList");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingDate = new Date(today);
    upcomingDate.setDate(today.getDate() + 30);

    const alerts = [];

    medicines.forEach(m => {
        const expiryDate = new Date(m.expiry + "T00:00:00");

        if (expiryDate < today) {
            alerts.push({
                name: m.name,
                message: "Expired medicine - Remove from usable stock.",
                type: "danger"
            });
        } else if (m.quantity <= LOW_STOCK_LIMIT) {
            alerts.push({
                name: m.name,
                message: `Only ${m.quantity} units left. Restocking required.`,
                type: ""
            });
        }

        if (expiryDate >= today && expiryDate <= upcomingDate) {
            alerts.push({
                name: m.name,
                message: "Expiry approaching within 30 days.",
                type: "danger"
            });
        }
    });

    if (alerts.length === 0) {
        alertList.innerHTML =
            `<p class="no-alert">✓ All inventory checks look good!</p>`;
        return;
    }

    alertList.innerHTML = alerts.map(a => `
        <div class="alert-item ${a.type}">
            <strong>${escapeHTML(a.name)}</strong>
            ${escapeHTML(a.message)}
        </div>
    `).join("");
}

// Search and filters
document.getElementById("searchInput")
    .addEventListener("input", displayMedicines);

document.getElementById("categoryFilter")
    .addEventListener("change", displayMedicines);

document.getElementById("statusFilter")
    .addEventListener("change", displayMedicines);

// Toast notification
function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.style.display = "block";

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 2500);
}

// Close modal when clicking outside
document.getElementById("medicineModal")
    .addEventListener("click", function(event) {
        if (event.target === this) {
            closeForm();
        }
    });

// Initial application load
saveData();
displayMedicines();
