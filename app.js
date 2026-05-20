const API_BASE = "http://localhost:5000/api";

function saveSession(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
}

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function showMessage(id, type, text) {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = `alert ${type}`;
  el.textContent = text;
  el.classList.remove("hidden");
}

function clearMessage(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = "";
  el.className = "alert hidden";
}

function setButtonLoading(form, isLoading, loadingText = "Please wait...") {
  if (!form) return;
  const btn = form.querySelector('button[type="submit"]');
  if (!btn) return;

  if (isLoading) {
    if (!btn.dataset.originalText) {
      btn.dataset.originalText = btn.innerHTML;
    }
    btn.disabled = true;
    btn.innerHTML = loadingText;
  } else {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalText || "Submit";
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

function logoutToAdmin() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "admin-login.html";
}

function requireAuth() {
  const token = getToken();
  const user = getUser();

  if (!token || !user) {
    window.location.href = "login.html";
    return false;
  }

  return true;
}

function requireAdmin() {
  const token = getToken();
  const user = getUser();

  if (!token || !user) {
    window.location.href = "admin-login.html";
    return false;
  }

  if (user.role !== "admin") {
    window.location.href = "login.html";
    return false;
  }

  return true;
}

async function parseResponse(res) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) loginForm.addEventListener("submit", handleLogin);

  const adminLoginForm = document.getElementById("adminLoginForm");
  if (adminLoginForm) adminLoginForm.addEventListener("submit", handleAdminLogin);

  const registerForm = document.getElementById("registerForm");
  if (registerForm) registerForm.addEventListener("submit", handleRegister);

  const forgotForm = document.getElementById("forgotForm");
  if (forgotForm) forgotForm.addEventListener("submit", handleForgotPassword);

  const resetForm = document.getElementById("resetForm");
  if (resetForm) resetForm.addEventListener("submit", handleResetPassword);

  const complaintForm = document.getElementById("complaintForm");
  if (complaintForm) {
    if (!requireAuth()) return;
    complaintForm.addEventListener("submit", handleComplaintSubmit);
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);

  if (document.getElementById("adminComplaintList")) {
    if (!requireAdmin()) return;
    loadAdminComplaints();
  }

  if (document.getElementById("welcomeName") || document.getElementById("complaintTableBody")) {
    if (location.pathname.toLowerCase().includes("dashboard")) {
      if (!requireAuth()) return;
      loadDashboard();
    }
  }
});

async function handleRegister(e) {
  e.preventDefault();
  clearMessage("registerMsg");

  const form = e.target;
  setButtonLoading(form, true, "Registering...");

  const name = document.getElementById("fullName").value.trim();
  const rollNumber = document.getElementById("rollNo").value.trim();
  const department = document.getElementById("department").value;
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, rollNumber, department, email, password })
    });

    const data = await parseResponse(res);

    if (!res.ok) {
      showMessage("registerMsg", "error", data.message || "Registration failed");
      return;
    }

    showMessage("registerMsg", "success", "Registered successfully. Redirecting to login...");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
  } catch {
    showMessage("registerMsg", "error", "Server error");
  } finally {
    setButtonLoading(form, false);
  }
}

async function handleLogin(e) {
  e.preventDefault();
  clearMessage("loginMsg");

  const form = e.target;
  setButtonLoading(form, true, "Logging in...");

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await parseResponse(res);

    if (!res.ok) {
      showMessage("loginMsg", "error", data.message || "Login failed");
      return;
    }

    saveSession(data);
    showMessage("loginMsg", "success", "Login successful! Redirecting...");

    setTimeout(() => {
      if (data.user.role === "admin") {
        window.location.href = "admin-dashboard.html";
      } else {
        window.location.href = "dashboard.html";
      }
    }, 1200);
  } catch {
    showMessage("loginMsg", "error", "Server error");
  } finally {
    setButtonLoading(form, false);
  }
}

async function handleAdminLogin(e) {
  e.preventDefault();
  clearMessage("adminLoginMsg");

  const form = e.target;
  setButtonLoading(form, true, "Logging in...");

  const email = document.getElementById("adminEmail").value.trim();
  const password = document.getElementById("adminPassword").value.trim();

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await parseResponse(res);

    if (!res.ok) {
      showMessage("adminLoginMsg", "error", data.message || "Login failed");
      return;
    }

    if (data.user.role !== "admin") {
      showMessage("adminLoginMsg", "error", "Access denied. Admin only.");
      return;
    }

    saveSession(data);
    showMessage("adminLoginMsg", "success", "Login successful! Redirecting...");

    setTimeout(() => {
      window.location.href = "admin-dashboard.html";
    }, 1200);
  } catch {
    showMessage("adminLoginMsg", "error", "Server error");
  } finally {
    setButtonLoading(form, false);
  }
}

async function handleForgotPassword(e) {
  e.preventDefault();
  clearMessage("forgotMsg");

  const form = e.target;
  setButtonLoading(form, true, "Submitting...");

  const email = document.getElementById("forgotEmail").value.trim();

  try {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });

    const data = await parseResponse(res);

    if (!res.ok) {
      showMessage("forgotMsg", "error", data.message || "Failed to generate reset token");
      return;
    }

    showMessage("forgotMsg", "success", `Reset token generated: ${data.resetToken}`);
  } catch {
    showMessage("forgotMsg", "error", "Server error");
  } finally {
    setButtonLoading(form, false);
  }
}

async function handleResetPassword(e) {
  e.preventDefault();
  clearMessage("resetMsg");

  const form = e.target;
  setButtonLoading(form, true, "Resetting...");

  const email = document.getElementById("resetEmail").value.trim();
  const token = document.getElementById("resetToken").value.trim();
  const password = document.getElementById("resetPassword").value.trim();
  const confirmPassword = document.getElementById("confirmResetPassword").value.trim();

  if (password !== confirmPassword) {
    showMessage("resetMsg", "error", "Passwords do not match");
    setButtonLoading(form, false);
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, token, password })
    });

    const data = await parseResponse(res);

    if (!res.ok) {
      showMessage("resetMsg", "error", data.message || "Password reset failed");
      return;
    }

    showMessage("resetMsg", "success", "Password reset successful. Redirecting to login...");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
  } catch {
    showMessage("resetMsg", "error", "Server error");
  } finally {
    setButtonLoading(form, false);
  }
}

async function handleComplaintSubmit(e) {
  e.preventDefault();
  clearMessage("complaintMsg");

  const form = e.target;
  setButtonLoading(form, true, "Submitting...");

  const title = document.getElementById("title").value.trim();
  const category = document.getElementById("category").value;
  const priority = document.getElementById("priority").value;
  const description = document.getElementById("description").value.trim();

  if (!title || !category || !priority || !description) {
    showMessage("complaintMsg", "error", "Please fill all required fields.");
    setButtonLoading(form, false);
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/complaints`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ title, category, priority, description })
    });

    const data = await parseResponse(res);

    if (!res.ok) {
      showMessage("complaintMsg", "error", data.message || "Complaint submission failed");
      return;
    }

    showMessage("complaintMsg", "success", data.message || "Complaint submitted successfully");
    form.reset();

    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1500);
  } catch {
    showMessage("complaintMsg", "error", "Server error");
  } finally {
    setButtonLoading(form, false);
  }
}

async function loadDashboard() {
  if (!requireAuth()) return;

  const user = getUser();
  const welcomeName = document.getElementById("welcomeName");
  const userMeta = document.getElementById("userMeta");
  const tableTitle = document.getElementById("tableTitle");
  const adminActionsHead = document.getElementById("adminActionsHead");
  const raiseBtn = document.getElementById("raiseComplaintBtn");
  const body = document.getElementById("complaintTableBody");

  if (welcomeName) welcomeName.textContent = user?.name || "User";

  if (userMeta) {
    userMeta.textContent = `${user?.email || ""}${user?.rollNumber ? " • " + user.rollNumber : ""}${user?.department ? " • " + user.department : ""}`;
  }

  const isAdmin = user?.role === "admin";

  if (isAdmin) {
    if (tableTitle) tableTitle.textContent = "All Complaints";
    if (adminActionsHead) adminActionsHead.style.display = "table-cell";
    if (raiseBtn) raiseBtn.style.display = "none";
  } else {
    if (tableTitle) tableTitle.textContent = "My Complaints";
    if (adminActionsHead) adminActionsHead.style.display = "none";
    if (raiseBtn) raiseBtn.style.display = "inline-flex";
  }

  try {
    const url = isAdmin ? `${API_BASE}/admin/complaints` : `${API_BASE}/complaints/my`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    });

    const data = await parseResponse(res);
    const complaints = Array.isArray(data) ? data : data.data || [];

    if (!res.ok) {
      if (body) {
        body.innerHTML = `<tr><td colspan="6" style="text-align:center;">${data.message || "Failed to load complaints"}</td></tr>`;
      }
      return;
    }

    updateStats(complaints);

    if (!body) return;

    if (complaints.length === 0) {
      body.innerHTML = `<tr><td colspan="6" style="text-align:center;">No complaints found</td></tr>`;
      return;
    }

    body.innerHTML = complaints.map((c) => {
      const actions = isAdmin
        ? `
          <td>
            <select id="status-${c._id}">
              <option value="Pending" ${c.status === "Pending" ? "selected" : ""}>Pending</option>
              <option value="In Progress" ${c.status === "In Progress" ? "selected" : ""}>In Progress</option>
              <option value="Resolved" ${c.status === "Resolved" ? "selected" : ""}>Resolved</option>
            </select>
            <input id="remark-${c._id}" type="text" placeholder="Admin remark" value="${c.adminRemark || ""}" style="margin-top:8px;" />
            <button class="btn btn-primary" style="margin-top:8px;" onclick="updateComplaintStatus('${c._id}')">Update</button>
          </td>
        `
        : "";

      return `
        <tr>
          <td>${c.ticketId || "-"}</td>
          <td>${c.title || "-"}</td>
          <td>${c.category || "-"}</td>
          <td>${c.priority || "-"}</td>
          <td>${c.status || "-"}</td>
          ${actions}
        </tr>
      `;
    }).join("");
  } catch {
    if (body) {
      body.innerHTML = `<tr><td colspan="6" style="text-align:center;">Server error</td></tr>`;
    }
  }
}

function updateStats(complaints) {
  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === "Pending").length;
  const progress = complaints.filter((c) => c.status === "In Progress").length;
  const resolved = complaints.filter((c) => c.status === "Resolved").length;

  const totalEl = document.getElementById("totalComplaints");
  const pendingEl = document.getElementById("pendingComplaints");
  const progressEl = document.getElementById("progressComplaints");
  const resolvedEl = document.getElementById("resolvedComplaints");

  if (totalEl) totalEl.textContent = total;
  if (pendingEl) pendingEl.textContent = pending;
  if (progressEl) progressEl.textContent = progress;
  if (resolvedEl) resolvedEl.textContent = resolved;
}

async function loadAdminComplaints() {
  if (!requireAdmin()) return;

  const container = document.getElementById("adminComplaintList");
  if (!container) return;

  try {
    const res = await fetch(`${API_BASE}/admin/complaints`, {
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    });

    const data = await parseResponse(res);
    const complaints = Array.isArray(data) ? data : data.data || [];

    if (!res.ok) {
      container.innerHTML = `<p>${data.message || "Failed to load complaints"}</p>`;
      return;
    }

    if (complaints.length === 0) {
      container.innerHTML = "<p>No complaints found.</p>";
      return;
    }

    container.innerHTML = complaints.map((c) => `
      <div class="complaint-admin-card">
        <div class="complaint-admin-head">
          <div>
            <h3>${c.title || "-"}</h3>
            <p class="muted">${c.ticketId || "-"}</p>
          </div>
          <span class="badge">${c.status || "-"}</span>
        </div>

        <p><strong>Student:</strong> ${c.student?.name || "-"}</p>
        <p><strong>Email:</strong> ${c.student?.email || "-"}</p>
        <p><strong>Department:</strong> ${c.student?.department || "-"}</p>
        <p><strong>Category:</strong> ${c.category || "-"}</p>
        <p><strong>Priority:</strong> ${c.priority || "-"}</p>
        <p><strong>Description:</strong> ${c.description || "-"}</p>

        <div class="admin-controls">
          <select id="status-${c._id}">
            <option value="Pending" ${c.status === "Pending" ? "selected" : ""}>Pending</option>
            <option value="In Progress" ${c.status === "In Progress" ? "selected" : ""}>In Progress</option>
            <option value="Resolved" ${c.status === "Resolved" ? "selected" : ""}>Resolved</option>
          </select>

          <input id="remark-${c._id}" type="text" placeholder="Admin remark" value="${c.adminRemark || ""}" />

          <button class="btn btn-primary" onclick="updateComplaintStatus('${c._id}')">Update</button>
        </div>
      </div>
    `).join("");
  } catch {
    container.innerHTML = "<p>Server error</p>";
  }
}

async function updateComplaintStatus(id) {
  if (!requireAdmin()) return;

  const statusEl = document.getElementById(`status-${id}`);
  const remarkEl = document.getElementById(`remark-${id}`);

  if (!statusEl) return;

  try {
    const res = await fetch(`${API_BASE}/admin/complaints/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({
        status: statusEl.value,
        adminRemark: remarkEl ? remarkEl.value.trim() : ""
      })
    });

    const data = await parseResponse(res);

    if (!res.ok) {
      alert(data.message || "Update failed");
      return;
    }

    alert(data.message || "Complaint updated successfully");
    loadAdminComplaints();
  } catch {
    alert("Server error");
  }
}