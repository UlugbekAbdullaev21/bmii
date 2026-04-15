from flask import Flask, request, jsonify, send_from_directory, render_template_string
import sqlite3
import os
from werkzeug.utils import secure_filename

app = Flask(__name__, static_folder='.', static_url_path='')

@app.after_request
def add_cors_headers(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, DELETE, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
    return response

UPLOAD_FOLDER = 'images/uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

def get_db_connection():
    conn = sqlite3.connect('database.db')
    conn.row_factory = sqlite3.Row
    return conn

@app.route('/')
def index():
    return app.send_static_file('index.html')

@app.route('/portfolio.html')
def portfolio():
    return app.send_static_file('portfolio.html')

@app.route('/admin')
def admin():
    return app.send_static_file('admin.html')

# API for Products
@app.route('/api/products', methods=['GET', 'POST'])
def api_products():
    if request.method == 'GET':
        conn = get_db_connection()
        products = conn.execute('SELECT * FROM products').fetchall()
        conn.close()
        return jsonify([dict(ix) for ix in products])
    elif request.method == 'POST':
        # Retrieve form data
        name = request.form.get('name')
        category = request.form.get('category')
        power = request.form.get('power', 0)
        price = request.form.get('price', 0)
        image = request.files.get('image')

        image_path = ''
        if image:
            filename = secure_filename(image.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            image.save(filepath)
            image_path = 'images/uploads/' + filename

        conn = get_db_connection()
        conn.execute('INSERT INTO products (name, category, power, price, image) VALUES (?, ?, ?, ?, ?)',
                     (name, category, power, price, image_path))
        conn.commit()
        conn.close()
        return jsonify({'status': 'success'})

@app.route('/api/products/<int:id>', methods=['DELETE'])
def api_delete_product(id):
    conn = get_db_connection()
    conn.execute('DELETE FROM products WHERE id = ?', (id,))
    conn.commit()
    conn.close()
    return jsonify({'status': 'success'})

# API for Projects
@app.route('/api/projects', methods=['GET', 'POST'])
def api_projects():
    if request.method == 'GET':
        conn = get_db_connection()
        projects = conn.execute('SELECT * FROM projects').fetchall()
        conn.close()
        return jsonify([dict(ix) for ix in projects])
    elif request.method == 'POST':
        title = request.form.get('title')
        category = request.form.get('category')
        power = request.form.get('power', 0)
        description = request.form.get('description', '')
        image = request.files.get('image')

        image_path = ''
        if image:
            filename = secure_filename(image.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            image.save(filepath)
            image_path = 'images/uploads/' + filename

        conn = get_db_connection()
        conn.execute('INSERT INTO projects (title, category, power, description, image) VALUES (?, ?, ?, ?, ?)',
                     (title, category, power, description, image_path))
        conn.commit()
        conn.close()
        return jsonify({'status': 'success'})

@app.route('/api/projects/<int:id>', methods=['DELETE'])
def api_delete_project(id):
    conn = get_db_connection()
    conn.execute('DELETE FROM projects WHERE id = ?', (id,))
    conn.commit()
    conn.close()
    return jsonify({'status': 'success'})

# ================= AI CHAT =====================
@app.route('/chat')
def chat_page():
    return app.send_static_file('chat.html')

@app.route('/api/chat', methods=['POST'])
def api_chat():
    data = request.get_json()
    user_msg = data.get('message', '').lower().strip()
    reply = get_solar_answer(user_msg)
    return jsonify({'reply': reply})

def get_solar_answer(msg):
    # Salomlashish
    if any(w in msg for w in ['salom', 'assalomu', 'hi', 'hello', 'hey']):
        return "Assalomu alaykum! 👋 Men **LUXON AI** yordamchisiman. Quyosh panellari, o'rnatish narxlari, energiya tejash va boshqa savollaringizga javob beraman. Nima so'rashingiz mumkin?"

    # Panel nima
    if any(w in msg for w in ['nima', 'qanday', 'tushuntir', 'nimaga', 'nechta']):
        if any(w in msg for w in ['quyosh panel', 'solar panel', 'fotovoltaik', 'panel nima']):
            return """**Quyosh paneli (Solar panel) nima?**

Quyosh paneli — quyosh nurini to'g'ridan-to'g'ri elektr energiyasiga aylantiruvchi qurilma. U fotovoltaik (PV) elementlardan tashkil topgan.

**Asosiy turlari:**
• **Monokristallin** — eng samarali (18–24%), uzoq umr (25+ yil), qimmatroq
• **Polikristallin** — o'rtacha samarali (15–18%), arzonroq
• **Yupqa plenka** — eng arzon, lekin kam samarali

**Qanday ishlaydi?**
Quyosh nuri ↔ fotovoltaik effekt ↔ to'g'ri tok (DC) ↔ inverter ↔ o'zgaruvchan tok (AC) ↔ uy elektr tarmog'i

LUXON assortimentida **Jinko, LONGi va Trina Solar** kabi dunyoning yetakchi brendlari mavjud! ☀️"""

    # Narx
    if any(w in msg for w in ['narx', 'pul', 'qancha turadi', 'necha so\'m', 'necha dollar', 'qimmat', 'arzon']):
        # Bazadan panellarni olamiz
        try:
            conn = get_db_connection()
            panels = conn.execute("SELECT name, price FROM products WHERE category = 'panel'").fetchall()
            conn.close()
            
            if panels:
                product_list = "\n".join([f"• **{p['name']}** — {p['price']:,} so'm".replace(',', ' ') for p in panels])
                reply = f"""**Bizning mahsulotlarimiz va narxlari:**

{product_list}

💡 **Eslatma:** Narxlar faqat panelning o'zi uchun ko'rsatilgan. To'liq tizim (inverter va montaj bilan) narxi quvvatga qarab farq qiladi:

| Tizim | Quvvat | Taxminiy narx |
|-------|--------|---------------|
| Kichik (Uy) | 3–5 kVt | 5,000–8,000 $ |
| O'rta (Uy/Biznes) | 5–10 kVt | 8,000–15,000 $ |
| Yirik (Biznes) | 10–50 kVt | 15,000–60,000 $ |

📞 Aniq narx va bepul maslahat uchun: **+998 (71) 200-00-00**"""
                return reply
        except Exception as e:
            print(f"Error fetching panels: {e}")

        return """**Quyosh panel tizimi narxlari (2024)**

💡 Narx tizim quvvatiga qarab farq qiladi:

| Tizim | Quvvat | Taxminiy narx |
|-------|--------|---------------|
| Kichik (Uy) | 3–5 kVt | 5,000–8,000 $ |
| O'rta (Uy/Biznes) | 5–10 kVt | 8,000–15,000 $ |
| Yirik (Biznes) | 10–50 kVt | 15,000–60,000 $ |

**Narxga nima kiradi?**
• Quyosh panellari
• Inverter
• Montaj konstruksiyasi
• Kabel va ulash jihozlari
• Professional o'rnatish xizmati

📞 Aniq narx olish uchun **+998 (71) 200-00-00** ga qo'ng'iroq qiling yoki **Loyihani Hisoblash** bo'limidan foydalaning!"""

    # Energiya miqdori
    if any(w in msg for w in ['kvt', 'kilovat', 'watt', 'energiya', 'elektr', 'qancha tok', 'qancha kuch']):
        return """**1 kVt quyosh paneli qancha elektr beradi?**

☀️ O'zbekiston sharoitida:
• 1 kVt panel kuniga o'rtacha **4–5 kVt·soat** energiya ishlab chiqaradi
• Oyda: **120–150 kVt·soat**
• Yilda: **1,400–1,700 kVt·soat**

**Misol:**
5 kVt tizim → oyda 600–750 kVt·soat → oylik to'lovni **80–90% kamaytiradi!**

**Muhim omillar:**
• Quyoshli kunlar soni (O'zbekistonda yiliga 300+ kun quyoshli)
• Panel qiyalik burchagi (30–35° optimal)
• Panel tozaligi
• Harorat (+25°C da maksimal samaradorlik)"""

    # Uy uchun qancha panel
    if any(w in msg for w in ['uy uchun', 'xonadon', 'kvta panel', 'nechta panel', 'qancha panel']):
        return """**Uy uchun qancha quyosh paneli kerak?**

Bu oylik elektr iste'molingizga bog'liq:

**Hisoblash formulasi:**
`Kerakli kVt = Oylik iste'mol (kVt·soat) ÷ 120`

**Tipik misollar:**
• 200 kVt·soat/oy → **2–3 kVt** tizim (6–8 panel)
• 400 kVt·soat/oy → **4–5 kVt** tizim (12–15 panel)
• 700 kVt·soat/oy → **6–8 kVt** tizim (18–24 panel)

💡 **Maslahat:** Bizning **Kalkulyator** bo'limidan aniq hisoblang — oylik to'lovingizni kiriting, optimal tizimni tavsiya qilamiz!

🏠 O'rtacha O'zbek xonadoni uchun **4–6 kVt** tizim ideal hisoblanadi."""

    # Montaj va o'rnatish
    if any(w in msg for w in ['montaj', 'o\'rnatish', 'o\'rnatiladi', 'qachon', 'qancha vaqt', 'necha kun']):
        return """**Montaj jarayoni va muddatlari**

⏱️ **O'rtacha muddatlar:**
• Kichik tizim (3–5 kVt): **1–2 kun**
• O'rta tizim (5–15 kVt): **2–3 kun**
• Yirik tizim (15+ kVt): **3–7 kun**

**Montaj bosqichlari:**
1. 📐 Ob'ektni ko'rik qilish va loyihalash
2. 🔩 Konstruksiyani o'rnatish
3. ☀️ Panellarni mahkamlash
4. ⚡ Kabellarni ulash
5. 🔌 Inverni sozlash va ishga tushirish
6. ✅ Sinov va nazorat

**LUXON kafolatlari:**
• Professional sertifikatlangan ustalar
• Barcha materiallar sifat nazoratidan o'tgan
• O'rnatishdagi har qanday muammo uchun javobgarlik bizdа"""

    # Kafolat
    if any(w in msg for w in ['kafolat', 'garanti', 'yil', 'xizmat muddati', 'qancha yil']):
        return """**Kafolat va xizmat muddati**

🛡️ **LUXON kafolatlari:**

| Mahsulot | Kafolat muddati |
|----------|-----------------|
| Quyosh panellari | **25 yil** samaradorlik kafolati |
| Inverter | **5–10 yil** |
| Montaj ishlari | **2 yil** |
| Konstruksiya | **10 yil** |

**25 yillik panel kafolati nima degani?**
• 10 yildan keyin: minimal 90% quvvat saqlanishi
• 25 yildan keyin: minimal 80% quvvat saqlanishi

**Texnik xizmat:**
• Yiliga 2 marta professional tozalash tavsiya etiladi
• Monitoring tizimi orqali uzoqdan nazorat
• 24/7 texnik qo'llab-quvvatlash"""

    # Qish va bulutli havo
    if any(w in msg for w in ['qish', 'bulut', 'yomg\'ir', 'sovuq', 'kuz', 'qor']):
        return """**Quyosh panellari qish va bulutli havoda ishlaydi?**

✅ **Ha, ishlaydi!** Lekin samaradorlik farq qiladi:

☀️ **Yozda:** 100% samaradorlik
🌥️ **Bulutli kunda:** 20–50% samaradorlik
❄️ **Qishda:** 40–70% samaradorlik (quyosh past bo'lsa ham ishlaydi)

**Muhim faktlar:**
• Panellar issiqlikda emas, **yorug'likda** ishlaydi
• Sovuq havo aslida samaradorlikni biroz **oshiradi** (+25°C optimal)
• Qor tushsa panelni tozalash yetarli
• O'zbekistonda qish ham nisbatan quyoshli (yiliga 300+ quyoshli kun)

**Xulosa:** Yil davomida o'rtacha hisoblash natijasi yaxshi bo'ladi!"""

    # Sarmoya qaytimi (ROI)
    if any(w in msg for w in ['sarmoya', 'roi', 'qoplanadi', 'foydali', 'tejash', 'qachon qoplanadi', 'foyda']):
        return """**Quyosh panelidan sarmoya qachon qoplanadi?**

📊 **O'zbek sharoitida taxminiy hisob:**

Misol: **5 kVt tizim** (~8,500 $)
• Oylik tejash: ~200,000–350,000 so'm
• Yillik tejash: ~2,400,000–4,200,000 so'm
• **Sarmoya muddati: 4–7 yil**
• Panel ömri: 25+ yil → **18+ yil sof foyda!**

**Qo'shimcha afzalliklar:**
• Elektr narxining ko'tarilishidan himoya
• Uyning bozor qiymatini oshiradi
• Davlat subsidiyalari mavjud (ma'lumot uchun bog'laning)
• Ekologiya — CO₂ kamayishi

💰 **Aniq hisob uchun** saytimizning **"Loyihani Hisoblash"** bo'limiga o'ting — oylik to'lovingizni kiriting!"""

    # Inverter
    if any(w in msg for w in ['inverter', 'konverter', 'tok o\'zgartiruvchi']):
        return """**Inverter nima va u nimaga kerak?**

🔌 **Inverter** — quyosh paneli ishlab chiqargan **to'g'ri tok (DC)** ni uy jihozlari uchun **o'zgaruvchan tok (AC)** ga aylantiruvchi qurilma.

**Inverter turlari:**

🏠 **String inverter (Zanjir)**
• Arzon, ishonchli
• Kichik va o'rta tizimlar uchun ideal

📦 **Mikro-inverter**
• Har bir panel uchun alohida
• Soya tushgan panellar ta'sir qilmaydi
• Biroz qimmatroq

🔋 **Gibrid inverter**
• Akkumulyator bilan ishlaydi
• Elektr uzilishida ham tizim ishlaydi

**LUXON assortimentida** barcha turdagi inverterlar mavjud. Texnik maslahat uchun mutaxassislarimizga murojaat qiling!"""

    # Akkomulator, batareya
    if any(w in msg for w in ['akkumulator', 'batareya', 'battery', 'saqlash', 'kech', 'tun']):
        return """**Quyosh tizimiga akkumulyator kerakmi?**

🔋 **Akkumulyator** (batareya) — kun davomida ishlab chiqarilgan energiyani saqlaydi.

**Kerakmi?**
• **Setka bilan bog'liq tizimda** (net-metering): akkumulator = ixtiyoriy
  → Keraksiz elektr tarmoqqa uzatiladi, hisob yoziladi
• **Avtonomiya va uzilish ko'p bo'lsa**: akkumulyator = KERAK

**Afzalliklari:**
• Kechasi ham quyosh energiyasidan foydalanish
• Elektr uzilishida himoya
• "Toza" energiyadan 24/7 foydalanish

**Narxi:** 1 kVt·soat Li-ion akkumulyator ~500–800 $

O'zbekistonda hozirda **setka bilan ishlovchi tizimlar** ko'proq qo'llaniladi — akkumulyatorsiz ham juda samarali!"""

    # Texnik xizmat, parvarishlash
    if any(w in msg for w in ['texnik', 'tozalash', 'parvarish', 'ta\'mir', 'xizmat']):
        return """**Quyosh panelini parvarishlash**

🧹 **Quyosh panellari juda kam xizmat talab qiladi!**

**Asosiy parvarishlash:**
• Yiliga 2–4 marta tozalash (chang, barglar)
• Har yili texnik ko'rik (ixtiyoriy)
• Monitoring tizimini kuzatib borish

**Tozalash usuli:**
1. Iliq suv va yumshoq mato
2. Abraziv materiallar ishlatmang
3. Erta tongda yoki kech kechqurun tozalang (issiq panelga sovuq suv → zarur)

**LUXON texnik xizmati:**
• Yiliga 2 marta majburiy texnik ko'rik (kafolat doirasida)
• Monitoring tizimi — samaradorlikni onlayn kuzatish
• 24/7 qo'llab-quvvatlash hotline"""

    # Aloqa / Bog'lanish
    if any(w in msg for w in ['telefon', 'aloqa', 'bog\'lanish', 'manzil', 'ofis']):
        return """**LUXON bilan bog\'lanish**

📞 **Telefon:** +998 (71) 200-00-00
📧 **Email:** info@luxon.uz
📍 **Manzil:** Toshkent sh., Yunusobod tumani, A.Temur ko'chasi, 129B
💬 **Telegram:** @NurEnergy_bot

⏰ **Ish vaqti:** Dushanba–Juma, 09:00–18:00

Mutaxassislarimiz sizga bepul maslahat berishadi va saytga borib ob'ektni ko'rib chiqishadi!"""

    # Rahmat/xayr
    if any(w in msg for w in ['rahmat', 'sog\'bol', 'xayr', 'thanks', 'yaxshi', 'tushundim', 'tushunarli']):
        return "Marhamat! 😊 Yana bo'lsa savolingiz saql qolaversin — men doim bu yerdaman. LUXON bilan kelajak energiyangiz xavfsiz qo'llarda! ☀️"

    # Umumiy javob
    return f"""Bu savol bo'yicha qo'shimcha ma'lumot olish uchun LUXON mutaxassislarimizga murojaat qiling:

📞 **+998 (71) 200-00-00**
📧 **info@luxon.uz**
💬 **Telegram:** @NurEnergy_bot

Men quyosh panellari bo'yicha quyidagi mavzularda yordam bera olaman:
• Panel narxlari va turlari
• Energiya hisob-kitobi
• Montaj jarayoni
• Kafolat va xizmat
• Sarmoya qaytimi (ROI)
• Qishda ishlash samaradorligi
• Aksessuarlar va inverterlar

Iltimos, aniqroq savol bering — yordam berishga tayyorman! ☀️"""

if __name__ == '__main__':
    app.run(debug=True, port=5000)

