"""Idempotent seed command for UTBK-SNBT 2027 subtests, AppSettings, PTNs, and optional demo users."""
from datetime import date, datetime, time, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.accounts.models import User
from apps.core.wib import WIB, get_week_start
from apps.curriculum.models import AppSettings, Subtest
from apps.goals.models import Program, University
from apps.plans.models import Task

SUBTESTS_DATA = [
    {
        "id": "pu",
        "group_name": Subtest.GroupName.TPS,
        "name": "Penalaran Umum",
        "question_count": 30,
        "duration_minutes": Decimal("30.0"),
        "description": "Penalaran induktif, deduktif, dan kuantitatif.",
        "example_skills": ["Penalaran induktif", "Penalaran deduktif", "Penalaran kuantitatif"],
        "sort_order": 1,
    },
    {
        "id": "ppu",
        "group_name": Subtest.GroupName.TPS,
        "name": "Pengetahuan dan Pemahaman Umum",
        "question_count": 20,
        "duration_minutes": Decimal("15.0"),
        "description": "Makna kata dan kalimat dalam konteks.",
        "example_skills": ["Kosakata & makna", "Kalimat efektif", "Ide pokok bacaan"],
        "sort_order": 2,
    },
    {
        "id": "pbm",
        "group_name": Subtest.GroupName.TPS,
        "name": "Pemahaman Bacaan dan Menulis",
        "question_count": 20,
        "duration_minutes": Decimal("25.0"),
        "description": "Membaca, struktur kalimat, dan kaidah penulisan.",
        "example_skills": ["Ejaan PUEBI", "Struktur kalimat", "Kepaduan paragraf"],
        "sort_order": 3,
    },
    {
        "id": "pk",
        "group_name": Subtest.GroupName.TPS,
        "name": "Pengetahuan Kuantitatif",
        "question_count": 20,
        "duration_minutes": Decimal("20.0"),
        "description": "Bilangan, aljabar, geometri, data, dan peluang.",
        "example_skills": ["Aljabar & fungsi", "Geometri", "Data & peluang"],
        "sort_order": 4,
    },
    {
        "id": "lip",
        "group_name": Subtest.GroupName.LITERASI,
        "name": "Literasi Ilmu Pengetahuan",
        "question_count": 30,
        "duration_minutes": Decimal("42.5"),
        "description": "Membaca teks sains dan ilmu sosial.",
        "example_skills": ["Teks sains", "Teks ilmu sosial", "Penalaran berbasis bukti"],
        "sort_order": 5,
    },
    {
        "id": "lbi",
        "group_name": Subtest.GroupName.LITERASI,
        "name": "Literasi Bahasa Inggris",
        "question_count": 20,
        "duration_minutes": Decimal("20.0"),
        "description": "Memahami berbagai teks bahasa Inggris.",
        "example_skills": ["Main idea", "Inference", "Detailed information"],
        "sort_order": 6,
    },
    {
        "id": "pm",
        "group_name": Subtest.GroupName.LITERASI,
        "name": "Penalaran Matematika",
        "question_count": 20,
        "duration_minutes": Decimal("42.5"),
        "description": "Memecahkan masalah kehidupan nyata dengan matematika.",
        "example_skills": ["Pemodelan matematika", "Statistika terapan", "Fungsi kontekstual"],
        "sort_order": 7,
    },
]

KEY_DATES_2027 = [
    {"label": "Registrasi Akun SNPMB Siswa", "date_range": "13 Jan – 5 Apr 2027"},
    {"label": "Pendaftaran UTBK-SNBT", "date_range": "29 Mar – 5 Apr 2027"},
    {"label": "Pelaksanaan UTBK", "date_range": "20 – 29 Apr 2027"},
    {"label": "Pengumuman Hasil", "date_range": "1 Jun 2027"},
]

PTN_DATA = [
    (
        "Institut Teknologi Bandung",
        "ITB",
        [
            "STEI — Komputasi",
            "STEI — Rekayasa",
            "Fakultas Teknik Mesin dan Dirgantara (FTMD)",
            "Sekolah Bisnis dan Manajemen (SBM)",
            "Fakultas Teknik Sipil dan Lingkungan (FTSL)",
        ],
    ),
    (
        "Universitas Indonesia",
        "UI",
        [
            "Ilmu Komputer",
            "Pendidikan Dokter",
            "Ilmu Ekonomi",
            "Sistem Informasi",
            "Teknik Elektro",
            "Ilmu Hukum",
        ],
    ),
    (
        "Universitas Gadjah Mada",
        "UGM",
        [
            "Informatika",
            "Teknik Elektro",
            "Kedokteran",
            "Manajemen",
            "Ilmu Komputer",
        ],
    ),
    (
        "Institut Teknologi Sepuluh Nopember",
        "ITS",
        [
            "Teknik Informatika",
            "Sistem Informasi",
            "Teknik Elektro",
            "Teknik Industri",
            "Statistika",
        ],
    ),
    (
        "Institut Pertanian Bogor",
        "IPB",
        [
            "Ilmu Komputer",
            "Statistika dan Sains Data",
            "Aktuaria",
            "Teknologi Pangan",
            "Manajemen",
        ],
    ),
    (
        "Universitas Padjadjaran",
        "UNPAD",
        [
            "Teknik Informatika",
            "Pendidikan Dokter",
            "Akuntansi",
            "Ilmu Komunikasi",
            "Psikologi",
        ],
    ),
    (
        "Universitas Airlangga",
        "UNAIR",
        [
            "Kedokteran",
            "Farmasi",
            "Akuntansi",
            "Teknik Biomedis",
            "Psikologi",
        ],
    ),
    (
        "Universitas Diponegoro",
        "UNDIP",
        [
            "Informatika",
            "Teknik Sipil",
            "Kedokteran",
            "Akuntansi",
            "Teknik Industri",
        ],
    ),
    (
        "Universitas Brawijaya",
        "UB",
        [
            "Teknik Informatika",
            "Sistem Informasi",
            "Kedokteran",
            "Manajemen",
            "Ilmu Hukum",
        ],
    ),
    (
        "Universitas Hasanuddin",
        "UNHAS",
        [
            "Teknik Informatika",
            "Pendidikan Dokter",
            "Teknik Sipil",
            "Manajemen",
            "Farmasi",
        ],
    ),
]

DEMO_USERS = [
    {
        "email": "mentor@studytracker.local",
        "password": "Mentor123!",
        "full_name": "Kak Naura",
        "initials": "KN",
        "avatar_color": "#C93B87",
        "role": User.Role.MENTOR,
        "is_staff": True,
        "is_superuser": True,
    },
    {
        "email": "raka@studytracker.local",
        "password": "Student123!",
        "full_name": "Raka Pratama",
        "initials": "RP",
        "avatar_color": "#4B50B8",
        "role": User.Role.STUDENT,
        "is_staff": False,
        "is_superuser": False,
    },
    {
        "email": "nadia@studytracker.local",
        "password": "Student123!",
        "full_name": "Nadia Putri",
        "initials": "NP",
        "avatar_color": "#F5B82E",
        "role": User.Role.STUDENT,
        "is_staff": False,
        "is_superuser": False,
    },
    {
        "email": "bima@studytracker.local",
        "password": "Student123!",
        "full_name": "Bima Aditya",
        "initials": "BA",
        "avatar_color": "#DC3E55",
        "role": User.Role.STUDENT,
        "is_staff": False,
        "is_superuser": False,
    },
    {
        "email": "siti@studytracker.local",
        "password": "Student123!",
        "full_name": "Siti Aisyah",
        "initials": "SA",
        "avatar_color": "#168054",
        "role": User.Role.STUDENT,
        "is_staff": False,
        "is_superuser": False,
    },
]


class Command(BaseCommand):
    help = "Seed UTBK-SNBT 2027 subtests, AppSettings, PTN universities/programs, and optional demo users."

    def add_arguments(self, parser):
        parser.add_argument(
            "--with-demo-users",
            action="store_true",
            help="Also create 1 demo mentor and 4 demo student accounts for local testing.",
        )
        parser.add_argument(
            "--with-demo-tasks",
            action="store_true",
            help="Also seed current-week demo study plans (requires demo users).",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        for data in SUBTESTS_DATA:
            Subtest.objects.update_or_create(
                id=data["id"],
                defaults={
                    "group_name": data["group_name"],
                    "name": data["name"],
                    "question_count": data["question_count"],
                    "duration_minutes": data["duration_minutes"],
                    "description": data["description"],
                    "example_skills": data["example_skills"],
                    "sort_order": data["sort_order"],
                },
            )

        AppSettings.objects.update_or_create(
            id=1,
            defaults={
                "chapter_practice_threshold": 60,
                "utbk_exam_date": date(2027, 4, 20),
                "key_dates": KEY_DATES_2027,
            },
        )

        program_count = 0
        for uni_name, short_name, programs in PTN_DATA:
            uni, _ = University.objects.update_or_create(
                name=uni_name,
                defaults={"short_name": short_name},
            )
            for prog_name in programs:
                Program.objects.get_or_create(
                    university=uni,
                    name=prog_name,
                    degree="S1",
                )
                program_count += 1

        demo_created = 0
        if options["with_demo_users"]:
            for u in DEMO_USERS:
                user, created = User.objects.get_or_create(
                    email=u["email"],
                    defaults={
                        "full_name": u["full_name"],
                        "initials": u["initials"],
                        "avatar_color": u["avatar_color"],
                        "role": u["role"],
                        "is_staff": u["is_staff"],
                        "is_superuser": u["is_superuser"],
                        "is_active": True,
                    },
                )
                if created:
                    user.set_password(u["password"])
                    user.save()
                    demo_created += 1

        demo_tasks_created = 0
        if options["with_demo_tasks"]:
            mentor = User.objects.filter(role=User.Role.MENTOR).first()
            raka = User.objects.filter(email="raka@studytracker.local").first()
            nadia = User.objects.filter(email="nadia@studytracker.local").first()
            bima = User.objects.filter(email="bima@studytracker.local").first()
            siti = User.objects.filter(email="siti@studytracker.local").first()

            if mentor and raka:
                week_start = get_week_start()
                raka_specs = [
                    # Weight 10 total: 6 approved (60%), 2 submitted (20% waiting), 1 todo, 1 revision_needed
                    ("pu", 0, "Latihan Paket #04 — Penalaran Deduktif", "Kerjakan 20 soal dalam 20 menit lalu unggah foto coretan.", 1, Task.Status.TODO),
                    ("pk", 0, "Aljabar & Peluang (20 soal)", "Tulis langkah lengkap untuk setiap nomor sebelum mengunggah PDF.", 2, Task.Status.SUBMITTED),
                    ("lbi", 1, "Reading Comprehension Set B", "Baca 3 teks bahasa Inggris dan tandai main idea serta inference.", 2, Task.Status.APPROVED),
                    ("pm", 2, "Soal Cerita Fungsi & Statistika", "Periksa kembali nomor 8 dan lampirkan sketsa grafik.", 1, Task.Status.REVISION_NEEDED),
                    ("ppu", 3, "Sinonim & Makna Kontekstual (20 soal)", "Kerjakan 20 soal dalam 15 menit lalu unggah catatan kesalahan.", 2, Task.Status.APPROVED),
                    ("pbm", 4, "PUEBI & Kalimat Efektif Set 2", "Ringkas aturan tanda baca yang paling sering salah.", 2, Task.Status.APPROVED),
                ]
                for sub_id, day_offset, title, instr, weight, st in raka_specs:
                    due_dt = datetime.combine(
                        week_start + timedelta(days=day_offset),
                        time(21, 0),
                        tzinfo=WIB,
                    )
                    _, created = Task.objects.get_or_create(
                        student=raka,
                        week_start=week_start,
                        title=title,
                        defaults={
                            "subtest_id": sub_id,
                            "due_date": due_dt,
                            "instructions": instr,
                            "weight": weight,
                            "status": st,
                            "created_by": mentor,
                        },
                    )
                    if created:
                        demo_tasks_created += 1

                other_specs = [
                    (nadia, "pu", 1, "Latihan Paket #04 — Penalaran Deduktif", 2, Task.Status.SUBMITTED),
                    (nadia, "lip", 3, "Teks Sains: Ekologi & Energi", 2, Task.Status.APPROVED),
                    (bima, "pm", 0, "Fungsi Kuadrat & Pertidaksamaan", 2, Task.Status.REVISION_NEEDED),
                    (bima, "pk", 2, "Geometri Bidang Datar (15 soal)", 2, Task.Status.TODO),
                    (siti, "lbi", 1, "Vocabulary & Inference Drill", 2, Task.Status.APPROVED),
                    (siti, "pbm", 4, "Kepaduan Paragraf Set A", 1, Task.Status.APPROVED),
                ]
                for student_obj, sub_id, day_offset, title, weight, st in other_specs:
                    if not student_obj:
                        continue
                    due_dt = datetime.combine(
                        week_start + timedelta(days=day_offset),
                        time(21, 0),
                        tzinfo=WIB,
                    )
                    _, created = Task.objects.get_or_create(
                        student=student_obj,
                        week_start=week_start,
                        title=title,
                        defaults={
                            "subtest_id": sub_id,
                            "due_date": due_dt,
                            "instructions": "Kerjakan latihan sesuai target waktu WIB dan unggah hasil kerja.",
                            "weight": weight,
                            "status": st,
                            "created_by": mentor,
                        },
                    )
                    if created:
                        demo_tasks_created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed selesai: {len(SUBTESTS_DATA)} subtes, 1 AppSettings, "
                f"{len(PTN_DATA)} PTN, {program_count} prodi"
                + (f", {demo_created} akun demo baru" if options["with_demo_users"] else "")
                + (f", {demo_tasks_created} tugas demo baru" if options["with_demo_tasks"] else "")
                + "."
            )
        )
