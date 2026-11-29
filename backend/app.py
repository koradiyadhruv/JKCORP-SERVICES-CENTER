import os
import re
import secrets
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 32 * 1024
DB_PATH = os.getenv('DATABASE_PATH', str(Path(__file__).with_name('jkcorp.sqlite3')))
origins = [x.strip() for x in os.getenv('CORS_ORIGINS', 'http://localhost:5500').split(',') if x.strip()]
CORS(app, origins=origins, allow_headers=['Content-Type', 'X-Admin-Token'])


def db():
    connection = sqlite3.connect(DB_PATH, timeout=15)
    connection.row_factory = sqlite3.Row
    return connection


def initialise():
    with db() as connection:
        connection.execute('''CREATE TABLE IF NOT EXISTS inquiries (
            id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL,
            service TEXT NOT NULL, message TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)''')
        connection.execute('''CREATE TABLE IF NOT EXISTS visitors (
            visitor_id TEXT PRIMARY KEY, first_seen TEXT NOT NULL, last_seen TEXT NOT NULL)''')
        connection.execute('''CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL,
            service TEXT NOT NULL, preferred_at TEXT NOT NULL, created_at TEXT NOT NULL)''')
        connection.commit()


initialise()


def admin_authorized():
    expected = os.getenv('ADMIN_TOKEN', '')
    supplied = request.headers.get('X-Admin-Token', '')
    return bool(expected) and secrets.compare_digest(supplied, expected)


def require_admin():
    if not admin_authorized():
        return jsonify({'ok': False, 'error': 'unauthorized'}), 401
    return None


@app.get('/api/health')
def health():
    return jsonify({'ok': True, 'service': 'jkcorp-api'})


@app.post('/api/visits')
def record_visit():
    payload = request.get_json(silent=True) or {}
    visitor_id = str(payload.get('visitor_id', '')).strip()
    if not re.fullmatch(r'[A-Za-z0-9_-]{20,64}', visitor_id):
        return jsonify({'ok': False, 'error': 'invalid visitor id'}), 400
    now = datetime.now(timezone.utc).isoformat()
    with db() as connection:
        connection.execute('''INSERT INTO visitors (visitor_id, first_seen, last_seen)
            VALUES (?, ?, ?) ON CONFLICT(visitor_id) DO UPDATE SET last_seen=excluded.last_seen''',
            (visitor_id, now, now))
        connection.commit()
    return jsonify({'ok': True}), 201


@app.get('/api/visits')
def visit_counts():
    today = datetime.now(timezone.utc).date().isoformat()
    with db() as connection:
        total = connection.execute('SELECT COUNT(*) FROM visitors').fetchone()[0]
        count_today = connection.execute("SELECT COUNT(*) FROM visitors WHERE substr(last_seen,1,10)=?", (today,)).fetchone()[0]
    return jsonify({'ok': True, 'total': total, 'today': count_today, 'timezone': 'UTC'})


@app.post('/api/inquiries')
def create_inquiry():
    payload = request.get_json(silent=True) or {}
    name, phone = str(payload.get('name', '')).strip(), str(payload.get('phone', '')).strip()
    service, message = str(payload.get('service', '')).strip(), str(payload.get('message', '')).strip()
    if not name or not phone or not service:
        return jsonify({'ok': False, 'error': 'name, phone and service are required'}), 400
    if len(name) > 120 or len(phone) > 30 or len(service) > 120 or len(message) > 2000:
        return jsonify({'ok': False, 'error': 'input too long'}), 400
    now = datetime.now(timezone.utc).isoformat()
    with db() as connection:
        cursor = connection.execute('INSERT INTO inquiries (name,phone,service,message,created_at) VALUES (?,?,?,?,?)', (name, phone, service, message, now))
        connection.commit()
    return jsonify({'ok': True, 'id': cursor.lastrowid}), 201


@app.post('/api/bookings')
def create_booking():
    payload = request.get_json(silent=True) or {}
    name, phone = str(payload.get('name', '')).strip(), str(payload.get('phone', '')).strip()
    service = str(payload.get('service', '')).strip()
    day, clock = str(payload.get('date', '')).strip(), str(payload.get('time', '')).strip()
    if not name or not phone or not service or not day or not clock:
        return jsonify({'ok': False, 'error': 'name, phone, service, date and time are required'}), 400
    if len(name) > 120 or len(phone) > 30 or len(service) > 120 or not re.fullmatch(r'\d{4}-\d{2}-\d{2}', day) or not re.fullmatch(r'\d{2}:\d{2}', clock):
        return jsonify({'ok': False, 'error': 'invalid booking details'}), 400
    preferred_at = f'{day}T{clock}:00+05:30'
    with db() as connection:
        cursor = connection.execute('INSERT INTO bookings (name,phone,service,preferred_at,created_at) VALUES (?,?,?,?,?)', (name, phone, service, preferred_at, datetime.now(timezone.utc).isoformat()))
        connection.commit()
    return jsonify({'ok': True, 'id': cursor.lastrowid, 'status': 'request_received_not_confirmed'}), 201


@app.get('/api/admin/stats')
def admin_stats():
    denied = require_admin()
    if denied:
        return denied
    today = datetime.now(timezone.utc).date().isoformat()
    with db() as connection:
        total = connection.execute('SELECT COUNT(*) FROM visitors').fetchone()[0]
        count_today = connection.execute("SELECT COUNT(*) FROM visitors WHERE substr(last_seen,1,10)=?", (today,)).fetchone()[0]
    return jsonify({'ok': True, 'total': total, 'today': count_today, 'timezone': 'UTC'})


@app.get('/api/admin/inquiries')
def admin_inquiries():
    denied = require_admin()
    if denied:
        return denied
    with db() as connection:
        rows = connection.execute('SELECT id,name,phone,service,message,created_at FROM inquiries ORDER BY id DESC LIMIT 100').fetchall()
    return jsonify({'ok': True, 'inquiries': [dict(row) for row in rows]})


@app.get('/api/admin/bookings')
def admin_bookings():
    denied = require_admin()
    if denied:
        return denied
    with db() as connection:
        rows = connection.execute('SELECT id,name,phone,service,preferred_at,created_at FROM bookings ORDER BY id DESC LIMIT 100').fetchall()
    return jsonify({'ok': True, 'bookings': [dict(row) for row in rows]})


@app.get('/api/inquiries')
def legacy_list_inquiries():
    denied = require_admin()
    if denied:
        return denied
    with db() as connection:
        rows = connection.execute('SELECT id,name,phone,service,message,created_at FROM inquiries ORDER BY id DESC LIMIT 100').fetchall()
    return jsonify({'ok': True, 'inquiries': [dict(row) for row in rows]})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.getenv('PORT', '5000')))
