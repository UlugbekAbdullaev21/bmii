import sqlite3

def seed():
    conn = sqlite3.connect('database.db')
    c = conn.cursor()
    
    # Old products
    products = [
        ("Jinko Solar Tiger Neo", "panel", 545, 2100000, "images/jinko.png"),
        ("LONGi Solar Hi-MO 6", "panel", 575, 2450000, "images/longi.png"),
        ("Trina Solar Vertex S", "panel", 430, 1950000, "images/trina-solar.png"),
        ("Huawei SUN2000 Inverter", "inverter", 10, 15200000, "images/huawei.png"),
        ("Growatt MOD Inverter", "inverter", 10, 12800000, "images/1.jpg"),
        ("Fronius Symo Inverter", "inverter", 10, 18500000, "images/3.jpg"),
        ("Tomga O'rnatish Tizimi (Alyumin)", "accessory", 0, 1800000, "images/ugolnik.jpg"),
        ("MC4 Konnektor To'plami (10 juft)", "accessory", 0, 150000, "images/mc4.jpg"),
        ("Quyosh Kabeli (6mm, 100m)", "accessory", 0, 1100000, "images/kabel.jpg") # Adding this as an accessory, separate from builder static ones
    ]
    
    for p in products:
        c.execute('INSERT INTO products (name, category, power, price, image) VALUES (?, ?, ?, ?, ?)', p)
        
    projects = [
        ("Xususiy Xonadon", "xonadon", 10, "10 kVt, LONGi Solar", "images/project-1.jpg"),
        ("Ishlab Chiqarish Korxonasi", "biznes", 100, "100 kVt, Jinko Solar", "images/project-2.jpg"),
        ("Fermer Xo'jaligi", "ferma", 50, "50 kVt, Trina Solar", "images/project-3.jpg"),
        ("Mehmonxona", "biznes", 75, "75 kVt, Trina Solar", "images/project-1.jpg"),
        ("Kottejlar Shaharchasi", "xonadon", 15, "15 kVt, LONGi Solar", "images/project-1.jpg"),
        ("Issiqxona Kompleksi", "ferma", 150, "150 kVt, Jinko Solar", "images/project-1.jpg")
    ]
    
    for p in projects:
        c.execute('INSERT INTO projects (title, category, power, description, image) VALUES (?, ?, ?, ?, ?)', p)
        
    conn.commit()
    conn.close()
    print("Database seeded!")

if __name__ == '__main__':
    seed()
