import os
import requests
from flask import request, jsonify
from extensions import db

APPROVAL_APP_URL = os.getenv("APPROVAL_APP_URL", "https://url-aplikasi-approval-anda/api/approvals")
APPROVAL_API_KEY = os.getenv("APPROVAL_API_KEY", "")


def upload_photo_to_gdrive(file_storage, employee_id, direction):
    """
    Hubungkan ke helper Google Drive existing Anda dan kembalikan dict
    berisi `file_id` dan `web_view_link` (atau URL file).
    """
    if not file_storage or not file_storage.filename:
        return None

    # TODO: Ganti bagian ini dengan pemanggilan helper upload Google Drive existing Anda
    return {
        "file_id": None,
        "web_view_link": None,
    }


def send_to_approval_app(payload):
    headers = {"Content-Type": "application/json"}
    if APPROVAL_API_KEY:
        headers["Authorization"] = f"Bearer {APPROVAL_API_KEY}"

    resp = requests.post(
        APPROVAL_APP_URL,
        json=payload,
        headers=headers,
        timeout=10,
    )
    resp.raise_for_status()
    return resp.json() if resp.content else {}


# @bac_atn_bp.route("/api/bac-atn", methods=["POST"])
# def create_or_update_bac_atn():
#     try:
#         record_id = (request.form.get("id") or "").strip()
#         employee_id = (request.form.get("employee_id") or "").strip()
#         dept_name = (request.form.get("dept_name") or "").strip()
#         cost_center = (request.form.get("cost_center") or "").strip()
#         mode_type = (request.form.get("type") or "BACKDATE").strip().upper()
#         direction = (request.form.get("direction") or "OUT").strip().upper()
#         alasan = (request.form.get("alasan") or "").strip()
#         submit_at = (request.form.get("submit_at") or "").strip()
#         status_val = (request.form.get("status") or "0").strip()
#         photo_file = request.files.get("photo")

#         if not employee_id:
#             return jsonify({"status": "error", "message": "employee_id wajib diisi."}), 400
#         if direction not in ("IN", "OUT"):
#             return jsonify({"status": "error", "message": "direction harus IN atau OUT."}), 400
#         if not alasan:
#             return jsonify({"status": "error", "message": "alasan wajib diisi."}), 400
#         if mode_type not in ("KIOSK", "BACKDATE"):
#             mode_type = "BACKDATE"

#         # 1. Upload foto bukti ke Google Drive jika tersedia
#         drive_result = upload_photo_to_gdrive(photo_file, employee_id, direction)
#         photo_url = (
#             drive_result.get("web_view_link")
#             if isinstance(drive_result, dict)
#             else drive_result
#         )
#         drive_file_id = (
#             drive_result.get("file_id")
#             if isinstance(drive_result, dict)
#             else None
#         )

#         # 2. Insert atau Update data transaksi BAC ATN di database
#         # TODO: Sesuaikan dengan nama model / query SQLAlchemy pada tabel BAC ATN Anda
#         # Contoh jika memakai model BacAttendance:
#         # if record_id:
#         #     row = BacAttendance.query.get(record_id)
#         #     if not row:
#         #         return jsonify({"status": "error", "message": "Data BAC ATN tidak ditemukan."}), 404
#         # else:
#         #     row = BacAttendance()
#         #     db.session.add(row)
#         #
#         # row.employee_id = employee_id
#         # row.dept_name = dept_name
#         # row.cost_center = cost_center or None
#         # row.type = mode_type
#         # row.direction = direction
#         # row.alasan = alasan
#         # if submit_at:
#         #     row.submit_at = submit_at
#         # if photo_url:
#         #     row.link_photo = photo_url
#         # row.status = status_val
#         # db.session.flush()

#         # 3. Kirim pengajuan ke aplikasi approval eksternal
#         approval_payload = {
#             "source": "HR_BAC_ATN",
#             "record_id": record_id or None,
#             "employee_id": employee_id,
#             "dept_name": dept_name,
#             "cost_center": cost_center or None,
#             "type": mode_type,
#             "direction": direction,
#             "alasan": alasan,
#             "submit_at": submit_at or None,
#             "photo_url": photo_url,
#             "gdrive_file_id": drive_file_id,
#             "status": status_val,
#         }

#         approval_sent = True
#         approval_error = None
#         try:
#             send_to_approval_app(approval_payload)
#         except Exception as err:
#             approval_sent = False
#             approval_error = str(err)

#         db.session.commit()

#         return jsonify({
#             "status": "success",
#             "message": (
#                 "Data BAC ATN berhasil disimpan dan dikirim ke aplikasi approval."
#                 if approval_sent
#                 else "Data BAC ATN tersimpan, tetapi pengiriman ke aplikasi approval gagal."
#             ),
#             "photo_url": photo_url,
#             "approval_sent": approval_sent,
#             "approval_error": approval_error,
#         }), 200

#     except Exception as e:
#         db.session.rollback()
#         return jsonify({"status": "error", "message": str(e)}), 500
#     finally:
#         db.session.remove()