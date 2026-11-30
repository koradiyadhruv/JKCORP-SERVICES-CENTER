import os
import re
import secrets
import sqlite3
from contextlib import contextmanager
from datetime import date, datetime, time, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

load_dotenv()
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 32 * 1024
DB_PATH = os.getenv('DATABASE_PATH', str(Path(__file__).with_name('jkcorp.sqlite3')))
LOCAL_TZ = ZoneInfo('Asia/Kolkata')
origins = [value.strip() for value in os.getenv('CORS_ORIGINS', 'http://localhost:5500').split(',') if value.strip()]
CORS(app, origins=origins, allow_headers=['Content-Type', 'X-Admin-Token'], methods=['GET', 'POST', 'OPTIONS'])


@contextmanager
def db():
    if DB_PATH != ':memory:':
        Path(DB_PATH).expanduser().resolve().parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH, timeout=15)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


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


initialise()


def json_object():
    payload = request.get_json(silent=True)
    return payload if isinstance(payload, dict) else None


def error(message, status):
    return jsonify({'ok': False, 'error': message}), status


def admin_authorized():
    expected = os.getenv('ADMIN_TOKEN', '')
    supplied = request.headers.get('X-Admin-Token', '')
    return bool(expected) and secrets.compare_digest(supplied, expected)


def require_admin():
    if not admin_authorized():
        return error('unauthorized', 401)
    return None


def local_day_start_utc():
    local_midnight = datetime.combine(datetime.now(LOCAL_TZ).date(), time.min, tzinfo=LOCAL_TZ)
    return local_midnight.astimezone(timezone.utc).isoformat()


def visitor_counts(connection):
    total = connection.execute('SELECT COUNT(*) FROM visitors').fetchone()[0]
    today = connection.execute('SELECT COUNT(*) FROM visitors WHERE last_seen >= ?', (local_day_start_utc(),)).fetchone()[0]
    return {'total': total, 'today': today, 'timezone': 'Asia/Kolkata'}


def validate_contact(payload):
    if payload is None:
        return None, error('expected a JSON object', 400)
    name = str(payload.get('name', '')).strip()
    phone = str(payload.get('phone', '')).strip()
    service = str(payload.get('service', '')).strip()
    if not name or not phone or not service:
        return None, error('name, phone and service are required', 400)
    if len(name) > 120 or len(phone) > 30 or len(service) > 120:
        return None, error('input too long', 400)
    if not re.fullmatch(r'[+0-9() .-]{7,30}', phone) or sum(character.isdigit() for character in phone) < 7:
        return None, error('invalid phone number', 400)
    return (name, phone, service), None


@app.get('/api/health')
def health():
    try:
        with db() as connection:
            connection.execute('SELECT 1')
    except sqlite3.Error:
        app.logger.exception('Health check could not access the database')
        return error('database unavailable', 503)
    return jsonify({'ok': True, 'service': 'jkcorp-api'})


@app.post('/api/visits')
def record_visit():
    payload = json_object()
    if payload is None:
        return error('expected a JSON object', 400)
    visitor_id = str(payload.get('visitor_id', '')).strip()
    if not re.fullmatch(r'[A-Za-z0-9_-]{20,64}', visitor_id):
        return error('invalid visitor id', 400)
    now = datetime.now(timezone.utc).isoformat()
    with db() as connection:
        connection.execute('''INSERT INTO visitors (visitor_id, first_seen, last_seen)
            VALUES (?, ?, ?) ON CONFLICT(visitor_id) DO UPDATE SET last_seen=excluded.last_seen''',
            (visitor_id, now, now))
    return jsonify({'ok': True}), 201


@app.get('/api/visits')
def visit_counts():
    with db() as connection:
        counts = visitor_counts(connection)
    return jsonify({'ok': True, **counts})


@app.post('/api/inquiries')
def create_inquiry():
    payload = json_object()
    contact, failure = validate_contact(payload)
    if failure:
        return failure
    name, phone, service = contact
    message = str(payload.get('message', '')).strip()
    if len(message) > 2000:
        return error('input too long', 400)
    now = datetime.now(timezone.utc).isoformat()
    with db() as connection:
        cursor = connection.execute(
            'INSERT INTO inquiries (name,phone,service,message,created_at) VALUES (?,?,?,?,?)',
            (name, phone, service, message, now),
        )
        inquiry_id = cursor.lastrowid
    return jsonify({'ok': True, 'id': inquiry_id}), 201


@app.post('/api/bookings')
def create_booking():
    payload = json_object()
    contact, failure = validate_contact(payload)
    if failure:
        return failure
    name, phone, service = contact
    day, clock = str(payload.get('date', '')).strip(), str(payload.get('time', '')).strip()
    try:
        parsed_day = date.fromisoformat(day)
        parsed_time = time.fromisoformat(clock)
    except ValueError:
        return error('invalid booking date or time', 400)
    if parsed_day.isoformat() != day or not re.fullmatch(r'\d{2}:\d{2}', clock):
        return error('invalid booking date or time', 400)
    preferred_at = datetime.combine(parsed_day, parsed_time, tzinfo=LOCAL_TZ).isoformat()
    now = datetime.now(timezone.utc).isoformat()
    with db() as connection:
        cursor = connection.execute(
            'INSERT INTO bookings (name,phone,service,preferred_at,created_at) VALUES (?,?,?,?,?)',
            (name, phone, service, preferred_at, now),
        )
        booking_id = cursor.lastrowid
    return jsonify({'ok': True, 'id': booking_id, 'status': 'request_received_not_confirmed'}), 201


@app.get('/api/admin/stats')
def admin_stats():
    denied = require_admin()
    if denied:
        return denied
    with db() as connection:
        counts = visitor_counts(connection)
        counts['inquiries'] = connection.execute('SELECT COUNT(*) FROM inquiries').fetchone()[0]
        counts['bookings'] = connection.execute('SELECT COUNT(*) FROM bookings').fetchone()[0]
    return jsonify({'ok': True, **counts})


@app.get('/api/admin/inquiries')
def admin_inquiries():
    denied = require_admin()
    if denied:
        return denied
    with db() as connection:
        rows = connection.execute(
            'SELECT id,name,phone,service,message,created_at FROM inquiries ORDER BY id DESC LIMIT 100'
        ).fetchall()
    return jsonify({'ok': True, 'inquiries': [dict(row) for row in rows]})


@app.get('/api/admin/bookings')
def admin_bookings():
    denied = require_admin()
    if denied:
        return denied
    with db() as connection:
        rows = connection.execute(
            'SELECT id,name,phone,service,preferred_at,created_at FROM bookings ORDER BY id DESC LIMIT 100'
        ).fetchall()
    return jsonify({'ok': True, 'bookings': [dict(row) for row in rows]})


@app.get('/api/inquiries')
def legacy_list_inquiries():
    denied = require_admin()
    if denied:
        return denied
    with db() as connection:
        rows = connection.execute(
            'SELECT id,name,phone,service,message,created_at FROM inquiries ORDER BY id DESC LIMIT 100'
        ).fetchall()
    return jsonify({'ok': True, 'inquiries': [dict(row) for row in rows]})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.getenv('PORT', '5000')))
