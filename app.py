# -*- coding: utf-8 -*-
import json
import os
from datetime import datetime
from urllib.error import URLError
from urllib.request import Request, urlopen

from flask import Flask, render_template, request, session, redirect, url_for, jsonify

from translations import t
from menu_data import MENU_CATEGORIES

app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY", "restoran-im-dev-key-ozgartiring")

TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID", "").strip()


@app.template_filter("money")
def money_uz(n):
    try:
        return f"{int(n):,}".replace(",", " ")
    except (TypeError, ValueError):
        return str(n)


def get_lang():
    return session.get("lang", "uz")


def get_theme():
    return session.get("theme", "day")


def telegram_configured():
    return bool(TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID)


def escape_md(text):
    if text is None:
        return "-"
    safe = str(text)
    for ch in ("\\", "_", "*", "[", "]", "(", ")", "~", "`", ">", "#", "+", "-", "=", "|", "{", "}", ".", "!"):
        safe = safe.replace(ch, "\\" + ch)
    return safe


def format_order_message(order):
    lines = order.get("cart", [])
    lines_text = []
    total = 0
    for line in lines:
        qty = int(line.get("qty", 0) or 0)
        price = int(line.get("price", 0) or 0)
        name = line.get("name", line.get("id", "item"))
        total += qty * price
        lines_text.append(
            f"• {escape_md(name)} x{qty} = {qty * price:,} so'm".replace(",", " ")
        )
    cart_text = "\n".join(lines_text) if lines_text else "- (empty)"

    location_map = {"indoor": "Indoor", "outdoor": "Outdoor"}
    seat_map = {"table": "Table", "bar": "Bar"}

    return (
        "*New Reservation*\n"
        f"*Time:* {escape_md(datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S'))} UTC\n"
        f"*Name:* {escape_md(order.get('customer_name'))}\n"
        f"*Phone:* {escape_md(order.get('phone'))}\n"
        f"*Guests:* {escape_md(order.get('guests'))}\n"
        f"*Booking:* {escape_md(order.get('booking_date'))} {escape_md(order.get('booking_time'))}\n"
        f"*Location:* {escape_md(location_map.get(order.get('location'), order.get('location')))}\n"
        f"*Seat:* {escape_md(seat_map.get(order.get('seat'), order.get('seat')))}\n"
        f"*Note:* {escape_md(order.get('note') or '-')}\n\n"
        f"*Items:*\n{cart_text}\n\n"
        f"*Total:* {total:,} so'm".replace(",", " ")
    )


def send_telegram_message(text):
    if not telegram_configured():
        return False, "telegram_not_configured"
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = {
        "chat_id": TELEGRAM_CHAT_ID,
        "text": text,
        "parse_mode": "MarkdownV2",
        "disable_web_page_preview": True,
    }
    body = json.dumps(payload).encode("utf-8")
    req = Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urlopen(req, timeout=8) as resp:
            status = getattr(resp, "status", 200)
            return 200 <= status < 300, None if 200 <= status < 300 else "telegram_failed"
    except URLError:
        return False, "telegram_unreachable"


@app.before_request
def sync_prefs():
    if "lang" not in session:
        session["lang"] = "uz"
    if "theme" not in session:
        session["theme"] = "day"


@app.route("/set-lang/<code>")
def set_lang(code):
    if code in ("uz", "ru", "en"):
        session["lang"] = code
    return redirect(request.referrer or url_for("index"))


@app.route("/set-theme/<name>")
def set_theme(name):
    if name in ("day", "night"):
        session["theme"] = name
    return redirect(request.referrer or url_for("index"))


@app.route("/")
def index():
    lang = get_lang()
    theme = get_theme()
    return render_template(
        "index.html",
        lang=lang,
        theme=theme,
        t=lambda k: t(lang, k),
    )


@app.route("/restoran_online")
def restoran_online():
    lang = get_lang()
    theme = get_theme()
    return render_template(
        "order.html",
        lang=lang,
        theme=theme,
        t=lambda k: t(lang, k),
        menu=MENU_CATEGORIES,
        categories=list(MENU_CATEGORIES.keys()),
    )


@app.route("/api/order", methods=["POST"])
def api_order():
    data = request.get_json(force=True, silent=True) or {}
    cart = data.get("cart", [])
    location = data.get("location")
    seat = data.get("seat")
    customer_name = str(data.get("customer_name", "")).strip()
    phone = str(data.get("phone", "")).strip()
    guests = int(data.get("guests", 0) or 0)
    booking_date = str(data.get("booking_date", "")).strip()
    booking_time = str(data.get("booking_time", "")).strip()
    note = str(data.get("note", "")).strip()

    if not cart:
        return jsonify({"ok": False, "error": "empty"}), 400
    if location not in ("indoor", "outdoor"):
        return jsonify({"ok": False, "error": "location"}), 400
    if seat not in ("table", "bar"):
        return jsonify({"ok": False, "error": "seat"}), 400
    if len(customer_name) < 2:
        return jsonify({"ok": False, "error": "name"}), 400
    if len(phone) < 7:
        return jsonify({"ok": False, "error": "phone"}), 400
    if guests < 1 or guests > 20:
        return jsonify({"ok": False, "error": "guests"}), 400
    if not booking_date or not booking_time:
        return jsonify({"ok": False, "error": "booking_time"}), 400
    if len(note) > 350:
        return jsonify({"ok": False, "error": "note"}), 400

    order = {
        "cart": cart,
        "location": location,
        "seat": seat,
        "customer_name": customer_name,
        "phone": phone,
        "guests": guests,
        "booking_date": booking_date,
        "booking_time": booking_time,
        "note": note,
    }
    session["last_order"] = order

    sent, tg_error = send_telegram_message(format_order_message(order))
    return jsonify(
        {
            "ok": True,
            "telegram_sent": bool(sent),
            "telegram_error": tg_error,
        }
    )


@app.route("/health")
def health():
    return jsonify({"ok": True, "service": "restoran-imron"})


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(debug=True, host="0.0.0.0", port=port)
