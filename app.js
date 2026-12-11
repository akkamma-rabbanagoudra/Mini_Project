
async function requestAPI(path, options = {}) {
    const response = await fetch(API + path, {
        headers: { "Content-Type": "application/json" },
        ...options
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Something went wrong");
    }

    return data;
}

// ADMIN: Load students
async function loadStudents() {
    const table = document.getElementById("studentTable");
    if (!table) return;

    try {
        const students = await requestAPI("/students");
        table.innerHTML = students.map(s => `
            <tr>
                <td>${s.usn}</td>
                <td>${s.name}</td>
                <td>${s.email}</td>
                <td>${s.division}</td>
                <td>${s.semester}</td>
            </tr>
        `).join("");
    } catch (error) {
        alert(error.message);
    }
}

// ADMIN: Add student
const studentForm = document.getElementById("studentForm");

if (studentForm) {
    studentForm.addEventListener("submit", async event => {
        event.preventDefault();

        const student = {
            usn: document.getElementById("usn").value,
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            division: document.getElementById("division").value,
            semester: Number(document.getElementById("semester").value)
        };

        try {
            const result = await requestAPI("/students", {
                method: "POST",
                body: JSON.stringify(student)
            });

            document.getElementById("studentMessage").textContent = result.message;
            studentForm.reset();
            loadStudents();
        } catch (error) {
            document.getElementById("studentMessage").textContent = error.message;
        }
    });

    loadStudents();
}

// ADMIN: Shortage report
async function loadShortage() {
    const table = document.getElementById("shortageTable");
    if (!table) return;

    try {
        const records = await requestAPI("/report/shortage");

        table.innerHTML = records.map(r => `
            <tr>
                <td>${r.name}</td>
                <td>${r.subject_name}</td>
                <td>${r.attendance_percentage}%</td>
                <td>${r.shortage_status}</td>
            </tr>
        `).join("");
    } catch (error) {
        alert(error.message);
    }
}

// FACULTY: Mark attendance
const attendanceForm = document.getElementById("attendanceForm");

if (attendanceForm) {
    document.getElementById("attendanceDate").value =
        new Date().toISOString().slice(0, 10);

    attendanceForm.addEventListener("submit", async event => {
        event.preventDefault();

        const entry = {
            usn: document.getElementById("attendanceUsn").value,
            subject_code: document.getElementById("attendanceSubject").value,
            class_date: document.getElementById("attendanceDate").value,
            status: document.getElementById("attendanceStatus").value
        };

        try {
            const result = await requestAPI("/attendance", {
                method: "POST",
                body: JSON.stringify(entry)
            });

            document.getElementById("attendanceMessage").textContent = result.message;
            attendanceForm.reset();
        } catch (error) {
            document.getElementById("attendanceMessage").textContent = error.message;
        }
    });
}

// STUDENT: View personal report
const reportForm = document.getElementById("reportForm");

if (reportForm) {
    reportForm.addEventListener("submit", async event => {
        event.preventDefault();

        const usn = document.getElementById("reportUsn").value.trim();
        const table = document.getElementById("reportTable");
        const message = document.getElementById("reportMessage");

        try {
            const records = await requestAPI(
                "/report/student/" + encodeURIComponent(usn)
            );

            table.innerHTML = records.map(r => `
                <tr>
                    <td>${r.subject_name}</td>
                    <td>${r.total_classes}</td>
                    <td>${r.attended_classes}</td>
                    <td>${r.attendance_percentage}%</td>
                </tr>
            `).join("");

            message.textContent = "Attendance report loaded.";
        } catch (error) {
            table.innerHTML = "";
            message.textContent = error.message;
        }
    });
}
