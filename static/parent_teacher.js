
document.addEventListener("DOMContentLoaded", () => {
    const studentSelect = document.getElementById("studentSelect");
    const loadingMessage = document.getElementById("loadingMessage");
    const errorMessage = document.getElementById("errorMessage");
    const reportContent = document.getElementById("reportContent");

    let performanceChart = null;
    let routineChart = null;

    async function api(url) {
        const response = await fetch(url, {
            headers: { "Accept": "application/json" }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to load information.");
        }

        return data;
    }

    function safe(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function dateText(value) {
        if (!value) return "Not available";

        const date = new Date(value.replace(" ", "T"));
        if (Number.isNaN(date.getTime())) return safe(value);

        return date.toLocaleDateString();
    }

    function showError(message) {
        loadingMessage.hidden = true;
        reportContent.hidden = true;
        errorMessage.hidden = false;
        errorMessage.textContent = message;
    }

    function showLoading() {
        errorMessage.hidden = true;
        reportContent.hidden = true;
        loadingMessage.hidden = false;
        loadingMessage.textContent = "Loading student report...";
    }

    async function loadChildren() {
        showLoading();

        try {
            const data = await api("/api/parent/children");
            const children = data.children || [];

            studentSelect.innerHTML = "";

            if (!children.length) {
                studentSelect.innerHTML =
                    '<option value="">No child accounts found</option>';

                loadingMessage.textContent =
                    "No Child accounts are available in the database yet.";

                return;
            }

            studentSelect.innerHTML =
                '<option value="">Choose a student</option>';

            children.forEach(child => {
                const option = document.createElement("option");
                option.value = child.id;
                option.textContent = child.name;
                studentSelect.appendChild(option);
            });

            loadingMessage.textContent =
                "Select a student to view the complete report.";

            const firstChild = children[0];
            studentSelect.value = firstChild.id;
            await loadReport(firstChild.id);

        } catch (error) {
            showError(error.message);
        }
    }

    async function loadReport(childId) {
        if (!childId) return;

        showLoading();

        try {
            const data = await api(
                `/api/parent/child/${encodeURIComponent(childId)}`
            );

            renderReport(data);
            loadingMessage.hidden = true;
            errorMessage.hidden = true;
            reportContent.hidden = false;

        } catch (error) {
            showError(error.message);
        }
    }

    function renderReport(data) {
        const child = data.child || {};
        const summary = data.summary || {};
        const progress = data.progress || [];
        const topics = data.topics || [];
        const routines = data.routines || [];
        const communications = data.communications || [];
        const recommendations = data.recommendations || [];

        document.getElementById("selectedStudentName").textContent =
            `Viewing progress for ${child.name || "Student"}`;

        document.getElementById("totalQuizzes").textContent =
            summary.total_quizzes ?? 0;

        document.getElementById("averageAccuracy").textContent =
            `${summary.average_accuracy ?? 0}%`;

        document.getElementById("routinePercentage").textContent =
            `${summary.routine_percentage ?? 0}%`;

        document.getElementById("routineCount").textContent =
            `${summary.completed_routines ?? 0} completed`;

        document.getElementById("communicationCount").textContent =
            summary.communication_count ?? 0;

        document.getElementById("routineCompletedLarge").textContent =
            summary.completed_routines ?? 0;

        document.getElementById("routineTotalLarge").textContent =
            summary.total_routines ?? 0;

        document.getElementById("routineRateLarge").textContent =
            `${summary.routine_percentage ?? 0}%`;

        renderProgressTable(progress);
        renderTopics(topics);
        renderRoutines(routines);
        renderCommunications(communications);
        renderRecommendations(recommendations);
        renderCharts(progress, summary);
    }

    function renderProgressTable(progress) {
        const recent = document.getElementById("recentProgress");
        const history = document.getElementById("learningHistory");

        if (!progress.length) {
            recent.innerHTML =
                '<tr><td colspan="5">No quiz records available yet.</td></tr>';

            history.innerHTML =
                '<tr><td colspan="6">No learning history available yet.</td></tr>';

            return;
        }

        recent.innerHTML = progress.slice(0, 5).map(item => `
            <tr>
                <td>${safe(item.topic || "General")}</td>
                <td>${safe(item.score ?? 0)}</td>
                <td>${safe(item.accuracy ?? 0)}%</td>
                <td>${safe(item.level || "Not assigned")}</td>
                <td>${dateText(item.created_at)}</td>
            </tr>
        `).join("");

        history.innerHTML = progress.map(item => `
            <tr>
                <td>${safe(item.topic || "General")}</td>
                <td>${safe(item.score ?? 0)}</td>
                <td>${safe(item.total ?? 0)}</td>
                <td>${safe(item.accuracy ?? 0)}%</td>
                <td>${safe(item.level || "Not assigned")}</td>
                <td>${dateText(item.created_at)}</td>
            </tr>
        `).join("");
    }

    function renderTopics(topics) {
        const container = document.getElementById("topicPerformance");

        if (!topics.length) {
            container.innerHTML =
                "<p>No topic-wise performance has been recorded yet.</p>";
            return;
        }

        container.innerHTML = topics.map(topic => {
            const accuracy = Math.max(
                0, Math.min(100, Number(topic.accuracy || 0))
            );

            return `
                <div class="topic-item">
                    <div class="topic-top">
                        <strong>${safe(topic.topic)}</strong>
                        <span>${accuracy}% · ${safe(topic.attempts)} attempts</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${accuracy}%"></div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function isCompleted(value) {
        return ["1", "true", "yes", "completed"].includes(
            String(value).toLowerCase()
        );
    }

    function renderRoutines(routines) {
        const container = document.getElementById("routineList");

        if (!routines.length) {
            container.innerHTML =
                "<p>No daily routine activities have been recorded.</p>";
            return;
        }

        container.innerHTML = routines.map(item => {
            const completed = isCompleted(item.completed);

            return `
                <div class="routine-item">
                    <div class="routine-top">
                        <strong>${safe(item.title || "Activity")}</strong>
                        <span class="status ${completed ? "done" : "pending"}">
                            ${completed ? "Completed" : "Pending"}
                        </span>
                    </div>
                    <p>${safe(item.description || "No description")}</p>
                    <small>${safe(item.routine_time || "Time not set")}</small>
                </div>
            `;
        }).join("");
    }

    function renderCommunications(items) {
        const container = document.getElementById("communicationList");

        if (!items.length) {
            container.innerHTML =
                "<p>No communication activity has been recorded yet.</p>";
            return;
        }

        container.innerHTML = items.map(item => `
            <div class="communication-item">
                <strong>${safe(item.message || "Communication activity")}</strong>
                <small>${dateText(item.created_at)}</small>
            </div>
        `).join("");
    }

    function renderRecommendations(items) {
        const container = document.getElementById("recommendationList");

        if (!items.length) {
            container.innerHTML =
                "<p>No recommendations are available yet.</p>";
            return;
        }

        container.innerHTML = items.map((item, index) => `
            <div class="recommendation-item">
                <strong>Recommendation ${index + 1}</strong>
                ${safe(item)}
            </div>
        `).join("");
    }

    function renderCharts(progress, summary) {
        const labels = [...progress].reverse().map((item, index) =>
            item.topic || `Activity ${index + 1}`
        );

        const values = [...progress].reverse().map(item =>
            Number(item.accuracy || 0)
        );

        if (performanceChart) performanceChart.destroy();

        performanceChart = new Chart(
            document.getElementById("performanceChart"),
            {
                type: "line",
                data: {
                    labels,
                    datasets: [{
                        label: "Accuracy",
                        data: values,
                        borderColor: "#7866e6",
                        backgroundColor: "rgba(120,102,230,0.12)",
                        fill: true,
                        tension: 0.35,
                        pointRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            min: 0,
                            max: 100,
                            ticks: {
                                callback: value => value + "%"
                            }
                        }
                    }
                }
            }
        );

        if (routineChart) routineChart.destroy();

        const completed = Number(summary.completed_routines || 0);
        const total = Number(summary.total_routines || 0);
        const pending = Math.max(0, total - completed);

        routineChart = new Chart(
            document.getElementById("routineChart"),
            {
                type: "doughnut",
                data: {
                    labels: ["Completed", "Pending"],
                    datasets: [{
                        data: [completed, pending],
                        backgroundColor: ["#43b98a", "#eeeafc"],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: "70%",
                    plugins: {
                        legend: {
                            position: "bottom"
                        }
                    }
                }
            }
        );
    }

    document.querySelectorAll(".nav-link").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".nav-link")
                .forEach(item => item.classList.remove("active"));

            document.querySelectorAll(".content-section")
                .forEach(section => section.classList.remove("active"));

            button.classList.add("active");

            const target = document.getElementById(
                button.dataset.section
            );

            if (target) target.classList.add("active");
        });
    });

    studentSelect.addEventListener("change", () => {
        loadReport(studentSelect.value);
    });

    document.getElementById("refreshBtn").addEventListener("click", () => {
        if (studentSelect.value) {
            loadReport(studentSelect.value);
        } else {
            loadChildren();
        }
    });

    loadChildren();
});
