from __future__ import annotations

from dataclasses import asdict, dataclass
from datetime import date
from typing import List

from flask import Flask, jsonify, request
from flask_cors import CORS


app = Flask(__name__)
CORS(app)

CURRENT_YEAR = date.today().year
DEMO_EMAIL = "demo@cmcep.com"
DEMO_PASSWORD = "demo123"
DEMO_TOKEN = "cmcep-demo-token"


@dataclass(frozen=True)
class ProgramMetric:
    value: str
    label: str


@dataclass(frozen=True)
class ServiceFeature:
    title: str
    summary: str


@dataclass(frozen=True)
class WorkflowStage:
    title: str
    summary: str


@dataclass(frozen=True)
class MattressRecord:
    id: str
    campus: str
    residence_hall: str
    qr_tag: str
    type: str
    acquired_year: int
    last_service: str
    next_review: str
    cycle_year: int
    status: str
    badge_label: str
    condition_score: int
    location: str
    assigned_to: str
    notes: str


PUBLIC_METRICS: List[ProgramMetric] = [
    ProgramMetric(value="12", label="Residence hall programs supported per rollout"),
    ProgramMetric(value="7 years", label="Tracked lifecycle for every mattress asset"),
    ProgramMetric(value="24 hrs", label="Turnaround visibility for campus housing teams"),
    ProgramMetric(value="100%", label="Inventory logged with QR and status badge history"),
]

SERVICE_FEATURES: List[ServiceFeature] = [
    ServiceFeature(
        title="Campus onboarding for colleges",
        summary="Housing departments enroll in the service and receive a rollout plan for tagging, logistics, and student distribution.",
    ),
    ServiceFeature(
        title="Internal lifecycle tracking",
        summary="Employees can inspect every mattress, update badge status, and monitor progress through the full seven-year service window.",
    ),
    ServiceFeature(
        title="Clear end-of-life routing",
        summary="Units are flagged for reuse, refurbishment, recycling, or disposal before they become an operational liability.",
    ),
]

WORKFLOW_STAGES: List[WorkflowStage] = [
    WorkflowStage(
        title="College enrolls",
        summary="A housing partner submits a campus implementation request and receives launch support.",
    ),
    WorkflowStage(
        title="Assets are tagged",
        summary="Each mattress is assigned a QR code, facility location, and service timeline in the employee dashboard.",
    ),
    WorkflowStage(
        title="Teams inspect annually",
        summary="Condition scores, sanitation events, and usage decisions are updated throughout the seven-year cycle.",
    ),
    WorkflowStage(
        title="Badge drives action",
        summary="Employees instantly see whether a mattress is approved for use, needs refurbishment, or should be recycled.",
    ),
]

FAQS = [
    {
        "question": "Who is this service for?",
        "answer": "The public site is designed for colleges and university housing teams that want to enroll their campuses in the service.",
    },
    {
        "question": "What does the employee tool track?",
        "answer": "It tracks every mattress by QR tag, hall, cycle year, condition score, badge status, last service date, and next review.",
    },
    {
        "question": "Is there a demo login?",
        "answer": "Yes. During development, employees can enter the demo credentials directly from the login screen for quick access.",
    },
]

COLLEGE_CONTACT = {
    "team": "CMCEP Campus Partnerships",
    "email": "partnerships@cmcep.com",
    "phone": "(814) 555-0142",
    "hours": "Monday to Friday, 8:30 AM to 5:30 PM ET",
}

MATTRESSES: List[MattressRecord] = [
    MattressRecord(
        id="MAT-1001",
        campus="Penn State University Park",
        residence_hall="East Halls",
        qr_tag="QR-PSU-1001",
        type="Twin XL",
        acquired_year=2020,
        last_service="2026-02-14",
        next_review="2026-08-01",
        cycle_year=7,
        status="approved",
        badge_label="Good to Use",
        condition_score=89,
        location="Hub A - Ready Inventory",
        assigned_to="Incoming Student Batch",
        notes="Final-year asset. Approved for move-in season with close review at next turnover.",
    ),
    MattressRecord(
        id="MAT-1022",
        campus="Penn State University Park",
        residence_hall="Pollock Halls",
        qr_tag="QR-PSU-1022",
        type="Twin XL",
        acquired_year=2022,
        last_service="2026-03-11",
        next_review="2026-09-10",
        cycle_year=5,
        status="refurbish",
        badge_label="Needs Refurbishment",
        condition_score=63,
        location="Refurb Bay 2",
        assigned_to="Repair Queue",
        notes="Edge compression detected. Hold from student assignment until foam and cover refresh is complete.",
    ),
    MattressRecord(
        id="MAT-1044",
        campus="Penn State Behrend",
        residence_hall="Niagara Hall",
        qr_tag="QR-BEH-1044",
        type="Twin XL",
        acquired_year=2019,
        last_service="2026-01-28",
        next_review="2026-04-20",
        cycle_year=8,
        status="recycle",
        badge_label="Recycle",
        condition_score=34,
        location="Materials Recovery Dock",
        assigned_to="Recycler Pickup",
        notes="Past service window. Recycle steel, foam, and fabric at next outbound shipment.",
    ),
    MattressRecord(
        id="MAT-1087",
        campus="Penn State Harrisburg",
        residence_hall="Capital Village",
        qr_tag="QR-HBG-1087",
        type="Full",
        acquired_year=2024,
        last_service="2026-03-04",
        next_review="2026-10-15",
        cycle_year=3,
        status="approved",
        badge_label="Good to Use",
        condition_score=94,
        location="Hub C - Sanitized",
        assigned_to="Available",
        notes="High-score mattress cleared after sanitation and cover inspection.",
    ),
    MattressRecord(
        id="MAT-1109",
        campus="Penn State Altoona",
        residence_hall="Oak Hall",
        qr_tag="QR-ALT-1109",
        type="Twin XL",
        acquired_year=2021,
        last_service="2025-12-12",
        next_review="2026-05-05",
        cycle_year=6,
        status="quarantine",
        badge_label="Inspection Hold",
        condition_score=52,
        location="Inspection Cage 1",
        assigned_to="QA Team",
        notes="Moisture concern reported during collection. Awaiting secondary inspection before routing decision.",
    ),
    MattressRecord(
        id="MAT-1124",
        campus="Penn State University Park",
        residence_hall="South Halls",
        qr_tag="QR-PSU-1124",
        type="Twin XL",
        acquired_year=2023,
        last_service="2026-03-18",
        next_review="2026-11-01",
        cycle_year=4,
        status="approved",
        badge_label="Good to Use",
        condition_score=91,
        location="Student Pickup Zone",
        assigned_to="Fall Reservation",
        notes="Reserved for fall inventory pool. No service issues reported.",
    ),
]


def is_authorized() -> bool:
    auth_header = request.headers.get("Authorization", "")
    return auth_header == f"Bearer {DEMO_TOKEN}"


@app.get("/api/program")
def get_program():
    return jsonify(
        {
            "name": "CMCEP",
            "headline": "Mattress lifecycle management for colleges that need visibility, compliance, and reuse at scale.",
            "subheadline": (
                "Enroll your campus in a seven-year mattress asset program with QR tracking, employee workflows, and clear status badges."
            ),
            "metrics": [asdict(metric) for metric in PUBLIC_METRICS],
            "features": [asdict(feature) for feature in SERVICE_FEATURES],
            "workflow": [asdict(stage) for stage in WORKFLOW_STAGES],
            "faqs": FAQS,
            "contact": COLLEGE_CONTACT,
            "demoCredentials": {
                "email": DEMO_EMAIL,
                "password": DEMO_PASSWORD,
            },
        }
    )


@app.post("/api/contact")
def contact():
    payload = request.get_json(silent=True) or {}
    college = str(payload.get("college", "")).strip()
    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip()
    message = str(payload.get("message", "")).strip()

    if not college or not name or not email:
        return jsonify({"message": "College, name, and email are required."}), 400

    return jsonify(
        {
            "message": (
                f"Thanks, {name}. The CMCEP partnerships team will contact {college} at {email} within one business day."
            ),
            "receivedMessage": message,
        }
    )


@app.post("/api/login")
def login():
    payload = request.get_json(silent=True) or {}
    email = str(payload.get("email", "")).strip()
    password = str(payload.get("password", "")).strip()

    if email != DEMO_EMAIL or password != DEMO_PASSWORD:
        return jsonify({"message": "Invalid demo credentials."}), 401

    return jsonify(
        {
            "token": DEMO_TOKEN,
            "user": {
                "name": "Avery Patel",
                "role": "Operations Manager",
                "email": DEMO_EMAIL,
            },
        }
    )


@app.get("/api/dashboard")
def dashboard():
    if not is_authorized():
        return jsonify({"message": "Unauthorized"}), 401

    counts = {
        "approved": sum(1 for mattress in MATTRESSES if mattress.status == "approved"),
        "refurbish": sum(1 for mattress in MATTRESSES if mattress.status == "refurbish"),
        "recycle": sum(1 for mattress in MATTRESSES if mattress.status == "recycle"),
        "quarantine": sum(1 for mattress in MATTRESSES if mattress.status == "quarantine"),
    }
    cycle_alerts = sum(1 for mattress in MATTRESSES if mattress.cycle_year >= 7)

    return jsonify(
        {
            "summary": {
                "tracked": len(MATTRESSES),
                "cycleAlerts": cycle_alerts,
                "approvedForUse": counts["approved"],
                "needsAttention": counts["refurbish"] + counts["quarantine"] + counts["recycle"],
            },
            "statusBuckets": counts,
            "mattresses": [asdict(mattress) for mattress in MATTRESSES],
        }
    )


@app.post("/api/mattresses/<mattress_id>/status")
def update_mattress_status(mattress_id: str):
    if not is_authorized():
        return jsonify({"message": "Unauthorized"}), 401

    payload = request.get_json(silent=True) or {}
    new_status = str(payload.get("status", "")).strip()

    status_labels = {
        "approved": "Good to Use",
        "refurbish": "Needs Refurbishment",
        "recycle": "Recycle",
        "quarantine": "Inspection Hold",
    }

    if new_status not in status_labels:
        return jsonify({"message": "Invalid status."}), 400

    updated = None
    new_records = []
    for mattress in MATTRESSES:
        if mattress.id == mattress_id:
            updated = MattressRecord(
                id=mattress.id,
                campus=mattress.campus,
                residence_hall=mattress.residence_hall,
                qr_tag=mattress.qr_tag,
                type=mattress.type,
                acquired_year=mattress.acquired_year,
                last_service=mattress.last_service,
                next_review=mattress.next_review,
                cycle_year=mattress.cycle_year,
                status=new_status,
                badge_label=status_labels[new_status],
                condition_score=mattress.condition_score,
                location=mattress.location,
                assigned_to=mattress.assigned_to,
                notes=mattress.notes,
            )
            new_records.append(updated)
        else:
            new_records.append(mattress)

    if updated is None:
        return jsonify({"message": "Mattress not found."}), 404

    MATTRESSES[:] = new_records
    return jsonify({"mattress": asdict(updated)})


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
