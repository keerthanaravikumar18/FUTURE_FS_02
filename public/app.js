
const API_URL = "/api";
const app = document.getElementById("app");

let allLeads = [];

// LOGIN PAGE
function showLogin() {
    app.innerHTML = `
        <div class="login-page">
            <div class="login-card">
                <h1>ClientFlow</h1>
                <p class="login-subtitle">Client Lead Management System</p>
                <h2>Welcome Back</h2>
                <p class="login-description">Sign in to manage your leads.</p>

                <form id="loginForm">
                    <label>Email Address</label>
                    <input type="email" id="email" placeholder="Enter your email" required>

                    <label>Password</label>
                    <input type="password" id="password" placeholder="Enter your password" required>

                    <button type="submit" id="loginButton">Sign In</button>
                    <p id="loginMessage"></p>
                </form>

                <p class="login-footer">Secure Admin Access</p>
            </div>
        </div>
    `;

    document.getElementById("loginForm").addEventListener("submit", login);
}

// ADMIN LOGIN
async function login(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");
    const button = document.getElementById("loginButton");

    button.disabled = true;
    button.textContent = "Signing in...";

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed.");
        }

        localStorage.setItem("clientflowToken", data.token);
        localStorage.setItem("clientflowUser", JSON.stringify(data.user));

        showDashboard();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "#dc2626";
    } finally {
        button.disabled = false;
        button.textContent = "Sign In";
    }
}

// DASHBOARD
async function showDashboard() {
    const user = JSON.parse(localStorage.getItem("clientflowUser") || "{}");

    app.innerHTML = `
        <div class="dashboard-layout">
            <aside class="sidebar">
                <h2>ClientFlow</h2>
                <p class="sidebar-label">WORKSPACE</p>
                <div class="sidebar-link active">▦ &nbsp; Dashboard</div>
                <div class="sidebar-link">♙ &nbsp; Leads</div>

                <div class="sidebar-bottom">
                    <p>Signed in as</p>
                    <strong>${escapeHTML(user.name || "Admin")}</strong>
                    <button id="logoutButton">Logout</button>
                </div>
            </aside>

            <main class="main-content">
                <header class="topbar">
                    <div>
                        <h1>Dashboard</h1>
                        <p>Welcome back! Here's your business overview.</p>
                    </div>
                    <span class="admin-label">Admin Workspace</span>
                </header>

                <section class="stats-grid">
                    <div class="stat-card">
                        <p>Total Leads</p>
                        <h2 id="totalLeads">0</h2>
                        <span>All enquiries</span>
                    </div>

                    <div class="stat-card">
                        <p>New Leads</p>
                        <h2 id="newLeads">0</h2>
                        <span>Awaiting contact</span>
                    </div>

                    <div class="stat-card">
                        <p>Contacted</p>
                        <h2 id="contactedLeads">0</h2>
                        <span>In progress</span>
                    </div>

                    <div class="stat-card">
                        <p>Converted</p>
                        <h2 id="convertedLeads">0</h2>
                        <span>Successful leads</span>
                    </div>
                </section>

                <section class="leads-section">
                    <div class="section-heading">
                        <div>
                            <h2>Recent Leads</h2>
                            <p>Manage and track your client enquiries.</p>
                        </div>
                        <button id="addLeadButton">+ Add New Lead</button>
                    </div>

                    <div class="table-controls">
                        <input id="searchLeads" type="search" placeholder="Search leads...">

                        <select id="filterStatus">
                            <option value="All">All Statuses</option>
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Converted">Converted</option>
                        </select>
                    </div>

                    <div class="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Source</th>
                                    <th>Status</th>
                                    <th>Follow-up</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="leadsTableBody">
                                <tr><td colspan="6">Loading leads...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    `;

    document.getElementById("logoutButton").addEventListener("click", logout);
    document.getElementById("addLeadButton").addEventListener("click", () => showLeadForm());
    document.getElementById("searchLeads").addEventListener("input", renderLeads);
    document.getElementById("filterStatus").addEventListener("change", renderLeads);

    await loadLeads();
}

// ADD / EDIT LEAD FORM
function showLeadForm(lead = null) {
    const isEditing = Boolean(lead);

    app.innerHTML = `
        <div class="login-page">
            <div class="login-card">
                <h1>ClientFlow</h1>
                <h2>${isEditing ? "Edit Lead" : "Add New Lead"}</h2>
                <p class="login-description">
                    ${isEditing ? "Update client information." : "Enter your client details below."}
                </p>

                <form id="leadForm">
                    <label>Full Name</label>
                    <input type="text" id="leadName"
                        value="${escapeHTML(lead?.name || "")}" required>

                    <label>Email Address</label>
                    <input type="email" id="leadEmail"
                        value="${escapeHTML(lead?.email || "")}" required>

                    <label>Phone Number</label>
                    <input type="text" id="leadPhone"
                        value="${escapeHTML(lead?.phone || "")}">

                    <label>Source</label>
                    <input type="text" id="leadSource"
                        placeholder="Website, Referral, Social Media..."
                        value="${escapeHTML(lead?.source || "")}" required>

                    <label>Status</label>
                    <select id="leadStatus">
                        <option value="New" ${lead?.status === "New" ? "selected" : ""}>New</option>
                        <option value="Contacted" ${lead?.status === "Contacted" ? "selected" : ""}>Contacted</option>
                        <option value="Converted" ${lead?.status === "Converted" ? "selected" : ""}>Converted</option>
                    </select>

                    ${!isEditing ? `
                        <label>Notes</label>
                        <textarea id="leadNotes" placeholder="Enter notes"></textarea>

                        <label>Follow-up Date</label>
                        <input type="date" id="leadFollowUp">
                    ` : ""}

                    <button type="submit">${isEditing ? "Update Lead" : "Save Lead"}</button>
                    <button type="button" id="cancelLeadButton">Cancel</button>
                    <p id="leadMessage"></p>
                </form>
            </div>
        </div>
    `;

    document.getElementById("cancelLeadButton").addEventListener("click", showDashboard);

    document.getElementById("leadForm").addEventListener("submit", event => {
        if (isEditing) {
            updateLead(event, lead._id);
        } else {
            saveLead(event);
        }
    });
}

// LOAD LEADS FROM DATABASE
async function loadLeads() {
    const token = localStorage.getItem("clientflowToken");

    try {
        const response = await fetch(`${API_URL}/leads`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load leads.");
        }

        allLeads = Array.isArray(data.leads) ? data.leads : [];

        updateStatistics();
        renderLeads();

    } catch (error) {
        const tableBody = document.getElementById("leadsTableBody");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr><td colspan="6">${escapeHTML(error.message)}</td></tr>
            `;
        }
    }
}

// UPDATE DASHBOARD COUNTS
function updateStatistics() {
    document.getElementById("totalLeads").textContent = allLeads.length;

    document.getElementById("newLeads").textContent =
        allLeads.filter(lead => lead.status === "New").length;

    document.getElementById("contactedLeads").textContent =
        allLeads.filter(lead => lead.status === "Contacted").length;

    document.getElementById("convertedLeads").textContent =
        allLeads.filter(lead => lead.status === "Converted").length;
}

// DISPLAY AND FILTER LEADS
function renderLeads() {
    const tableBody = document.getElementById("leadsTableBody");

    if (!tableBody) return;

    const search = document.getElementById("searchLeads").value.toLowerCase();
    const status = document.getElementById("filterStatus").value;

    const filteredLeads = allLeads.filter(lead => {
        const matchesSearch =
            (lead.name || "").toLowerCase().includes(search) ||
            (lead.email || "").toLowerCase().includes(search);

        const matchesStatus = status === "All" || lead.status === status;

        return matchesSearch && matchesStatus;
    });

    if (filteredLeads.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6">No leads found.</td></tr>`;
        return;
    }

    tableBody.innerHTML = filteredLeads.map(lead => `
        <tr>
            <td>${escapeHTML(lead.name || "")}</td>
            <td>${escapeHTML(lead.email || "")}</td>
            <td>${escapeHTML(lead.source || "")}</td>

            <td>
                <select onchange="updateLeadStatus('${lead._id}', this.value)">
                    <option value="New" ${lead.status === "New" ? "selected" : ""}>New</option>
                    <option value="Contacted" ${lead.status === "Contacted" ? "selected" : ""}>Contacted</option>
                    <option value="Converted" ${lead.status === "Converted" ? "selected" : ""}>Converted</option>
                </select>
            </td>

            <td>${lead.followUpDate ? escapeHTML(formatDate(lead.followUpDate)) : "Not scheduled"}</td>

            <td>
                <button onclick="editLead('${lead._id}')">Edit</button>
                <button onclick="manageNotes('${lead._id}')">Notes</button>
                <button onclick="manageFollowUp('${lead._id}')">Follow-up</button>
                <button onclick="deleteLead('${lead._id}')">Delete</button>
            </td>
        </tr>
    `).join("");
}

// UPDATE LEAD STATUS
async function updateLeadStatus(id, newStatus) {
    const token = localStorage.getItem("clientflowToken");

    try {
        const response = await fetch(`${API_URL}/leads/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ status: newStatus })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update status.");
        }

        await loadLeads();
        alert("Lead status updated successfully!");

    } catch (error) {
        alert(error.message);
    }
}

// EDIT LEAD
function editLead(id) {
    const lead = allLeads.find(item => item._id === id);

    if (!lead) {
        alert("Lead not found.");
        return;
    }

    showLeadForm(lead);
}

// UPDATE LEAD DETAILS
async function updateLead(event, id) {
    event.preventDefault();

    const token = localStorage.getItem("clientflowToken");
    const message = document.getElementById("leadMessage");

    const leadData = {
        name: document.getElementById("leadName").value.trim(),
        email: document.getElementById("leadEmail").value.trim(),
        phone: document.getElementById("leadPhone").value.trim(),
        source: document.getElementById("leadSource").value.trim(),
        status: document.getElementById("leadStatus").value
    };

    try {
        const response = await fetch(`${API_URL}/leads/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(leadData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update lead.");
        }

        alert("Lead updated successfully!");
        showDashboard();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "#dc2626";
    }
}

// DELETE LEAD
async function deleteLead(id) {
    if (!confirm("Are you sure you want to delete this lead?")) {
        return;
    }

    const token = localStorage.getItem("clientflowToken");

    try {
        const response = await fetch(`${API_URL}/leads/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete lead.");
        }

        alert("Lead deleted successfully!");
        await loadLeads();

    } catch (error) {
        alert(error.message);
    }
}

// VIEW AND ADD NOTES - PROFESSIONAL MODAL
async function manageNotes(id) {
    const lead = allLeads.find(item => item._id === id);

    if (!lead) {
        alert("Lead not found.");
        return;
    }

    const existingNotes = (lead.notes || []).map(note => {
        const date = note.createdAt ? formatDate(note.createdAt) : "";

        return `
            <div class="note-item">
                <p>${escapeHTML(note.content)}</p>
                <small>${escapeHTML(date)}</small>
            </div>
        `;
    }).join("");

    const modal = document.createElement("div");
    modal.className = "crm-modal-overlay";

    modal.innerHTML = `
        <div class="crm-modal">
            <div class="crm-modal-header">
                <div>
                    <h2>Lead Notes</h2>
                    <p>${escapeHTML(lead.name)}</p>
                </div>
                <button type="button" class="modal-close">&times;</button>
            </div>

            <div class="notes-list">
                ${existingNotes || '<p class="empty-notes">No notes available yet.</p>'}
            </div>

            <form class="notes-form">
                <label for="newNote">Add a new note</label>
                <textarea id="newNote" placeholder="Write your note here..." required></textarea>

                <div class="modal-actions">
                    <button type="button" class="modal-cancel">Cancel</button>
                    <button type="submit" class="modal-save">Save Note</button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => modal.remove();

    modal.querySelector(".modal-close").addEventListener("click", closeModal);
    modal.querySelector(".modal-cancel").addEventListener("click", closeModal);

    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });

    modal.querySelector(".notes-form").addEventListener("submit", async event => {
        event.preventDefault();

        const textarea = modal.querySelector("#newNote");
        const noteText = textarea.value.trim();

        if (!noteText) {
            alert("Please enter a note.");
            return;
        }

        const saveButton = modal.querySelector(".modal-save");
        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        const token = localStorage.getItem("clientflowToken");

        try {
            const response = await fetch(`${API_URL}/leads/${id}/notes`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ content: noteText })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to add note.");
            }

            await loadLeads();
            closeModal();
            alert("Note added successfully!");

        } catch (error) {
            alert(error.message);
            saveButton.disabled = false;
            saveButton.textContent = "Save Note";
        }
    });
}

// SET OR UPDATE FOLLOW-UP

async function manageFollowUp(id) {
    const lead = allLeads.find(item => item._id === id);

    if (!lead) {
        alert("Lead not found.");
        return;
    }

    const currentDate = lead.followUpDate
        ? new Date(lead.followUpDate).toISOString().split("T")[0]
        : "";

    const modal = document.createElement("div");
    modal.className = "crm-modal-overlay";

    modal.innerHTML = `
        <div class="crm-modal">
            <div class="crm-modal-header">
                <div>
                    <h2>Manage Follow-up</h2>
                    <p>${escapeHTML(lead.name)}</p>
                </div>
                <button type="button" class="modal-close">&times;</button>
            </div>

            <form class="followup-form">
                <label for="followUpDate">Follow-up Date</label>
                <input
                    type="date"
                    id="followUpDate"
                    value="${currentDate}"
                >

                <p class="followup-help">
                    Choose a date to schedule your next client follow-up.
                </p>

                <div class="modal-actions">
                    <button type="button" class="modal-cancel">Cancel</button>
                    ${currentDate ? `
                        <button type="button" class="modal-clear">Clear Date</button>
                    ` : ""}
                    <button type="submit" class="modal-save">Save Date</button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => modal.remove();

    modal.querySelector(".modal-close").addEventListener("click", closeModal);
    modal.querySelector(".modal-cancel").addEventListener("click", closeModal);

    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });

    async function saveFollowUp(dateValue) {
        const saveButton = modal.querySelector(".modal-save");
        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        const token = localStorage.getItem("clientflowToken");

        try {
            const response = await fetch(`${API_URL}/leads/${id}/follow-up`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    followUpDate: dateValue || null
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update follow-up.");
            }

            closeModal();
            await loadLeads();
            alert("Follow-up updated successfully!");

        } catch (error) {
            alert(error.message);
            saveButton.disabled = false;
            saveButton.textContent = "Save Date";
        }
    }

    modal.querySelector(".followup-form").addEventListener("submit", event => {
        event.preventDefault();

        const dateValue = modal.querySelector("#followUpDate").value;

        if (!dateValue) {
            alert("Please select a follow-up date.");
            return;
        }

        saveFollowUp(dateValue);
    });

    const clearButton = modal.querySelector(".modal-clear");

    if (clearButton) {
        clearButton.addEventListener("click", () => {
            if (confirm("Are you sure you want to clear this follow-up date?")) {
                saveFollowUp(null);
            }
        });
    }
}


// SAVE NEW LEAD
async function saveLead(event) {
    event.preventDefault();

    const token = localStorage.getItem("clientflowToken");
    const message = document.getElementById("leadMessage");

    const leadData = {
        name: document.getElementById("leadName").value.trim(),
        email: document.getElementById("leadEmail").value.trim(),
        phone: document.getElementById("leadPhone").value.trim(),
        source: document.getElementById("leadSource").value.trim(),
        status: document.getElementById("leadStatus").value,
        notes: document.getElementById("leadNotes").value.trim(),
        followUpDate: document.getElementById("leadFollowUp").value || null
    };

    try {
        const response = await fetch(`${API_URL}/leads`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(leadData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to save lead.");
        }

        alert("Lead added successfully!");
        showDashboard();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "#dc2626";
    }
}

// FORMAT DATE
function formatDate(dateValue) {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// LOGOUT
function logout() {
    localStorage.removeItem("clientflowToken");
    localStorage.removeItem("clientflowUser");
    allLeads = [];
    showLogin();
}

// SAFE HTML DISPLAY
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// INITIAL PAGE
if (localStorage.getItem("clientflowToken")) {
    showDashboard();
} else {
    showLogin();
}
