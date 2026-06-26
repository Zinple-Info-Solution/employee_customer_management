frappe.pages["employee-attendance-board"].on_page_load = function (wrapper) {
  const page = frappe.ui.make_app_page({
    parent: wrapper,
    title: "Employee Attendance Board",
    single_column: true,
  });

  frappe.dom.set_style(`
    .attendance-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 14px;
    }
    .emp-card {
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      overflow: hidden;
      transition: box-shadow 0.15s;
    }
    .emp-card:hover { box-shadow: var(--shadow-sm); }
    .emp-card-top {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px;
    }
    .emp-avatar {
      width: 44px; height: 44px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; font-weight: 600;
      flex-shrink: 0;
    }
    .emp-meta { flex: 1; min-width: 0; }
    .emp-name { font-size: 14px; font-weight: 500; white-space: nowrap;
      overflow: hidden; text-overflow: ellipsis; }
    .emp-id   { font-size: 11px; color: var(--text-muted); margin-top: 2px; }
    .emp-dept { font-size: 12px; color: var(--text-light); margin-top: 3px; }
    .status-dot {
      width: 9px; height: 9px; border-radius: 50%; margin-top: 5px; flex-shrink: 0;
    }
    .emp-card-body {
      border-top: 1px solid var(--border-color);
      padding: 10px 14px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }
    .time-slot .ts-label { font-size: 10px; color: var(--text-muted);
      text-transform: uppercase; letter-spacing: 0.5px; }
    .time-slot .ts-value { font-size: 13px; font-weight: 500; margin-top: 2px; }
    .ts-value.in  { color: #28a745; }
    .ts-value.out { color: #dc3545; }
    .ts-value.none { color: var(--text-muted); font-weight: 400; font-size: 12px; }
    .emp-duration {
      grid-column: 1 / -1;
      font-size: 11px; color: var(--text-light);
      border-top: 1px solid var(--border-color);
      padding-top: 6px; margin-top: 4px;
    }
    .filter-row {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: flex-end;
      padding: 14px 16px;
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      margin-bottom: 16px;
    }
    .filter-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 200px;
      flex: 1;
    }
    .filter-item label {
      font-size: 11px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 500;
      margin-bottom: 0;
    }
    .filter-item .frappe-control {
      margin-bottom: 0 !important;
    }
    .filter-item .frappe-control .form-group {
      margin-bottom: 0 !important;
    }
    .filter-item input.input-with-feedback {
      height: 34px !important;
      font-size: 13px !important;
    }
    .filter-item-date input {
      height: 34px;
      font-size: 13px;
      border: 1px solid var(--border-color);
      border-radius: 6px;
      padding: 0 10px;
      background: var(--control-bg);
      color: var(--text-color);
      width: 100%;
    }
    .filter-clear-btn {
      height: 34px;
      padding: 0 14px;
      font-size: 12px;
      border: 1px solid var(--border-color);
      border-radius: 6px;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      align-self: flex-end;
    }
    .filter-clear-btn:hover {
      background: var(--bg-light-gray);
      color: var(--text-color);
    }
  `);

  $(wrapper).find(".layout-main-section").html(`
    <div class="attendance-board-page">

      <div class="filter-row" id="filter-row">
        <div class="filter-item">
          <label>Employee ID</label>
          <div id="filter-employee-wrap"></div>
        </div>
        <div class="filter-item">
          <label>Full Name</label>
          <input type="text" id="filter-name" class="form-control"
            style="height:34px;font-size:13px;" placeholder="Search by name…">
        </div>
        <div class="filter-item">
          <label>Department</label>
          <div id="filter-department-wrap"></div>
        </div>
        <div class="filter-item filter-item-date">
          <label>Date</label>
          <input type="date" id="filter-date">
        </div>
        <button class="filter-clear-btn" id="btn-clear-filters">✕ Clear</button>
      </div>

      <div class="row mb-3">
        <div class="col-md-3">
          <div class="frappe-card text-center" style="padding:12px;">
            <div class="text-muted" style="font-size:12px;">Total</div>
            <div id="stat-total" style="font-size:22px;font-weight:500;">—</div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="frappe-card text-center" style="padding:12px;">
            <div class="text-muted" style="font-size:12px;">Checked In</div>
            <div id="stat-in" style="font-size:22px;font-weight:500;color:#28a745;">—</div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="frappe-card text-center" style="padding:12px;">
            <div class="text-muted" style="font-size:12px;">Checked Out</div>
            <div id="stat-out" style="font-size:22px;font-weight:500;color:#dc3545;">—</div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="frappe-card text-center" style="padding:12px;">
            <div class="text-muted" style="font-size:12px;">Not Checked In</div>
            <div id="stat-absent" style="font-size:22px;font-weight:500;color:#6c757d;">—</div>
          </div>
        </div>
      </div>

      <div id="attendance-loading" class="text-center" style="padding:60px 0;display:none;">
        <div class="text-muted mt-2">Loading attendance data…</div>
      </div>

      <div id="attendance-empty" style="display:none;text-align:center;padding:80px 0;">
        <div style="font-size:48px;">👤</div>
        <p class="text-muted mt-3">No employees match your filters</p>
      </div>

      <div id="attendance-grid" class="attendance-grid"></div>
    </div>
  `);

  // ── Link control: Employee ──────────────────────────────────────────────
  const employeeFilter = frappe.ui.form.make_control({
    df: {
      fieldtype: "Link",
      fieldname: "filter_employee",
      options: "Employee",
      placeholder: "Select Employee…",
    },
    parent: $("#filter-employee-wrap")[0],
    render_input: true,
  });
  employeeFilter.refresh();
  employeeFilter.$input.on("change", applyFilters);
  // also fires when user clears the field via the × button
  employeeFilter.$input.on("input", applyFilters);

  // ── Link control: Department ────────────────────────────────────────────
  const departmentFilter = frappe.ui.form.make_control({
    df: {
      fieldtype: "Link",
      fieldname: "filter_department",
      options: "Department",
      placeholder: "Select Department…",
    },
    parent: $("#filter-department-wrap")[0],
    render_input: true,
  });
  departmentFilter.refresh();
  departmentFilter.$input.on("change", applyFilters);
  departmentFilter.$input.on("input", applyFilters);

  // ── State ───────────────────────────────────────────────────────────────
  let allData = [];

  // ── Helpers ─────────────────────────────────────────────────────────────
  const pad = (n) => String(n).padStart(2, "0");

  const fmtTime = (dt) => {
    if (!dt) return null;
    const d = new Date(dt);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const calcDuration = (inDt, outDt) => {
    if (!inDt || !outDt) return null;
    const mins = Math.round((new Date(outDt) - new Date(inDt)) / 60000);
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  const avatarColors = [
    ["#E6F1FB", "#185FA5"], ["#E1F5EE", "#0F6E56"],
    ["#EEEDFE", "#534AB7"], ["#FAEEDA", "#854F0B"],
    ["#FBEAF0", "#993556"], ["#FAECE7", "#993C1D"],
  ];

  const initials = (name) =>
    (name || "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  // ── Render ───────────────────────────────────────────────────────────────
  function renderCards(data) {
    $("#attendance-loading").hide();

    if (!data.length) {
      $("#attendance-grid").html("");
      $("#attendance-empty").show();
      return;
    }
    $("#attendance-empty").hide();

    const checkedIn  = data.filter((e) => e.checkin && !e.checkout).length;
    const checkedOut = data.filter((e) => e.checkin &&  e.checkout).length;
    const absent     = data.filter((e) => !e.checkin).length;
    $("#stat-total").text(data.length);
    $("#stat-in").text(checkedIn);
    $("#stat-out").text(checkedOut);
    $("#stat-absent").text(absent);

    $("#attendance-grid").html(
      data.map((emp, i) => {
        const [bg, fg] = avatarColors[i % avatarColors.length];
        const inTime  = fmtTime(emp.checkin);
        const outTime = fmtTime(emp.checkout);
        const dur     = calcDuration(emp.checkin, emp.checkout);
        const dotColor = emp.checkin
          ? emp.checkout ? "#dc3545" : "#28a745"
          : "#6c757d";

        return `
          <div class="emp-card">
            <div class="emp-card-top">
              <div class="emp-avatar" style="background:${bg};color:${fg}">
                ${initials(emp.employee_name)}
              </div>
              <div class="emp-meta">
                <div class="emp-name">${emp.employee_name || "—"}</div>
                <div class="emp-id">${emp.employee}</div>
                <div class="emp-dept">${emp.department || "—"}</div>
              </div>
              <div class="status-dot" style="background:${dotColor}"></div>
            </div>
            <div class="emp-card-body">
              <div class="time-slot">
                <div class="ts-label">Check-in</div>
                <div class="ts-value ${inTime ? "in" : "none"}">${inTime || "Not yet"}</div>
              </div>
              <div class="time-slot">
                <div class="ts-label">Check-out</div>
                <div class="ts-value ${outTime ? "out" : "none"}">${outTime || "Not yet"}</div>
              </div>
              ${dur ? `<div class="emp-duration">⏱ ${dur} on-site</div>` : ""}
            </div>
          </div>`;
      }).join("")
    );
  }

  // ── Filter logic ─────────────────────────────────────────────────────────
  function applyFilters() {
    // get values from link controls
    const empId = (employeeFilter.get_value() || "").toLowerCase();
    const name  = $("#filter-name").val().toLowerCase();
    const dept  = (departmentFilter.get_value() || "");

    const filtered = allData.filter((e) =>
      e.employee.toLowerCase().includes(empId) &&
      (e.employee_name || "").toLowerCase().includes(name) &&
      (!dept || e.department === dept)
    );
    renderCards(filtered);
  }

  // ── Clear filters ────────────────────────────────────────────────────────
  $("#btn-clear-filters").on("click", function () {
    employeeFilter.set_value("");
    departmentFilter.set_value("");
    $("#filter-name").val("");
    $("#filter-date").val(frappe.datetime.get_today());
    fetchAttendance(frappe.datetime.get_today());
  });

  // ── Fetch data ────────────────────────────────────────────────────────────
  async function fetchAttendance(date) {
    $("#attendance-loading").show();
    $("#attendance-grid").html("");
    $("#attendance-empty").hide();

    const [r1, r2] = await Promise.all([
      frappe.call({
        method: "frappe.client.get_list",
        args: {
          doctype: "Employee Checkin",
          filters: [["time", "between", [date + " 00:00:00", date + " 23:59:59"]]],
          fields: ["employee", "log_type", "time"],
          limit: 500,
          order_by: "time asc",
        },
      }),
      frappe.call({
        method: "frappe.client.get_list",
        args: {
          doctype: "Employee",
          filters: [["status", "=", "Active"]],
          fields: ["name", "employee_name", "department"],
          limit: 500,
        },
      }),
    ]);

    const checkins  = r1.message || [];
    const employees = r2.message || [];

    const logMap = {};
    for (const log of checkins) {
      if (!logMap[log.employee])
        logMap[log.employee] = { checkin: null, checkout: null };
      if (log.log_type === "IN" && !logMap[log.employee].checkin)
        logMap[log.employee].checkin  = log.time;
      if (log.log_type === "OUT")
        logMap[log.employee].checkout = log.time;
    }

    allData = employees.map((emp) => ({
      ...emp,
      employee: emp.name,
      checkin:  logMap[emp.name]?.checkin  || null,
      checkout: logMap[emp.name]?.checkout || null,
    }));

    applyFilters();
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  const today = frappe.datetime.get_today();
  $("#filter-date").val(today);
  fetchAttendance(today);

  $("#filter-name").on("input", applyFilters);
  $("#filter-date").on("change", function () {
    fetchAttendance($(this).val());
  });

  page.add_inner_button("Refresh", () => fetchAttendance($("#filter-date").val()));
};