# -*- coding: utf-8 -*-
"""10 ta element har bir kategoriya uchun — nomlar 3 tilda."""

def item(uid, uz, ru, en, price):
    return {
        "id": uid,
        "name": {"uz": uz, "ru": ru, "en": en},
        "price": price,
    }


MENU_CATEGORIES = {
    "turkish": {
        "key": "cat_turkish",
        "icon": "🥘",
        "items": [
            item("t1", "Adana kabob", "Адана кебаб", "Adana kebab", 85000),
            item("t2", "Urfa kabob", "Урфа кебаб", "Urfa kebab", 82000),
            item("t3", "Iskender kabob", "Искендер кебаб", "Iskender kebab", 95000),
            item("t4", "Lahmachun", "Лахмаджун", "Lahmacun", 45000),
            item("t5", "Pide (go'shtli)", "Пиде с мясом", "Pide with meat", 55000),
            item("t6", "Manti", "Манты", "Manti", 48000),
            item("t7", "Dolma", "Долма", "Dolma", 52000),
            item("t8", "Imam bayildi", "Имам баялды", "Imam bayildi", 42000),
            item("t9", "Kuzu tandir", "Баранина тандыр", "Lamb tandoori", 120000),
            item("t10", "Balik izgara", "Рыба на гриле", "Grilled fish", 98000),
        ],
    },
    "sweets": {
        "key": "cat_sweets",
        "icon": "🍰",
        "items": [
            item("s1", "Baklava", "Пахлава", "Baklava", 35000),
            item("s2", "Kunefe", "Кюнефе", "Kunefe", 55000),
            item("s3", "Sutlach", "Сютляч", "Sütlaç", 28000),
            item("s4", "Kazandibi", "Казандиби", "Kazandibi", 32000),
            item("s5", "Lokum", "Рахат-лукум", "Turkish delight", 25000),
            item("s6", "Revani", "Ревани", "Revani", 30000),
            item("s7", "Tavuk gögsü", "Тавук гёгсю", "Tavuk göğsü", 38000),
            item("s8", "Helva", "Халва", "Halva", 22000),
            item("s9", "Ashura", "Ашура", "Ashure", 26000),
            item("s10", "Dondurma", "Марашское мороженое", "Maraş ice cream", 40000),
        ],
    },
    "drinks": {
        "key": "cat_drinks",
        "icon": "🥤",
        "items": [
            item("d1", "Tarhun sharbati", "Тархун", "Tarragon juice", 15000),
            item("d2", "Olma sharbati", "Яблочный сок", "Apple juice", 14000),
            item("d3", "Anor sharbati", "Гранатовый сок", "Pomegranate juice", 18000),
            item("d4", "Uzum sharbati", "Виноградный сок", "Grape juice", 16000),
            item("d5", "Limon choyi (issiq)", "Горячий лимонный чай", "Hot lemon tea", 12000),
            item("d6", "Ayran", "Айран", "Ayran", 10000),
            item("d7", "Salep", "Салеп", "Salep", 20000),
            item("d8", "Turk qahvasi", "Турецкий кофе", "Turkish coffee", 18000),
            item("d9", "Mineral suv", "Минеральная вода", "Mineral water", 8000),
            item("d10", "Limonad", "Лимонад", "Lemonade", 13000),
        ],
    },
    "salads": {
        "key": "cat_salads",
        "icon": "🥗",
        "items": [
            item("a1", "Choban salat", "Чобан салат", "Çoban salatası", 28000),
            item("a2", "Gretsiya salati", "Греческий салат", "Greek salad", 35000),
            item("a3", "Sezar salat", "Цезарь", "Caesar salad", 42000),
            item("a4", "Rukkola va parmezan", "Руккола с пармезаном", "Arugula & parmesan", 38000),
            item("a5", "Pomidor-bodring salat", "Овощной салат", "Tomato cucumber salad", 22000),
            item("a6", "Falafel salat", "Салат с фалафелем", "Falafel salad", 45000),
            item("a7", "Kinoa salat", "Салат с киноа", "Quinoa salad", 48000),
            item("a8", "Ton balig'i salat", "Салат с тунцом", "Tuna salad", 52000),
            item("a9", "Yalpizli salat", "Салат с мятой", "Mint salad", 26000),
            item("a10", "Turk mezze assorti", "Ассорти мезze", "Turkish mezze platter", 65000),
        ],
    },
}
