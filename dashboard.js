
async function loadDashboard() {
    try {
        const [students, subjects, faculty] = await Promise.all([
            fetch(API + "/students").then(r => r.json()),
            fetch(API + "/subjects").then(r => r.json()),
            fetch(API + "/faculty").then(r => r.json())
        ]);

        document.getElementById("studentCount").textContent =
            students.length;

        document.getElementById("subjectCount").textContent =
            subjects.length;

        document.getElementById("facultyCount").textContent =
            faculty.length;

    } catch (error) {
        console.error("Dashboard loading error:", error);
    }
}

loadDashboard();
