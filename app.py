
import os
import sqlite3
from datetime import datetime
from functools import wraps

from flask import (
    Flask, render_template, request, jsonify,
    redirect, url_for, session, flash
)
from werkzeug.utils import secure_filename


# ==================================================
# FLASK CONFIGURATION
# ==================================================

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

DATABASE_DIR = os.path.join(BASE_DIR, "database")
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")

os.makedirs(DATABASE_DIR, exist_ok=True)
os.makedirs(UPLOAD_DIR, exist_ok=True)

DATABASE = os.path.join(DATABASE_DIR, "neurobridge.db")

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}

app = Flask(__name__)

app.secret_key = os.environ.get(
    "SECRET_KEY",
    "neurobridge-development-key-change-this"
)

app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024
app.config["UPLOAD_FOLDER"] = UPLOAD_DIR


# ==================================================
# OPTIONAL ML MODULE
# ==================================================

try:
    from ml_engine import AdaptiveLearningEngine

    ml_engine = AdaptiveLearningEngine()
    ML_AVAILABLE = True

except Exception as error:
    print("ML module could not be loaded:", error)
    ml_engine = None
    ML_AVAILABLE = False


# ==================================================
# OPTIONAL DEEP LEARNING MODULE
# ==================================================

try:
    from dl_engine import recognize_image

    DL_AVAILABLE = True

except Exception as error:
    print("DL module could not be loaded:", error)
    recognize_image = None
    DL_AVAILABLE = False


# ==================================================
# DATABASE CONNECTION
# ==================================================

def get_db_connection():

    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row

    return connection


# ==================================================
# DATABASE INITIALIZATION
# ==================================================

def init_db():

    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            created_at TEXT
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS communications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            message TEXT NOT NULL,
            created_at TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS emotions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            emotion TEXT NOT NULL,
            created_at TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            topic TEXT NOT NULL,
            score INTEGER,
            total INTEGER,
            accuracy REAL,
            level TEXT,
            created_at TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS routines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            title TEXT NOT NULL,
            description TEXT,
            routine_time TEXT,
            completed INTEGER DEFAULT 0,
            created_at TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    connection.commit()
    connection.close()


init_db()


# ==================================================
# HELPER FUNCTIONS
# ==================================================

def current_user_id():
    return session.get("user_id")


def current_user_role():
    return str(session.get("role", "")).lower()


def is_adult_user():

    return current_user_role() in ("parent", "teacher")


def login_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        if not current_user_id():

            return jsonify({
                "success": False,
                "message": "Please login first."
            }), 401

        return function(*args, **kwargs)

    return wrapper


def adult_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        if not current_user_id():

            return jsonify({
                "success": False,
                "message": "Please login first."
            }), 401

        if not is_adult_user():

            return jsonify({
                "success": False,
                "message": "Access restricted to Parent and Teacher accounts."
            }), 403

        return function(*args, **kwargs)

    return wrapper


def allowed_file(filename):

    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower()
        in ALLOWED_EXTENSIONS
    )


def row_to_dict(row):

    return dict(row) if row else None


def get_user_progress(user_id):

    connection = get_db_connection()

    rows = connection.execute("""
        SELECT *
        FROM progress
        WHERE user_id = ?
        ORDER BY id DESC
    """, (user_id,)).fetchall()

    connection.close()

    return [dict(row) for row in rows]


def calculate_level(accuracy):

    if accuracy >= 80:
        return "Advanced"

    if accuracy >= 50:
        return "Intermediate"

    return "Beginner"


def normalize_level(value, fallback):

    if isinstance(value, int):

        return {
            1: "Beginner",
            2: "Intermediate",
            3: "Advanced"
        }.get(value, fallback)

    value = str(value).strip().lower()

    levels = {
        "1": "Beginner",
        "beginner": "Beginner",
        "2": "Intermediate",
        "intermediate": "Intermediate",
        "3": "Advanced",
        "advanced": "Advanced"
    }

    return levels.get(value, fallback)


def get_topic_statistics(user_id):

    connection = get_db_connection()

    rows = connection.execute("""
        SELECT
            topic,
            AVG(accuracy) AS accuracy,
            SUM(score) AS total_score,
            SUM(total) AS total_questions,
            COUNT(*) AS attempts
        FROM progress
        WHERE user_id = ?
        GROUP BY topic
        ORDER BY topic
    """, (user_id,)).fetchall()

    connection.close()

    return [dict(row) for row in rows]


def get_emotion_history(user_id):

    connection = get_db_connection()

    rows = connection.execute("""
        SELECT emotion, created_at
        FROM emotions
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 20
    """, (user_id,)).fetchall()

    connection.close()

    return [dict(row) for row in rows]


def get_recommendations_for_user(user_id):

    topic_data = get_topic_statistics(user_id)

    if not topic_data:

        return [
            {
                "topic": "Colors",
                "reason": "Start with basic color learning."
            },
            {
                "topic": "Shapes",
                "reason": "Explore basic shapes."
            },
            {
                "topic": "Animals",
                "reason": "Learn using familiar pictures."
            }
        ]

    if ML_AVAILABLE:

        try:

            recommendations = ml_engine.recommend_topics(
                topic_data
            )

            if recommendations:
                return recommendations

        except Exception as error:
            print("ML recommendation error:", error)

    recommendations = []

    for topic in topic_data:

        accuracy = float(topic.get("accuracy") or 0)

        if accuracy < 50:
            reason = "Needs additional practice."

        elif accuracy < 80:
            reason = "Continue practicing."

        else:
            reason = "Ready for more challenging activities."

        recommendations.append({
            "topic": topic["topic"],
            "accuracy": round(accuracy, 2),
            "reason": reason
        })

    recommendations.sort(
        key=lambda item: item.get("accuracy", 0)
    )

    return recommendations


# ==================================================
# LOGIN PROCESS
# ==================================================

def process_login():

    name = request.form.get("name", "").strip()
    role = request.form.get("role", "child").strip().lower()

    if not name:

        flash("Please enter your name.")
        return redirect(url_for("login"))

    if role not in ["child", "parent", "teacher"]:
        role = "child"

    connection = get_db_connection()

    user = connection.execute("""
        SELECT *
        FROM users
        WHERE name = ? AND role = ?
        ORDER BY id DESC
        LIMIT 1
    """, (name, role)).fetchone()

    if user is None:

        cursor = connection.execute("""
            INSERT INTO users (name, role, created_at)
            VALUES (?, ?, ?)
        """, (
            name,
            role,
            datetime.now().isoformat(timespec="seconds")
        ))

        connection.commit()
        user_id = cursor.lastrowid

    else:

        user_id = user["id"]

    connection.close()

    session.clear()

    session["user_id"] = user_id
    session["name"] = name
    session["role"] = role

    # Parent and Teacher use one shared dashboard.
    if role in ("parent", "teacher"):

        return redirect(
            url_for("parent_teacher_dashboard")
        )

    # Child continues to the existing Child dashboard.
    return redirect(url_for("home"))


# ==================================================
# HOME PAGE
# ==================================================

@app.route("/", methods=["GET", "POST"])
def home():

    if request.method == "POST":
        return process_login()

    if current_user_id():

        # Do not show the Child interface to adults.
        if is_adult_user():

            return redirect(
                url_for("parent_teacher_dashboard")
            )

        return render_template(
            "index.html",
            name=session.get("name"),
            role=session.get("role")
        )

    return render_template("login.html")


# ==================================================
# LOGIN PAGE
# ==================================================

@app.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "POST":
        return process_login()

    if current_user_id():

        if is_adult_user():

            return redirect(
                url_for("parent_teacher_dashboard")
            )

        return redirect(url_for("home"))

    return render_template("login.html")


# ==================================================
# LOGOUT
# ==================================================

@app.route("/logout", methods=["GET"])
def logout():

    session.clear()

    return redirect(url_for("login"))


# ==================================================
# CURRENT USER
# ==================================================

@app.route("/api/user", methods=["GET"])
@login_required
def get_current_user():

    return jsonify({
        "success": True,
        "id": session["user_id"],
        "name": session["name"],
        "role": session["role"]
    })


# ==================================================
# COMMUNICATION BOARD
# ==================================================

@app.route("/api/communication", methods=["GET", "POST"])
@login_required
def communication():

    connection = get_db_connection()

    if request.method == "POST":

        data = request.get_json(silent=True) or {}

        message = str(
            data.get("message", "")
        ).strip()

        if not message:

            connection.close()

            return jsonify({
                "success": False,
                "message": "Message cannot be empty."
            }), 400

        connection.execute("""
            INSERT INTO communications
            (user_id, message, created_at)
            VALUES (?, ?, ?)
        """, (
            current_user_id(),
            message,
            datetime.now().isoformat(timespec="seconds")
        ))

        connection.commit()
        connection.close()

        return jsonify({
            "success": True,
            "message": "Communication saved successfully."
        })

    rows = connection.execute("""
        SELECT *
        FROM communications
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 50
    """, (current_user_id(),)).fetchall()

    connection.close()

    return jsonify({
        "success": True,
        "communications": [dict(row) for row in rows]
    })


# ==================================================
# EMOTION TRACKING
# ==================================================

@app.route("/api/emotion", methods=["GET", "POST"])
@login_required
def emotion():

    connection = get_db_connection()

    if request.method == "POST":

        data = request.get_json(silent=True) or {}

        selected_emotion = str(
            data.get("emotion", "")
        ).strip()

        if not selected_emotion:

            connection.close()

            return jsonify({
                "success": False,
                "message": "Please select an emotion."
            }), 400

        connection.execute("""
            INSERT INTO emotions
            (user_id, emotion, created_at)
            VALUES (?, ?, ?)
        """, (
            current_user_id(),
            selected_emotion,
            datetime.now().isoformat(timespec="seconds")
        ))

        connection.commit()
        connection.close()

        return jsonify({
            "success": True,
            "message": "Emotion saved successfully."
        })

    rows = connection.execute("""
        SELECT *
        FROM emotions
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 50
    """, (current_user_id(),)).fetchall()

    connection.close()

    return jsonify({
        "success": True,
        "emotions": [dict(row) for row in rows]
    })


# ==================================================
# QUIZ AND ADAPTIVE LEARNING
# ==================================================

@app.route("/api/quiz", methods=["POST"])
@login_required
def quiz():

    data = request.get_json(silent=True) or {}

    topic = str(
        data.get("topic", "General Learning")
    ).strip()

    if not topic:
        topic = "General Learning"

    try:

        score = int(data.get("score", 0))
        total = int(data.get("total", 0))

    except (TypeError, ValueError):

        return jsonify({
            "success": False,
            "message": "Score and total must be numbers."
        }), 400

    if total <= 0 or score < 0 or score > total:

        return jsonify({
            "success": False,
            "message": "Please provide a valid quiz score."
        }), 400

    accuracy = round(
        (score / total) * 100,
        2
    )

    level = calculate_level(accuracy)

    connection = get_db_connection()

    previous = connection.execute("""
        SELECT accuracy
        FROM progress
        WHERE user_id = ? AND topic = ?
        ORDER BY id DESC
        LIMIT 1
    """, (
        current_user_id(),
        topic
    )).fetchone()

    previous_accuracy = (
        float(previous["accuracy"])
        if previous and previous["accuracy"] is not None
        else accuracy
    )

    attempts_row = connection.execute("""
        SELECT COUNT(*) AS attempts
        FROM progress
        WHERE user_id = ? AND topic = ?
    """, (
        current_user_id(),
        topic
    )).fetchone()

    attempts = int(attempts_row["attempts"]) + 1

    connection.close()

    if ML_AVAILABLE:

        try:

            prediction = ml_engine.predict_level(
                accuracy=accuracy,
                attempts=attempts,
                previous_accuracy=previous_accuracy,
                current_level=level
            )

            level = normalize_level(
                prediction,
                level
            )

        except Exception as error:

            print("ML prediction error:", error)

            level = calculate_level(accuracy)

    connection = get_db_connection()

    connection.execute("""
        INSERT INTO progress
        (user_id, topic, score, total, accuracy, level, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        current_user_id(),
        topic,
        score,
        total,
        accuracy,
        level,
        datetime.now().isoformat(timespec="seconds")
    ))

    connection.commit()
    connection.close()

    feedback = (
        "Excellent work!"
        if accuracy >= 80
        else "Good effort! Keep practicing."
        if accuracy >= 50
        else "Let's practice this topic again."
    )

    return jsonify({
        "success": True,
        "score": score,
        "total": total,
        "accuracy": accuracy,
        "level": level,
        "feedback": feedback,
        "message": "Quiz result saved successfully."
    })


# ==================================================
# LEARNING RECOMMENDATIONS
# ==================================================

@app.route("/api/recommendations", methods=["GET"])
@login_required
def recommendations():

    result = get_recommendations_for_user(
        current_user_id()
    )

    return jsonify({
        "success": True,
        "recommendations": result
    })


# ==================================================
# LEARNING PROGRESS
# ==================================================

@app.route("/api/progress", methods=["GET"])
@login_required
def progress():

    user_id = current_user_id()

    progress_data = get_user_progress(user_id)

    topic_data = get_topic_statistics(user_id)

    emotion_data = get_emotion_history(user_id)

    connection = get_db_connection()

    summary = connection.execute("""
        SELECT
            COUNT(*) AS total_attempts,
            SUM(score) AS total_score,
            SUM(total) AS total_questions,
            AVG(accuracy) AS overall_accuracy
        FROM progress
        WHERE user_id = ?
    """, (user_id,)).fetchone()

    connection.close()

    overall_accuracy = (
        round(float(summary["overall_accuracy"]), 2)
        if summary["overall_accuracy"] is not None
        else 0
    )

    return jsonify({
        "success": True,

        "progress": progress_data,

        "overall": {
            "accuracy": overall_accuracy,
            "attempts": summary["total_attempts"] or 0,
            "score": summary["total_score"] or 0,
            "total": summary["total_questions"] or 0
        },

        "topics": topic_data,

        "emotions": emotion_data
    })


# ==================================================
# DEEP LEARNING IMAGE RECOGNITION
# ==================================================

@app.route("/api/recognize", methods=["POST"])
@login_required
def recognize():

    if not DL_AVAILABLE:

        return jsonify({
            "success": False,
            "message": "Image recognition module is unavailable. Check dl_engine.py."
        }), 503

    if "image" not in request.files:

        return jsonify({
            "success": False,
            "message": "Please upload an image."
        }), 400

    image_file = request.files["image"]

    if image_file.filename == "":

        return jsonify({
            "success": False,
            "message": "No image selected."
        }), 400

    if not allowed_file(image_file.filename):

        return jsonify({
            "success": False,
            "message": "Only PNG, JPG, JPEG and WEBP images are allowed."
        }), 400

    filename = secure_filename(image_file.filename)

    unique_filename = (
        datetime.now().strftime("%Y%m%d%H%M%S%f")
        + "_"
        + filename
    )

    image_path = os.path.join(
        UPLOAD_DIR,
        unique_filename
    )

    image_file.save(image_path)

    try:

        predictions = recognize_image(image_path)

        return jsonify({
            "success": True,
            "predictions": predictions,
            "result": predictions,
            "message": "Image recognition completed."
        })

    except Exception as error:

        print("Image recognition error:", error)

        return jsonify({
            "success": False,
            "message": "Unable to recognize this image. Please try another clear picture."
        }), 500

    finally:

        if os.path.exists(image_path):

            try:
                os.remove(image_path)

            except OSError:
                pass


# ==================================================
# DAILY ROUTINE MANAGEMENT
# ==================================================

@app.route("/api/routine", methods=["GET", "POST"])
@login_required
def routine():

    connection = get_db_connection()

    if request.method == "POST":

        data = request.get_json(silent=True) or {}

        title = str(
            data.get("title") or data.get("activity") or ""
        ).strip()

        description = str(
            data.get("description", "")
        ).strip()

        routine_time = str(
            data.get("time", data.get("routine_time", ""))
        ).strip()

        if not title:

            connection.close()

            return jsonify({
                "success": False,
                "message": "Routine title is required."
            }), 400

        connection.execute("""
            INSERT INTO routines
            (user_id, title, description, routine_time, completed, created_at)
            VALUES (?, ?, ?, ?, 0, ?)
        """, (
            current_user_id(),
            title,
            description,
            routine_time,
            datetime.now().isoformat(timespec="seconds")
        ))

        connection.commit()
        connection.close()

        return jsonify({
            "success": True,
            "message": "Routine added successfully."
        })

    rows = connection.execute("""
        SELECT *
        FROM routines
        WHERE user_id = ?
        ORDER BY id DESC
    """, (current_user_id(),)).fetchall()

    connection.close()

    return jsonify({
        "success": True,
        "routines": [dict(row) for row in rows]
    })


# ==================================================
# UPDATE OR DELETE ROUTINE
# ==================================================

@app.route("/api/routine/<int:rid>", methods=["PUT", "DELETE"])
@login_required
def manage_routine(rid):

    connection = get_db_connection()

    routine_item = connection.execute("""
        SELECT *
        FROM routines
        WHERE id = ? AND user_id = ?
    """, (
        rid,
        current_user_id()
    )).fetchone()

    if routine_item is None:

        connection.close()

        return jsonify({
            "success": False,
            "message": "Routine not found."
        }), 404

    if request.method == "DELETE":

        connection.execute("""
            DELETE FROM routines
            WHERE id = ? AND user_id = ?
        """, (
            rid,
            current_user_id()
        ))

        connection.commit()
        connection.close()

        return jsonify({
            "success": True,
            "message": "Routine deleted successfully."
        })

    data = request.get_json(silent=True) or {}

    completed_value = data.get("completed", 1)

    completed = (
        1
        if completed_value in [1, True, "true", "1"]
        else 0
    )

    connection.execute("""
        UPDATE routines
        SET completed = ?
        WHERE id = ? AND user_id = ?
    """, (
        completed,
        rid,
        current_user_id()
    ))

    connection.commit()
    connection.close()

    return jsonify({
        "success": True,
        "message": "Routine updated successfully.",
        "completed": completed
    })


# ==================================================
# EXISTING CHILD LIST API
# ==================================================

@app.route("/api/children", methods=["GET"])
@login_required
def children():

    if not is_adult_user():

        return jsonify({
            "success": False,
            "message": "Access is restricted to parent and teacher accounts."
        }), 403

    connection = get_db_connection()

    users = connection.execute("""
        SELECT id, name, role
        FROM users
        WHERE LOWER(role) = 'child'
        ORDER BY name
    """).fetchall()

    children_data = []

    for user in users:

        user_id = user["id"]

        latest_progress = connection.execute("""
            SELECT topic, score, total, accuracy, level, created_at
            FROM progress
            WHERE user_id = ?
            ORDER BY id DESC
            LIMIT 1
        """, (user_id,)).fetchone()

        progress_summary = connection.execute("""
            SELECT
                COUNT(*) AS attempts,
                SUM(score) AS total_score,
                SUM(total) AS total_questions,
                AVG(accuracy) AS average_accuracy
            FROM progress
            WHERE user_id = ?
        """, (user_id,)).fetchone()

        emotion_count = connection.execute("""
            SELECT COUNT(*) AS total
            FROM emotions
            WHERE user_id = ?
        """, (user_id,)).fetchone()

        routine_count = connection.execute("""
            SELECT
                COUNT(*) AS total,
                SUM(completed) AS completed
            FROM routines
            WHERE user_id = ?
        """, (user_id,)).fetchone()

        children_data.append({

            "id": user_id,
            "name": user["name"],

            "latest_progress": row_to_dict(
                latest_progress
            ),

            "attempts": progress_summary["attempts"] or 0,
            "score": progress_summary["total_score"] or 0,
            "total": progress_summary["total_questions"] or 0,

            "average_accuracy": round(
                float(progress_summary["average_accuracy"] or 0),
                2
            ),

            "emotion_entries": emotion_count["total"],

            "routine_total": routine_count["total"] or 0,
            "routine_completed": routine_count["completed"] or 0
        })

    connection.close()

    return jsonify({
        "success": True,
        "children": children_data
    })


# ==================================================
# SHARED PARENT / TEACHER DASHBOARD PAGE
# ==================================================

@app.route("/parent-dashboard")
def parent_teacher_dashboard():

    if not current_user_id():

        return redirect(url_for("login"))

    if not is_adult_user():

        return redirect(url_for("home"))

    return render_template(
        "parent_teacher.html",
        name=session.get("name", "User"),
        role=session.get("role", "Parent").title()
    )


# ==================================================
# PARENT / TEACHER: GET CHILDREN
# ==================================================

@app.route("/api/parent/children", methods=["GET"])
@adult_required
def parent_dashboard_children():

    connection = get_db_connection()

    try:

        children_rows = connection.execute("""
            SELECT id, name, created_at
            FROM users
            WHERE LOWER(role) = 'child'
            ORDER BY name
        """).fetchall()

        children_data = []

        for child in children_rows:

            child_id = child["id"]

            summary = connection.execute("""
                SELECT
                    COUNT(*) AS attempts,
                    SUM(score) AS total_score,
                    SUM(total) AS total_questions,
                    AVG(accuracy) AS average_accuracy
                FROM progress
                WHERE user_id = ?
            """, (child_id,)).fetchone()

            routines = connection.execute("""
                SELECT
                    COUNT(*) AS total,
                    COALESCE(SUM(completed), 0) AS completed
                FROM routines
                WHERE user_id = ?
            """, (child_id,)).fetchone()

            communication_count = connection.execute("""
                SELECT COUNT(*) AS total
                FROM communications
                WHERE user_id = ?
            """, (child_id,)).fetchone()

            children_data.append({

                "id": child_id,
                "name": child["name"],
                "created_at": child["created_at"],

                "attempts": summary["attempts"] or 0,
                "score": summary["total_score"] or 0,
                "total": summary["total_questions"] or 0,

                "average_accuracy": round(
                    float(summary["average_accuracy"] or 0),
                    1
                ),

                "routine_total": routines["total"] or 0,
                "routine_completed": routines["completed"] or 0,

                "communication_count": communication_count["total"] or 0
            })

        return jsonify({
            "success": True,
            "children": children_data
        })

    finally:
        connection.close()


# ==================================================
# PARENT / TEACHER: INDIVIDUAL CHILD REPORT
# ==================================================

@app.route("/api/parent/child/<int:child_id>", methods=["GET"])
@adult_required
def parent_child_report(child_id):

    connection = get_db_connection()

    try:

        child = connection.execute("""
            SELECT id, name, created_at
            FROM users
            WHERE id = ? AND LOWER(role) = 'child'
        """, (child_id,)).fetchone()

        if not child:

            return jsonify({
                "success": False,
                "message": "Child not found."
            }), 404

        # Learning history
        progress_rows = connection.execute("""
            SELECT topic, score, total, accuracy, level, created_at
            FROM progress
            WHERE user_id = ?
            ORDER BY id DESC
        """, (child_id,)).fetchall()

        # Daily routine history
        routine_rows = connection.execute("""
            SELECT id, title, description, routine_time,
                   completed, created_at
            FROM routines
            WHERE user_id = ?
            ORDER BY id DESC
        """, (child_id,)).fetchall()

        # AAC communication history
        communication_rows = connection.execute("""
            SELECT message, created_at
            FROM communications
            WHERE user_id = ?
            ORDER BY id DESC
            LIMIT 50
        """, (child_id,)).fetchall()

        # Emotion history, retained for compatibility
        emotion_rows = connection.execute("""
            SELECT emotion, created_at
            FROM emotions
            WHERE user_id = ?
            ORDER BY id DESC
            LIMIT 20
        """, (child_id,)).fetchall()

        progress_data = [
            dict(row) for row in progress_rows
        ]

        routine_data = [
            dict(row) for row in routine_rows
        ]

        communication_data = [
            dict(row) for row in communication_rows
        ]

        emotion_data = [
            dict(row) for row in emotion_rows
        ]

        # Quiz summary
        total_quizzes = len(progress_data)

        average_accuracy = (
            sum(
                float(row["accuracy"] or 0)
                for row in progress_data
            ) / total_quizzes
        ) if total_quizzes else 0

        total_score = sum(
            int(row["score"] or 0)
            for row in progress_data
        )

        total_questions = sum(
            int(row["total"] or 0)
            for row in progress_data
        )

        # Routine summary
        total_routines = len(routine_data)

        completed_routines = sum(
            1 for row in routine_data
            if str(row["completed"]).lower()
            in ("1", "true", "yes", "completed")
        )

        routine_percentage = (
            completed_routines / total_routines * 100
        ) if total_routines else 0

        # Topic-wise performance
        topic_summary = {}

        for row in progress_data:

            topic = row["topic"] or "General"

            if topic not in topic_summary:

                topic_summary[topic] = {
                    "topic": topic,
                    "attempts": 0,
                    "accuracy_total": 0,
                    "score": 0,
                    "total": 0
                }

            topic_summary[topic]["attempts"] += 1

            topic_summary[topic]["accuracy_total"] += float(
                row["accuracy"] or 0
            )

            topic_summary[topic]["score"] += int(
                row["score"] or 0
            )

            topic_summary[topic]["total"] += int(
                row["total"] or 0
            )

        topics = []

        for topic in topic_summary.values():

            attempts = topic["attempts"]

            topics.append({

                "topic": topic["topic"],

                "attempts": attempts,

                "accuracy": round(
                    topic["accuracy_total"] / attempts,
                    1
                ),

                "score": topic["score"],
                "total": topic["total"]
            })

        topics.sort(
            key=lambda item: item["accuracy"]
        )

        # Recommendations
        recommendations_data = []

        if not progress_data:

            recommendations_data.append(
                "Start with a short learning activity to establish a progress record."
            )

        elif average_accuracy < 60:

            recommendations_data.append(
                "Revise recently learned topics using simple activities and repeat quizzes."
            )

        elif average_accuracy < 80:

            recommendations_data.append(
                "Continue regular practice to improve accuracy and confidence."
            )

        else:

            recommendations_data.append(
                "Excellent progress. Introduce new topics gradually while revising previous ones."
            )

        if topics and topics[0]["accuracy"] < 60:

            recommendations_data.append(
                "Give extra practice in " + topics[0]["topic"] + "."
            )

        if total_routines and routine_percentage < 70:

            recommendations_data.append(
                "Use shorter routine steps and encourage consistent daily completion."
            )

        if not routine_data:

            recommendations_data.append(
                "Create a simple daily routine and track its completion."
            )

        if not communication_data:

            recommendations_data.append(
                "Encourage the child to use the communication board regularly."
            )

        return jsonify({

            "success": True,

            "child": {
                "id": child["id"],
                "name": child["name"],
                "created_at": child["created_at"]
            },

            "summary": {

                "total_quizzes": total_quizzes,

                "average_accuracy": round(
                    average_accuracy,
                    1
                ),

                "total_score": total_score,

                "total_questions": total_questions,

                "total_routines": total_routines,

                "completed_routines": completed_routines,

                "routine_percentage": round(
                    routine_percentage,
                    1
                ),

                "communication_count": len(
                    communication_data
                )
            },

            "progress": progress_data,

            "topics": topics,

            "routines": routine_data,

            "communications": communication_data,

            "emotions": emotion_data,

            "recommendations": recommendations_data

        })

    finally:
        connection.close()


# ==================================================
# ERROR HANDLERS
# ==================================================

@app.errorhandler(404)
def page_not_found(error):

    if request.path.startswith("/api/"):

        return jsonify({
            "success": False,
            "message": "API endpoint not found."
        }), 404

    return "Page not found.", 404


@app.errorhandler(413)
def file_too_large(error):

    return jsonify({
        "success": False,
        "message": "File is too large. Maximum size is 10 MB."
    }), 413


@app.errorhandler(500)
def internal_server_error(error):

    return jsonify({
        "success": False,
        "message": "An internal server error occurred."
    }), 500


# ==================================================
# RUN APPLICATION
# IMPORTANT: KEEP THIS AT THE VERY END
# ==================================================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=int(os.environ.get("PORT", 5000)),
        debug=True
    )
