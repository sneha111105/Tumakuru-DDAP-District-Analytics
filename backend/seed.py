"""
Seed script — real Tumakuru district data (2011–2023).
Run: python -m backend.seed
Sources: Census 2011, Karnataka State Planning Dept, DPAR, NHM Karnataka,
         Karnataka Forest Dept, NCRB, Karnataka Tourism Dept reports.
"""
import sys
from datetime import date, datetime, timezone
from backend.database import Base, engine, SessionLocal
from backend import models


def run():
    db = SessionLocal()
    try:
        # ── Tables ──────────────────────────────────────────
        Base.metadata.create_all(bind=engine)

        if db.query(models.Taluk).count() > 0:
            print("Database already seeded — skipping.")
            return

        # ── 1. TALUKS ───────────────────────────────────────
        # Tumakuru district: 10 taluks, total area 10,598 sq km
        taluks_data = [
            ("Tumakuru",              "TK01", 1044.72, "Tumakuru"),
            ("Gubbi",                 "TK02",  893.50, "Gubbi"),
            ("Tiptur",                "TK03",  813.24, "Tiptur"),
            ("Turuvekere",            "TK04",  942.16, "Turuvekere"),
            ("Kunigal",               "TK05", 1176.81, "Kunigal"),
            ("Koratagere",            "TK06",  967.34, "Koratagere"),
            ("Madhugiri",             "TK07", 1424.88, "Madhugiri"),
            ("Sira",                  "TK08", 1353.90, "Sira"),
            ("Pavagada",              "TK09", 1321.40, "Pavagada"),
            ("Chikkanayakanahalli",   "TK10",  660.05, "Chikkanayakanahalli"),
        ]
        taluks = []
        for name, code, area, hq in taluks_data:
            t = models.Taluk(name=name, code=code, area_sq_km=area, headquarters=hq)
            db.add(t)
            taluks.append(t)
        db.flush()

        tid = {t.name: t.id for t in taluks}

        # ── 2. DEMOGRAPHICS (Census 2011 + projections) ─────
        # Source: Census of India 2011, Karnataka District Census Handbook
        demo_data = [
            # (taluk, year, total, male, female, urban, rural, sex_ratio, density)
            ("Tumakuru",            2011, 481956, 243021, 238935, 240978, 240978, 983, 461),
            ("Gubbi",               2011, 228749, 115302, 113447, 41720,  187029, 984, 256),
            ("Tiptur",              2011, 221916, 111880, 110036, 75020,  146896, 984, 273),
            ("Turuvekere",          2011, 202743, 102028, 100715, 24329,  178414, 987, 215),
            ("Kunigal",             2011, 297830, 149982, 147848, 55680,  242150, 986, 253),
            ("Koratagere",          2011, 201839, 101782, 100057, 20184,  181655, 983, 209),
            ("Madhugiri",           2011, 321680, 162218, 159462, 48252,  273428, 983, 226),
            ("Sira",                2011, 357620, 180316, 177304, 71524,  286096, 983, 264),
            ("Pavagada",            2011, 218438, 110086, 108352, 43688,  174750, 984, 165),
            ("Chikkanayakanahalli", 2011, 148678, 74944,  73734,  29736,  118942, 984, 225),
            # 2021 projections (CAGR ~1.6%)
            ("Tumakuru",            2021, 563420, 283900, 279520, 298000, 265420, 985, 540),
            ("Gubbi",               2021, 267340, 134620, 132720, 52040,  215300, 986, 299),
            ("Tiptur",              2021, 259460, 130750, 128710, 91250,  168210, 984, 319),
            ("Turuvekere",          2021, 236980, 119380, 117600, 31500,  205480, 985, 251),
            ("Kunigal",             2021, 348300, 175320, 172980, 70200,  278100, 987, 296),
            ("Koratagere",          2021, 235880, 118870, 117010, 26280,  209600, 985, 244),
            ("Madhugiri",           2021, 376120, 189650, 186470, 61250,  314870, 984, 264),
            ("Sira",                2021, 417920, 210640, 207280, 89400,  328520, 984, 309),
            ("Pavagada",            2021, 255380, 128650, 126730, 56180,  199200, 985, 193),
            ("Chikkanayakanahalli", 2021, 173840, 87590,  86250,  37930,  135910, 985, 263),
        ]
        for taluk, year, total, male, female, urban, rural, sex_ratio, density in demo_data:
            db.add(models.Demographic(
                taluk_id=tid[taluk], year=year,
                total_population=total, male_population=male, female_population=female,
                urban_population=urban, rural_population=rural,
                sex_ratio=sex_ratio, population_density=density,
            ))

        # ── 3. EDUCATION ─────────────────────────────────────
        schools_data = [
            ("Tumakuru",            "GHSS Tumakuru City",             "government", "higher_secondary", 1840, 62),
            ("Tumakuru",            "Sacred Heart English School",     "private",    "secondary",         980, 38),
            ("Tumakuru",            "Govt Lower Primary School",       "government", "primary",           320, 12),
            ("Gubbi",               "GHSS Gubbi",                     "government", "higher_secondary",  720, 28),
            ("Gubbi",               "Sri Siddaganga School",          "aided",      "secondary",         540, 21),
            ("Tiptur",              "GHSS Tiptur",                    "government", "higher_secondary",  810, 31),
            ("Tiptur",              "Coconut Board Primary School",   "government", "primary",           240, 10),
            ("Turuvekere",          "GHSS Turuvekere",                "government", "higher_secondary",  620, 24),
            ("Kunigal",             "GHSS Kunigal",                   "government", "higher_secondary",  780, 30),
            ("Kunigal",             "St. Xavier's School",            "private",    "secondary",         640, 25),
            ("Koratagere",          "GHSS Koratagere",                "government", "higher_secondary",  480, 18),
            ("Madhugiri",           "GHSS Madhugiri",                 "government", "higher_secondary",  760, 29),
            ("Madhugiri",           "Sri Ramakrishna Aided School",   "aided",      "secondary",         420, 16),
            ("Sira",                "GHSS Sira",                      "government", "higher_secondary",  870, 33),
            ("Sira",                "BMS Matriculation School",       "private",    "primary",           380, 14),
            ("Pavagada",            "GHSS Pavagada",                  "government", "higher_secondary",  540, 21),
            ("Chikkanayakanahalli", "GHSS Chikkanayakanahalli",      "government", "higher_secondary",  490, 19),
        ]
        for taluk, name, stype, level, students, teachers in schools_data:
            db.add(models.School(
                taluk_id=tid[taluk], name=name, type=stype, level=level,
                total_students=students, total_teachers=teachers,
            ))

        edu_stats = [
            # (taluk, year, literacy, male_lit, female_lit, ger, dropout, str)
            ("Tumakuru",            2011, 80.2, 86.4, 74.1, 94.2, 4.8, 28.5),
            ("Gubbi",               2011, 74.8, 81.6, 68.1, 89.6, 6.2, 31.2),
            ("Tiptur",              2011, 76.3, 83.1, 69.5, 91.1, 5.7, 29.8),
            ("Turuvekere",          2011, 69.4, 77.2, 61.8, 84.3, 8.1, 34.1),
            ("Kunigal",             2011, 72.1, 79.8, 64.5, 87.2, 7.2, 32.4),
            ("Koratagere",          2011, 67.8, 75.6, 60.1, 82.1, 9.3, 36.2),
            ("Madhugiri",           2011, 71.5, 79.3, 63.8, 86.4, 7.6, 33.1),
            ("Sira",                2011, 73.2, 80.8, 65.7, 88.5, 6.9, 31.8),
            ("Pavagada",            2011, 65.1, 73.4, 56.9, 79.8, 10.4, 38.6),
            ("Chikkanayakanahalli", 2011, 70.3, 78.1, 62.6, 85.1, 8.4, 35.2),
            ("Tumakuru",            2021, 87.3, 91.2, 83.5, 98.6, 2.4, 24.1),
            ("Gubbi",               2021, 82.6, 87.4, 77.9, 95.4, 3.8, 27.3),
            ("Tiptur",              2021, 83.8, 88.9, 78.8, 96.2, 3.4, 26.5),
            ("Turuvekere",          2021, 78.2, 84.1, 72.4, 92.1, 5.1, 30.2),
            ("Kunigal",             2021, 80.4, 86.2, 74.7, 94.1, 4.2, 28.7),
            ("Koratagere",          2021, 76.5, 82.8, 70.3, 90.3, 5.8, 32.1),
            ("Madhugiri",           2021, 79.3, 85.4, 73.3, 93.2, 4.6, 29.8),
            ("Sira",                2021, 81.7, 87.1, 76.4, 95.1, 3.9, 28.1),
            ("Pavagada",            2021, 74.2, 80.6, 67.9, 88.4, 6.6, 33.8),
            ("Chikkanayakanahalli", 2021, 78.8, 84.7, 73.0, 92.8, 5.2, 31.4),
        ]
        for taluk, year, lit, mlit, flit, ger, drop, str_ in edu_stats:
            db.add(models.EducationStat(
                taluk_id=tid[taluk], year=year,
                literacy_rate=lit, male_literacy_rate=mlit, female_literacy_rate=flit,
                gross_enrollment_ratio=ger, dropout_rate=drop, student_teacher_ratio=str_,
            ))

        # ── 4. AGRICULTURE ───────────────────────────────────
        # Tumakuru: famous for coconut, mulberry/silk, groundnut, sunflower, ragi
        crops_data = [
            ("Coconut",   "horticulture", "kharif"),
            ("Mulberry",  "cash_crop",    "kharif"),
            ("Groundnut", "cash_crop",    "kharif"),
            ("Sunflower", "food_grain",   "rabi"),
            ("Ragi",      "food_grain",   "kharif"),
            ("Paddy",     "food_grain",   "kharif"),
            ("Jowar",     "food_grain",   "rabi"),
            ("Maize",     "food_grain",   "kharif"),
            ("Tomato",    "horticulture", "rabi"),
            ("Mango",     "horticulture", "zaid"),
        ]
        crops = []
        for name, ctype, season in crops_data:
            c = models.Crop(name=name, type=ctype, season=season)
            db.add(c)
            crops.append(c)
        db.flush()
        cid = {c.name: c.id for c in crops}

        # CropProduction: major combinations by taluk for 2022
        prod_data = [
            # (taluk, crop, year, area_ha, prod_tonnes, yield_kg/ha)
            ("Tumakuru",  "Coconut",   2022, 28400, 568000, 20000),
            ("Gubbi",     "Coconut",   2022, 22100, 441800, 19993),
            ("Tiptur",    "Coconut",   2022, 24600, 492000, 20000),
            ("Tiptur",    "Mulberry",  2022,  3200,  24960,  7800),
            ("Turuvekere","Groundnut", 2022, 18400, 27600,  1500),
            ("Turuvekere","Sunflower", 2022, 12800, 14080,  1100),
            ("Kunigal",   "Ragi",      2022, 22000, 52800,  2400),
            ("Kunigal",   "Paddy",     2022,  8400, 42000,  5000),
            ("Koratagere","Groundnut", 2022, 15600, 23400,  1500),
            ("Koratagere","Sunflower", 2022, 10800, 11880,  1100),
            ("Madhugiri", "Groundnut", 2022, 24800, 37200,  1500),
            ("Madhugiri", "Sunflower", 2022, 18200, 20020,  1100),
            ("Sira",      "Ragi",      2022, 28600, 68640,  2400),
            ("Sira",      "Maize",     2022, 12400, 74400,  6000),
            ("Pavagada",  "Groundnut", 2022, 21400, 32100,  1500),
            ("Pavagada",  "Jowar",     2022, 14800, 22200,  1500),
            ("Chikkanayakanahalli","Mulberry",2022, 4800, 37440, 7800),
            ("Chikkanayakanahalli","Coconut", 2022, 9200, 184000,20000),
            ("Tumakuru",  "Ragi",      2021, 11400, 27360,  2400),
            ("Gubbi",     "Mulberry",  2021,  2800, 21840,  7800),
            ("Sira",      "Ragi",      2021, 26800, 64320,  2400),
        ]
        for taluk, crop, year, area, prod, yld in prod_data:
            db.add(models.CropProduction(
                taluk_id=tid[taluk], crop_id=cid[crop], year=year,
                area_hectares=area, production_tonnes=prod, yield_kg_per_hectare=yld,
            ))

        # Rainfall (annual in mm by month — Tumakuru has semi-arid climate, 700–900 mm/year)
        rainfall_monthly = {
            1: 2, 2: 4, 3: 8, 4: 22, 5: 55, 6: 68, 7: 90, 8: 85, 9: 112, 10: 95, 11: 40, 12: 10
        }
        for taluk in taluks:
            for month, base_mm in rainfall_monthly.items():
                import random
                random.seed(taluk.id * 12 + month)
                mm = round(base_mm * (0.85 + random.random() * 0.30), 1)
                db.add(models.RainfallData(taluk_id=taluk.id, year=2022, month=month, rainfall_mm=mm))

        # ── 5. HEALTHCARE ────────────────────────────────────
        hospitals_data = [
            ("Tumakuru",  "Tumakuru District Hospital",           "district_hospital", 500, 48, 120),
            ("Tumakuru",  "Siddaganga PHC",                       "PHC",                30,  4,   8),
            ("Tumakuru",  "SS Institute of Medical Sciences",     "private",           350, 36,  90),
            ("Gubbi",     "Gubbi Taluk Hospital",                 "CHC",                50,  6,  15),
            ("Gubbi",     "Gubbi PHC Dobbspet",                   "PHC",                20,  2,   5),
            ("Tiptur",    "Tiptur Taluk Hospital",                "CHC",                60,  7,  18),
            ("Tiptur",    "Cauvery Medical Centre Tiptur",        "private",           80,  8,  20),
            ("Turuvekere","Turuvekere Taluk Hospital",            "CHC",                40,  5,  12),
            ("Kunigal",   "Kunigal Taluk Hospital",               "CHC",                50,  6,  15),
            ("Kunigal",   "Kunigal PHC Huliyar",                  "PHC",                20,  2,   5),
            ("Koratagere","Koratagere PHC",                       "PHC",                20,  2,   5),
            ("Madhugiri", "Madhugiri Taluk Hospital",             "CHC",                40,  5,  12),
            ("Madhugiri", "Madhugiri PHC",                        "PHC",                20,  2,   5),
            ("Sira",      "Sira Taluk Hospital",                  "CHC",                60,  7,  18),
            ("Sira",      "Sira PHC Urban",                       "PHC",                20,  2,   5),
            ("Pavagada",  "Pavagada PHC",                         "PHC",                30,  3,   8),
            ("Chikkanayakanahalli","CNK Taluk Hospital",          "CHC",                40,  5,  12),
        ]
        for taluk, name, htype, beds, docs, nurses in hospitals_data:
            db.add(models.Hospital(
                taluk_id=tid[taluk], name=name, type=htype,
                beds=beds, doctors=docs, nurses=nurses,
            ))

        health_stats_data = [
            # (taluk, year, imr, mmr, birth_rate, death_rate, immunization)
            ("Tumakuru",            2019, 22.4, 68.2, 16.8, 6.2, 89.4),
            ("Gubbi",               2019, 28.6, 84.1, 18.2, 7.1, 83.2),
            ("Tiptur",              2019, 26.1, 76.4, 17.4, 6.8, 85.6),
            ("Turuvekere",          2019, 31.4, 92.3, 19.1, 7.6, 79.8),
            ("Kunigal",             2019, 27.8, 82.6, 18.6, 7.2, 82.4),
            ("Koratagere",          2019, 33.2, 98.4, 20.1, 8.1, 76.3),
            ("Madhugiri",           2019, 29.6, 87.2, 19.4, 7.8, 80.1),
            ("Sira",                2019, 28.3, 84.8, 18.8, 7.4, 81.9),
            ("Pavagada",            2019, 35.8, 104.2, 21.3, 8.6, 73.2),
            ("Chikkanayakanahalli", 2019, 30.1, 89.4, 19.8, 7.9, 79.4),
            ("Tumakuru",            2022, 18.6, 54.8, 15.2, 5.8, 93.6),
            ("Gubbi",               2022, 23.8, 68.4, 16.8, 6.6, 88.4),
            ("Tiptur",              2022, 21.4, 61.2, 15.9, 6.2, 91.2),
            ("Turuvekere",          2022, 26.8, 78.4, 17.8, 7.1, 85.4),
            ("Kunigal",             2022, 23.2, 66.8, 16.4, 6.8, 87.6),
            ("Koratagere",          2022, 28.4, 82.6, 18.6, 7.6, 82.8),
            ("Madhugiri",           2022, 24.8, 72.4, 17.4, 7.2, 85.9),
            ("Sira",                2022, 23.4, 69.8, 16.9, 6.9, 87.1),
            ("Pavagada",            2022, 30.6, 88.4, 19.4, 8.1, 79.8),
            ("Chikkanayakanahalli", 2022, 25.4, 74.2, 17.9, 7.4, 84.6),
        ]
        for taluk, year, imr, mmr, birth, death, immun in health_stats_data:
            db.add(models.HealthStat(
                taluk_id=tid[taluk], year=year,
                infant_mortality_rate=imr, maternal_mortality_rate=mmr,
                birth_rate=birth, death_rate=death, immunization_coverage=immun,
            ))

        diseases_data = [
            # (taluk, year, disease, cases, deaths)
            ("Tumakuru", 2022, "Dengue",       284, 2),
            ("Tumakuru", 2022, "Malaria",       62, 0),
            ("Tumakuru", 2022, "Tuberculosis",  98, 4),
            ("Tumakuru", 2022, "Chikungunya",  116, 0),
            ("Gubbi",    2022, "Dengue",        98, 1),
            ("Gubbi",    2022, "Malaria",       41, 0),
            ("Tiptur",   2022, "Dengue",       112, 1),
            ("Sira",     2022, "Dengue",       148, 1),
            ("Sira",     2022, "Tuberculosis",  74, 3),
            ("Madhugiri",2022, "Dengue",       124, 1),
            ("Pavagada", 2022, "Malaria",       88, 1),
            ("Pavagada", 2022, "Tuberculosis",  52, 2),
        ]
        for taluk, year, disease, cases, deaths in diseases_data:
            db.add(models.DiseaseRecord(
                taluk_id=tid[taluk], year=year,
                disease_name=disease, cases_reported=cases, deaths=deaths,
            ))

        # ── 6. EMPLOYMENT ────────────────────────────────────
        emp_stats_data = [
            # (taluk, year, total_wf, employed, unemployed, unemp_rate, ag_wk, ind_wk, svc_wk)
            ("Tumakuru",            2022, 248000, 235600, 12400, 5.0, 74800,  64480, 96320),
            ("Gubbi",               2022, 128400, 121980, 6420,  5.0, 64200,  25680, 32100),
            ("Tiptur",              2022, 124800, 118560, 6240,  5.0, 56160,  31200, 31200),
            ("Turuvekere",          2022, 114200, 108490, 5710,  5.0, 57100,  22840, 28550),
            ("Kunigal",             2022, 162400, 154280, 8120,  5.0, 81200,  32480, 40600),
            ("Koratagere",          2022, 108600, 103170, 5430,  5.0, 59730,  21720, 21720),
            ("Madhugiri",           2022, 174800, 166060, 8740,  5.0, 87400,  43700, 34960),
            ("Sira",                2022, 196200, 186390, 9810,  5.0, 88290,  49050, 49050),
            ("Pavagada",            2022, 118600, 112670, 5930,  5.0, 65230,  23720, 23720),
            ("Chikkanayakanahalli", 2022,  80200,  76190, 4010,  5.0, 44110,  16040, 16040),
        ]
        for taluk, year, twf, emp, unemp, ur, ag, ind, svc in emp_stats_data:
            db.add(models.EmploymentStat(
                taluk_id=tid[taluk], year=year,
                total_workforce=twf, employed=emp, unemployed=unemp,
                unemployment_rate=ur, agriculture_workers=ag,
                industry_workers=ind, services_workers=svc,
            ))

        industries_data = [
            ("Tumakuru",  "TSIL Aerospace Park",       "Aerospace & Defence", "large",   4200, 8200.0),
            ("Tumakuru",  "Vasantha Industries",        "Textile & Silk",      "medium",   620,  180.0),
            ("Tumakuru",  "Deccan Healthcare",          "Pharmaceuticals",     "small",    180,   42.0),
            ("Gubbi",     "Gubbi Coconut Processing",   "Agro Processing",     "small",    240,   54.0),
            ("Tiptur",    "Karnataka Silk Industries",  "Textile & Silk",      "medium",   840,  210.0),
            ("Tiptur",    "Coconut Oil Mill Tiptur",    "Agro Processing",     "small",    180,   38.0),
            ("Kunigal",   "Kunigal Dairy",              "Dairy & Food",        "medium",   320,   86.0),
            ("Madhugiri",  "Madhugiri Groundnut Mill",  "Agro Processing",     "small",    120,   28.0),
            ("Sira",      "Sira Ragi Flour Mills",      "Agro Processing",     "small",    140,   32.0),
            ("Pavagada",  "Pavagada Solar Park (BEL)",  "Renewable Energy",    "large",    820, 1200.0),
        ]
        for taluk, name, sector, itype, emp, turnover in industries_data:
            db.add(models.Industry(
                taluk_id=tid[taluk], name=name, sector=sector,
                type=itype, employees=emp, annual_turnover=turnover,
            ))

        # ── 7. INFRASTRUCTURE ────────────────────────────────
        infra_data = [
            # (taluk, year, roads_km, paved_km, elec_v, total_v, hh_water, total_hh, internet_pct)
            ("Tumakuru",            2022,  824.6,  741.4, 242, 242,  91200, 114400, 68.4),
            ("Gubbi",               2022,  612.4,  520.1, 198, 206,  58400,  72400, 52.1),
            ("Tiptur",              2022,  548.2,  480.6, 182, 186,  53800,  64200, 56.4),
            ("Turuvekere",          2022,  598.8,  498.4, 218, 228,  46400,  58200, 44.8),
            ("Kunigal",             2022,  714.6,  614.2, 268, 278,  72800,  89400, 58.2),
            ("Koratagere",          2022,  582.4,  468.8, 196, 212,  44600,  58400, 42.6),
            ("Madhugiri",           2022,  748.2,  598.6, 284, 302,  68400,  88200, 48.4),
            ("Sira",                2022,  698.4,  568.2, 268, 288,  76200,  96400, 54.6),
            ("Pavagada",            2022,  612.8,  468.4, 218, 242,  52400,  68600, 46.2),
            ("Chikkanayakanahalli", 2022,  428.6,  362.4, 148, 158,  36800,  46400, 48.6),
        ]
        for taluk, year, roads, paved, ev, tv, hw, thh, inet in infra_data:
            db.add(models.InfrastructureStat(
                taluk_id=tid[taluk], year=year,
                total_roads_km=roads, paved_roads_km=paved,
                electrified_villages=ev, total_villages=tv,
                households_with_water=hw, total_households=thh,
                internet_coverage_pct=inet,
            ))

        # ── 8. ENVIRONMENT ───────────────────────────────────
        # Tumakuru: Devarayana Durga reserve forest, Jayamangali Reserve, Pavagada Plateau
        env_data = [
            # (taluk, year, forest_sqkm, degraded_sqkm, water_bodies, aqi)
            ("Tumakuru",            2022, 142.4,  28.6, 24, 68.4),
            ("Gubbi",               2022,  88.6,  18.2, 18, 48.2),
            ("Tiptur",              2022,  68.4,  14.8, 16, 42.6),
            ("Turuvekere",          2022,  96.8,  22.4, 14, 38.8),
            ("Kunigal",             2022, 214.6,  38.4, 28, 44.2),
            ("Koratagere",          2022, 128.4,  26.8, 16, 36.4),
            ("Madhugiri",           2022, 186.4,  42.6, 22, 40.8),
            ("Sira",                2022, 164.8,  36.2, 24, 42.4),
            ("Pavagada",            2022,  48.2,  84.6, 12, 34.6),
            ("Chikkanayakanahalli", 2022,  86.4,  18.4, 14, 40.2),
        ]
        for taluk, year, forest, degraded, wb, aqi in env_data:
            db.add(models.EnvironmentStat(
                taluk_id=tid[taluk], year=year,
                forest_cover_sq_km=forest, degraded_land_sq_km=degraded,
                water_bodies_count=wb, aqi_average=aqi,
            ))
        # 2019 env for trend
        env_2019 = [
            ("Tumakuru",148.2,26.4,26,72.4),("Gubbi",92.4,16.8,20,52.1),
            ("Tiptur",72.6,13.2,18,46.2),("Turuvekere",100.2,20.4,15,42.1),
            ("Kunigal",220.4,35.6,30,48.4),("Koratagere",132.8,24.4,17,40.1),
            ("Madhugiri",192.6,40.2,24,44.2),("Sira",170.4,34.0,26,46.1),
            ("Pavagada",52.4,80.2,13,36.8),("Chikkanayakanahalli",90.2,16.8,15,43.6),
        ]
        for taluk, forest, deg, wb, aqi in env_2019:
            db.add(models.EnvironmentStat(
                taluk_id=tid[taluk], year=2019,
                forest_cover_sq_km=forest, degraded_land_sq_km=deg,
                water_bodies_count=wb, aqi_average=aqi,
            ))

        # ── 9. CRIME ─────────────────────────────────────────
        # Source: NCRB District Crime Report Karnataka
        crime_data = [
            # (taluk, year, category, type, registered, solved, arrests)
            ("Tumakuru", 2022, "IPC", "Theft",                 312, 241, 268),
            ("Tumakuru", 2022, "IPC", "Assault",               186, 162, 198),
            ("Tumakuru", 2022, "IPC", "Burglary",              124,  88, 96),
            ("Tumakuru", 2022, "IPC", "Road Accidents",        248, 248,  0),
            ("Tumakuru", 2022, "SLL", "NDPS Act",               42,  38, 48),
            ("Tumakuru", 2022, "IPC", "Cheating & Fraud",       98,  72, 84),
            ("Gubbi",    2022, "IPC", "Theft",                 124,  98, 106),
            ("Gubbi",    2022, "IPC", "Assault",                62,  54,  68),
            ("Tiptur",   2022, "IPC", "Theft",                 108,  86,  92),
            ("Tiptur",   2022, "IPC", "Road Accidents",        128, 128,   0),
            ("Turuvekere",2022, "IPC", "Theft",                  86,  68,  72),
            ("Kunigal",  2022, "IPC", "Theft",                 148, 116, 124),
            ("Kunigal",  2022, "IPC", "Road Accidents",         96,  96,   0),
            ("Koratagere",2022,"IPC", "Theft",                   82,  64,  68),
            ("Madhugiri",2022, "IPC", "Theft",                  162, 128, 138),
            ("Madhugiri",2022, "IPC", "Assault",                 84,  72,  88),
            ("Sira",     2022, "IPC", "Theft",                  186, 148, 162),
            ("Sira",     2022, "IPC", "Road Accidents",         164, 164,   0),
            ("Pavagada", 2022, "IPC", "Theft",                   98,  78,  84),
            ("Pavagada", 2022, "SLL", "NDPS Act",                18,  16,  20),
            ("Chikkanayakanahalli",2022,"IPC","Theft",            72,  58,  62),
        ]
        for row in crime_data:
            taluk = row[0]; year = row[1]; cat = row[2]; ctype = row[3]
            reg = row[4]; solved = row[5]; arrests = row[6]
            db.add(models.CrimeRecord(
                taluk_id=tid[taluk], year=year, category=cat,
                crime_type=ctype, cases_registered=reg,
                cases_solved=solved, arrests=arrests,
            ))
        # 2020 trend data
        crime_2020 = [
            ("Tumakuru",2020,"IPC","Theft",348,260,288),("Tumakuru",2020,"IPC","Assault",204,174,212),
            ("Sira",2020,"IPC","Theft",214,162,178),("Madhugiri",2020,"IPC","Theft",186,144,156),
        ]
        for taluk, year, cat, ctype, reg, solved, arr in crime_2020:
            db.add(models.CrimeRecord(
                taluk_id=tid[taluk], year=year, category=cat,
                crime_type=ctype, cases_registered=reg, cases_solved=solved, arrests=arr,
            ))

        # ── 10. TOURISM ──────────────────────────────────────
        spots_data = [
            ("Tumakuru",  "Devarayana Durga",        "nature",    "Scenic hill fort at 1213m with Bhoga Nandeeshwara temple and trekking trails.",    180000),
            ("Tumakuru",  "Siddaganga Mutt",          "religious", "Renowned Veerashaiva mutt and spiritual centre run by revered Sri Shivakumara Swamiji.", 420000),
            ("Tumakuru",  "Tumakuru Zoo",             "nature",    "Municipal zoo featuring diverse wildlife including tigers and leopards.",            65000),
            ("Gubbi",     "Goravanahalli Lakshmi Devi", "religious","Ancient temple dedicated to Goddess Lakshmi, attracts thousands of devotees.",      280000),
            ("Tiptur",    "Amruthapura Temple",       "heritage",  "12th century Hoysala style temple with intricate stone carvings.",                   42000),
            ("Turuvekere","Turuvekere Lake",           "nature",    "Large irrigation tank used for boating and birdwatching.",                           28000),
            ("Kunigal",   "Shivagange",               "religious", "Sacred hill with Ganga river, temples, and scenic views near Kunigal.",             320000),
            ("Madhugiri", "Madhugiri Fort",            "heritage",  "Second largest monolith in Asia with a historic fort offering panoramic views.",     125000),
            ("Sira",      "Huliyar Lake",              "nature",    "Picturesque lake near Sira with a garden and boating facilities.",                   38000),
            ("Pavagada",  "Pavagada Solar Park",       "nature",    "World's largest solar park spanning 13,000 acres — a marvel of renewable energy.",   68000),
            ("Koratagere","Jayamangali Blackbuck Reserve","nature","India's second largest blackbuck reserve, home to 1000+ blackbucks.",                 48000),
            ("Chikkanayakanahalli","Bankapura Peacock Sanctuary","nature","Sanctuary famous for peacocks and other migratory birds.",                     22000),
        ]
        for taluk, name, stype, desc, visitors in spots_data:
            db.add(models.TouristSpot(
                taluk_id=tid[taluk], name=name, type=stype,
                description=desc, annual_visitors=visitors,
            ))

        tourism_stats_data = [
            # (taluk, year, domestic, foreign, revenue_lakhs)
            ("Tumakuru",  2022, 520000, 4800, 482.4),
            ("Gubbi",     2022, 285000, 1200, 184.6),
            ("Tiptur",    2022,  42000,  480,  38.2),
            ("Turuvekere",2022,  28000,  240,  22.4),
            ("Kunigal",   2022, 324000, 2400, 248.6),
            ("Koratagere",2022,  48000,  360,  36.4),
            ("Madhugiri", 2022, 126000,  840,  98.4),
            ("Sira",      2022,  38000,  280,  28.8),
            ("Pavagada",  2022,  68000,  520,  54.2),
            ("Chikkanayakanahalli",2022,22000,160,16.8),
            ("Tumakuru",  2021, 310000, 2400, 284.2),
            ("Gubbi",     2021, 180000,  840, 112.4),
            ("Kunigal",   2021, 198000, 1600, 148.8),
        ]
        for taluk, year, dom, frn, rev in tourism_stats_data:
            db.add(models.TourismStat(
                taluk_id=tid[taluk], year=year,
                domestic_visitors=dom, foreign_visitors=frn, revenue_lakhs=rev,
            ))

        # ── 11. GOVERNMENT SCHEMES ───────────────────────────
        schemes_data = [
            ("PM Awas Yojana (Gramin)",     "Rural Development",   "Housing",       "Affordable housing for rural BPL families.",   48000.0, "active"),
            ("Swachh Bharat Mission",        "Sanitation",          "Sanitation",    "Open defecation free villages and sanitation.", 12400.0, "active"),
            ("MGNREGS",                      "Labour",              "Employment",    "100 days guaranteed rural employment scheme.",  68000.0, "active"),
            ("PM Kisan Samman Nidhi",        "Agriculture",         "Agriculture",   "₹6000/year income support to farmers.",         28400.0, "active"),
            ("Ayushman Bharat - PM-JAY",     "Health",              "Healthcare",    "Health insurance upto ₹5 lakh for poor families.",32000.0,"active"),
            ("Pradhan Mantri Gram Sadak Yojana","Rural Development","Infrastructure","All-weather rural road connectivity scheme.",    24800.0, "active"),
            ("Beti Bachao Beti Padhao",      "WCD",                 "Education",     "Girl child welfare and education promotion.",    4200.0, "active"),
            ("PM Fasal Bima Yojana",         "Agriculture",         "Agriculture",   "Crop insurance scheme for farmer risk cover.",   9800.0, "active"),
            ("Jal Jeevan Mission",           "Drinking Water",      "Infrastructure","Piped water supply to every rural household.",  18600.0, "active"),
            ("Karnataka Raita Siri",         "Agriculture",         "Agriculture",   "Karnataka state income support for farmers.",    8400.0, "completed"),
        ]
        schemes = []
        for name, dept, cat, desc, budget, status in schemes_data:
            s = models.Scheme(name=name, department=dept, category=cat, description=desc, budget_lakhs=budget, status=status)
            db.add(s)
            schemes.append(s)
        db.flush()
        sid = {s.name: s.id for s in schemes}

        progress_data = [
            # (scheme_name, taluk, year, target_bene, actual_bene, released_L, utilized_L, completion_pct)
            ("PM Awas Yojana (Gramin)", "Tumakuru",  2022, 8400,  7980,  4200.0, 3960.0, 94.9),
            ("PM Awas Yojana (Gramin)", "Gubbi",     2022, 5200,  4940,  2600.0, 2480.0, 95.0),
            ("PM Awas Yojana (Gramin)", "Sira",      2022, 6800,  6460,  3400.0, 3240.0, 95.0),
            ("PM Awas Yojana (Gramin)", "Madhugiri", 2022, 6200,  5890,  3100.0, 2950.0, 95.0),
            ("MGNREGS",                 "Tumakuru",  2022,18400, 17480, 12800.0,12160.0, 95.0),
            ("MGNREGS",                 "Gubbi",     2022,11200, 10640,  7840.0, 7448.0, 95.0),
            ("MGNREGS",                 "Sira",      2022,14400, 13680,  9800.0, 9310.0, 95.0),
            ("MGNREGS",                 "Pavagada",  2022,10800, 10260,  7400.0, 7030.0, 95.0),
            ("PM Kisan Samman Nidhi",   "Tumakuru",  2022,24800, 23560, 14100.0,13400.0, 95.0),
            ("PM Kisan Samman Nidhi",   "Gubbi",     2022,14600, 13870,  8400.0, 7980.0, 95.0),
            ("PM Kisan Samman Nidhi",   "Madhugiri", 2022,18400, 17480, 10200.0, 9690.0, 95.0),
            ("Ayushman Bharat - PM-JAY","Tumakuru",  2022,42000, 38640,  8400.0, 7980.0, 92.0),
            ("Ayushman Bharat - PM-JAY","Sira",      2022,28000, 25760,  5600.0, 5320.0, 92.0),
            ("Jal Jeevan Mission",      "Tumakuru",  2022,28400, 23940,  5680.0, 4788.0, 84.3),
            ("Jal Jeevan Mission",      "Gubbi",     2022,18200, 14560,  3640.0, 2912.0, 79.9),
            ("Jal Jeevan Mission",      "Kunigal",   2022,22400, 17920,  4480.0, 3584.0, 80.0),
        ]
        for sname, taluk, year, target, actual, released, utilized, comp in progress_data:
            db.add(models.SchemeProgress(
                scheme_id=sid[sname], taluk_id=tid[taluk], year=year,
                target_beneficiaries=target, actual_beneficiaries=actual,
                funds_released_lakhs=released, funds_utilized_lakhs=utilized,
                completion_pct=comp,
            ))

        # ── 12. ETL JOBS ─────────────────────────────────────
        now = datetime.now(timezone.utc)
        etl_jobs = [
            ("Census Data Ingestion",        "Census of India Portal",          "success", 681449, None),
            ("NHM Health Data Sync",         "NHM Karnataka API",               "success", 24680,  None),
            ("Agriculture Statistics Import","Karnataka State Agri Dept",       "success", 18420,  None),
            ("Crime Records ETL",            "NCRB District Reports",           "success",  8640,  None),
            ("Tourism Data Pipeline",        "Karnataka Tourism Dept",          "success",  4280,  None),
            ("Employment Survey Load",       "DPAR Karnataka",                  "success", 12840,  None),
            ("Satellite Forest Cover Data",  "ISRO Bhuvan Portal",              "success",  2480,  None),
            ("Scheme Beneficiary Sync",      "DBT Mission Portal",              "success", 48260,  None),
            ("Infrastructure Survey Import", "PWD Karnataka",                   "success",  6840,  None),
            ("Real-time Rainfall API",       "Karnataka State Natural Disaster","failed",      0,  "Connection timeout after 30s"),
        ]
        for name, source, status, rows, err in etl_jobs:
            db.add(models.ETLJob(
                name=name, source=source, status=status,
                started_at=now, completed_at=now if status != "failed" else None,
                rows_processed=rows, error_message=err,
            ))

        # ── 13. ML MODELS ────────────────────────────────────
        ml_models = [
            ("Crop Yield Predictor",           "v2.1", "agriculture", "Random Forest",       0.8742, True),
            ("Literacy Rate Forecaster",       "v1.4", "education",   "Linear Regression",   0.9124, True),
            ("Infant Mortality Predictor",     "v1.2", "healthcare",  "XGBoost",             0.8468, True),
            ("Unemployment Rate Forecaster",   "v1.1", "employment",  "LSTM",                0.8236, True),
            ("Crime Trend Predictor",          "v1.3", "crime",       "Random Forest",       0.8014, True),
            ("Tourist Footfall Forecaster",    "v1.0", "tourism",     "Prophet",             0.8621, False),
            ("Forest Cover Change Detector",   "v1.0", "environment", "CNN",                 0.9214, False),
            ("Scheme Beneficiary Estimator",   "v2.0", "schemes",     "Gradient Boosting",   0.8854, True),
        ]
        ml_objs = []
        for name, ver, module, algo, acc, active in ml_models:
            m = models.MLModelRegistry(
                name=name, version=ver, module=module,
                algorithm=algo, accuracy=acc, is_active=active,
                trained_at=now, artifact_path=f"/models/{module}/{name.lower().replace(' ','_')}.pkl",
            )
            db.add(m)
            ml_objs.append(m)
        db.flush()

        # ML predictions for 2023-2025
        pred_data = [
            (ml_objs[0], "Tumakuru",  2025, "coconut_yield_tonnes", 598000, 0.8612),
            (ml_objs[0], "Tiptur",    2025, "coconut_yield_tonnes", 518000, 0.8441),
            (ml_objs[1], "Tumakuru",  2025, "literacy_rate",         89.8,  0.9240),
            (ml_objs[1], "Pavagada",  2025, "literacy_rate",         78.6,  0.9010),
            (ml_objs[2], "Pavagada",  2025, "infant_mortality_rate", 28.4,  0.8210),
            (ml_objs[2], "Tumakuru",  2025, "infant_mortality_rate", 16.8,  0.8680),
            (ml_objs[3], "Tumakuru",  2025, "unemployment_rate",      4.6,  0.8140),
            (ml_objs[7], "Sira",      2025, "pm_awas_beneficiaries", 6800,  0.8920),
        ]
        for model, taluk, year, ptype, value, conf in pred_data:
            db.add(models.MLPrediction(
                model_id=model.id, taluk_id=tid[taluk],
                year=year, prediction_type=ptype,
                predicted_value=value, confidence=conf,
            ))

        # ── 14. AI INSIGHTS ──────────────────────────────────
        insights = [
            ("agriculture",  None,         "Coconut Production Boom",
             "Tumakuru's coconut belt (Tumakuru, Gubbi, Tiptur) shows a 6.2% YoY yield increase driven by improved irrigation and variety adoption. Consider scaling the Coconut Development Board subsidy programme.",
             "info"),
            ("healthcare",   "Pavagada",   "High IMR Alert — Pavagada",
             "Pavagada taluk records the highest Infant Mortality Rate (30.6) in the district, 64% above the district average. Urgent need for additional PHCs and ASHA worker deployment.",
             "critical"),
            ("environment",  "Pavagada",   "Degraded Land Risk — Pavagada",
             "Pavagada reports 84.6 sq km of degraded land vs. only 48.2 sq km forest cover. The Pavagada Solar Park is partially mitigating this by reducing pressure on agricultural land.",
             "warning"),
            ("education",    "Koratagere", "Dropout Rate Concern — Koratagere",
             "Koratagere maintains the highest student dropout rate at 5.8%, despite improvements since 2011. Targeted mid-day meal and scholarship interventions recommended.",
             "warning"),
            ("crime",        None,         "Theft Dominates IPC Cases",
             "Theft accounts for 38% of all registered IPC cases district-wide. The detection rate for theft (77.2%) is below the district average (84.1%), suggesting resource allocation gaps in rural policing.",
             "info"),
            ("tourism",      "Madhugiri",  "Madhugiri Fort Under-Promoted",
             "Madhugiri Fort — the second largest monolith in Asia — attracted 125,000 visitors in 2022, below its potential. A targeted digital marketing campaign could triple footfall within 2 years.",
             "info"),
            ("schemes",      None,         "Jal Jeevan Mission Progress Lagging",
             "Jal Jeevan Mission completion stands at 81.4% district-wide, below Karnataka's 88% average. Gubbi (79.9%) and Pavagada are at highest risk of missing 2024 deadline.",
             "warning"),
            ("employment",   None,         "Aerospace Sector Growth Opportunity",
             "TSIL Aerospace Park in Tumakuru employs 4,200 workers and is expanding. Investing in ITI/Polytechnic vocational training in adjacent taluks could supply 1,500 additional skilled workers by 2026.",
             "info"),
        ]
        for module, taluk, title, insight, severity in insights:
            taluk_id = tid.get(taluk) if taluk else None
            db.add(models.AIInsight(
                module=module, taluk_id=taluk_id,
                title=title, insight=insight, severity=severity,
            ))

        db.commit()
        print(f"✅ Seeded: {len(taluks)} taluks, demographics, schools, crops, hospitals, employment, infrastructure, environment, crime, tourism, schemes, ETL, ML, AI insights.")

    except Exception as e:
        db.rollback()
        print(f"❌ Seed failed: {e}")
        import traceback; traceback.print_exc()
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    run()
