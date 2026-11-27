

const $ = (id) => document.getElementById(id);

// ---------------- COMMON STATUS MESSAGE ----------------

function show(msg, ok) {
  const s = $("status");
  s.textContent = msg;
  s.className = ok ? "ok" : "err";
}

// ---------------- COMMON POST FUNCTION ----------------

async function post(path, body) {
  try {
    const res = await fetch(API + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      show(
        typeof data.detail === "string"
          ? data.detail
          : "Please check the entered details",
        false
      );
      return false;
    }

    show(data.message, true);
    return true;
  } catch (error) {
    show("Cannot connect to backend. Check Engine 3.", false);
    return false;
  }
}

// ============================================================
// 1. ADD STUDENT
// ============================================================

async function addStudent() {
  const usn = $("usn").value.trim().toUpperCase();
  const name = $("sname").value.trim();
  const email = $("email").value.trim();
  const division = $("division").value.trim().toUpperCase();
  const semester = Number($("sem").value);

  if (!/^01FE\d{2}[A-Z]{3}\d{3}$/.test(usn)) {
    return show("Invalid USN format", false);
  }

  if (!name || !email || !division || !semester) {
    return show("Please enter all student details", false);
  }

  await post("/students", {
    usn,
    name,
    email,
    division,
    semester,
  });
}

// ============================================================
// 2. ADD SUBJECT
// ============================================================

async function addSubject() {
  const code = $("scode").value.trim().toUpperCase();
  const name = $("subname").value.trim();
  const semester = Number($("subsem").value);

  if (!code || !name || !semester) {
    return show("Please enter all subject details", false);
  }

  await post("/subjects", {
    code,
    name,
    semester,
  });
}

// ============================================================
// 3. FACULTY - MARK ATTENDANCE
// ============================================================

// Load existing faculty into the selection boxes
async function loadFacultyOptions() {
  try {
    const res = await fetch(API + "/faculty");
    const data = await res.json();

    if (!res.ok) {
      throw new Error("Faculty loading failed");
    }

    ["markFaculty", "correctionFaculty"].forEach((id) => {
      const select = $(id);

      if (!select) return;

      select.innerHTML = '<option value="">Select Faculty</option>';

      data.forEach((f) => {
        const option = document.createElement("option");

        option.value = f.faculty_id;
        option.textContent = `${f.faculty_name} (ID: ${f.faculty_id})`;

        select.appendChild(option);
      });
    });
  } catch (error) {
    show("Unable to load faculty list", false);
  }
}

// Faculty marks new attendance
async function facultyMarkAttendance() {
  const facultyId = Number($("markFaculty").value);
  const usn = $("facultyUSN").value.trim().toUpperCase();
  const subjectCode = $("facultySubject").value.trim().toUpperCase();
  const classDate = $("facultyDate").value;
  const status = $("facultyStatus").value;

  if (!facultyId || !usn || !subjectCode || !classDate) {
    return show("Complete all attendance fields", false);
  }

  await post("/attendance/faculty", {
    faculty_id: facultyId,
    usn: usn,
    subject_code: subjectCode,
    class_date: classDate,
    status: status,
  });
}

// ============================================================
// 4. SHORTAGE REPORT
// ============================================================

async function loadReport() {
  const threshold = Number($("threshold").value);

  if (!(threshold > 0 && threshold < 100)) {
    return show("Minimum % must be between 1 and 99", false);
  }

  try {
    const res = await fetch(`${API}/report/shortage?threshold=${threshold}`);

    const data = await res.json();

    if (!res.ok) {
      return show(data.detail || "Unable to generate report", false);
    }

    const body = document.querySelector("#report tbody");
    body.innerHTML = "";

    data.students.forEach((r) => {
      const row = body.insertRow();

      [
        r.usn,
        r.name,
        r.subject_name,
        `${r.present}/${r.total}`,
        `${r.percentage}%`,
        r.message,
      ].forEach((value, index) => {
        const cell = row.insertCell();
        cell.textContent = value ?? "";

        if (index === 4) {
          cell.className = "low";
        }
      });
    });

    show(
      data.count
        ? `${data.count} shortage record(s) found`
        : "No shortage found",
      true
    );
  } catch (error) {
    show("Cannot connect to backend", false);
  }
}

// ============================================================
// 5. ALL STUDENTS ATTENDANCE REPORT
// ============================================================

async function loadAllStudentsReport() {
  try {
    const res = await fetch(API + "/report/all");
    const data = await res.json();

    if (!res.ok) {
      return show(data.detail || "Unable to load attendance report", false);
    }

    const body = document.querySelector("#allStudentsTable tbody");

    body.innerHTML = "";

    data.students.forEach((r) => {
      const row = body.insertRow();

      [
        r.usn,
        r.name,
        r.division,
        r.semester,
        r.subject_code
          ? `${r.subject_code} - ${r.subject_name}`
          : "No subject assigned",
        r.present,
        r.total,
        `${Number(r.percentage).toFixed(2)}%`,
      ].forEach((value) => {
        row.insertCell().textContent = value ?? "";
      });
    });

    show(`${data.count} student-subject record(s) found`, true);
  } catch (error) {
    show("Cannot connect to backend", false);
  }
}

// ============================================================
// 6. CORRECT PREVIOUSLY MARKED ATTENDANCE
// ============================================================

// View all attendance records
async function loadAttendanceRecords() {
  try {
    const res = await fetch(API + "/attendance/records");
    const data = await res.json();

    if (!res.ok) {
      return show(data.detail || "Unable to load attendance records", false);
    }

    const body = document.querySelector("#attendanceRecordsTable tbody");

    body.innerHTML = "";

    data.forEach((r) => {
      const row = body.insertRow();

      [
        r.id,
        r.usn,
        r.name,
        `${r.subject_code} - ${r.subject_name}`,
        r.class_date,
        r.status === "P" ? "Present" : "Absent",
      ].forEach((value) => {
        row.insertCell().textContent = value ?? "";
      });
    });

    show(`${data.length} attendance record(s) found`, true);
  } catch (error) {
    show("Cannot connect to backend", false);
  }
}

// Update previously marked attendance
async function correctAttendance() {
  const attendanceId = Number($("correctionId").value);
  const facultyId = Number($("correctionFaculty").value);
  const status = $("correctionStatus").value;

  if (!attendanceId || !facultyId) {
    return show("Enter attendance ID and select faculty", false);
  }

  try {
    const res = await fetch(`${API}/attendance/${attendanceId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        faculty_id: facultyId,
        status: status,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      return show(data.detail || "Unable to correct attendance", false);
    }

    show(data.message, true);

    await loadAttendanceRecords();
    await loadAllStudentsReport();
    await loadReport();
  } catch (error) {
    show("Cannot connect to backend", false);
  }
}

// ============================================================
// LOAD FACULTY WHEN WEBSITE OPENS
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  loadFacultyOptions();
});