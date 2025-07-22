from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from datetime import datetime, timedelta
from voucher_generation import generate_voucher

app = Flask(__name__)
CORS(app)


@app.route('/api/create_voucher', methods=['POST'])
def create_voucher():
    data = request.json

    phone_no = data.get('phone_no')
    duration = data.get('duration', '').strip().lower()
    devices = data.get('devices', '').strip().lower()

    if not phone_no or not duration or not devices:
        return jsonify({'status': 'error', 'message': 'Missing required fields'}), 400

    # ✅ Duration to days
    days = 7  # default
    if duration == "1 hour":
        days = 1 / 24
    elif duration == "12 hours":
        days = 0.5
    elif duration in ["24 hours", "24 hour"]:
        days = 1
    elif duration == "1 week":
        days = 7
    elif duration == "2 weeks":
        days = 14
    elif duration == "1 month":
        days = 30
    elif duration == "2 months":
        days = 60
    elif duration == "3 months":
        days = 90

    # ✅ Devices → Simultaneous-Use
    max_sessions = 1
    if "2" in devices:
        max_sessions = 2
    elif "3" in devices:
        max_sessions = 3

    # ✅ Use voucher AS the password
    voucher = generate_voucher()
    password = voucher

    start_time = datetime.now()
    end_time = start_time + timedelta(days=days)
    session_timeout = int(days * 24 * 60 * 60)

    expiration_value = end_time.strftime('%d %b %Y %H:%M:%S')

    try:
        conn = mysql.connector.connect(
            host="localhost",
            user="dantez",
            password="Dantez12!Pass",
            database="radius"
        )
        cursor = conn.cursor()

        # ✅ Insert Cleartext-Password
        cursor.execute("""
            INSERT INTO radcheck (username, attribute, op, value)
            VALUES (%s, 'Cleartext-Password', ':=', %s)
        """, (voucher, password))

        # ✅ Insert Simultaneous-Use
        cursor.execute("""
            INSERT INTO radcheck (username, attribute, op, value)
            VALUES (%s, 'Simultaneous-Use', ':=', %s)
        """, (voucher, max_sessions))

        # ✅ Insert Expiration
        cursor.execute("""
            INSERT INTO radcheck (username, attribute, op, value)
            VALUES (%s, 'Expiration', ':=', %s)
        """, (voucher, expiration_value))

        # ✅ Insert Session-Timeout as radreply
        cursor.execute("""
            INSERT INTO radreply (username, attribute, op, value)
            VALUES (%s, 'Session-Timeout', ':=', %s)
        """, (voucher, session_timeout))

        conn.commit()

        return jsonify({
            'status': 'success',
            'voucher': voucher,
            'password': password,
            'start_time': start_time.strftime('%Y-%m-%d %H:%M:%S'),
            'end_time': end_time.strftime('%Y-%m-%d %H:%M:%S'),
            'max_sessions': max_sessions
        })

    except mysql.connector.Error as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

    finally:
        if cursor: cursor.close()
        if conn: conn.close()


@app.route('/api/validate_voucher', methods=['POST', 'OPTIONS'])
def validate_voucher():
    if request.method == 'OPTIONS':
        return '', 200

    data = request.json or {}
    voucher_code = data.get('voucher', '').strip().upper()

    if not voucher_code:
        return jsonify({'status': 'error', 'message': 'Voucher code is required'}), 400

    try:
        conn = mysql.connector.connect(
            host="localhost",
            user="dantez",
            password="Dantez12!Pass",
            database="radius"
        )
        cursor = conn.cursor(dictionary=True)

        # ✅ 1️⃣ Check if voucher exists
        cursor.execute("""
            SELECT value FROM radcheck 
            WHERE username = %s AND attribute = 'Cleartext-Password'
        """, (voucher_code,))
        user = cursor.fetchone()
        if not user:
            return jsonify({'status': 'error', 'message': 'Invalid voucher'}), 404

        # ✅ 2️⃣ Get Simultaneous-Use
        cursor.execute("""
            SELECT value FROM radcheck 
            WHERE username = %s AND attribute = 'Simultaneous-Use'
        """, (voucher_code,))
        simuse = cursor.fetchone()
        max_sessions = int(simuse['value']) if simuse else 1

        # ✅ 3️⃣ Count active sessions
        cursor.execute("""
            SELECT COUNT(*) AS active_sessions 
            FROM radacct 
            WHERE username = %s AND acctstoptime IS NULL
        """, (voucher_code,))
        active = cursor.fetchone()
        active_sessions = int(active['active_sessions']) if active else 0

        if active_sessions >= max_sessions:
            return jsonify({
                'status': 'error',
                'message': 'Maximum simultaneous sessions reached'
            }), 403

        return jsonify({
            'status': 'success',
            'voucher': voucher_code,
            'valid': True,
            'active_sessions': active_sessions,
            'max_sessions': max_sessions
        })

    except mysql.connector.Error as e:
        return jsonify({'status': 'error', 'message': f'Database error: {str(e)}'}), 500

    except Exception as e:
        return jsonify({'status': 'error', 'message': f'Unexpected error: {str(e)}'}), 500

    finally:
        if cursor: cursor.close()
        if conn: conn.close()


if __name__ == '__main__':
    app.run(debug=True)
