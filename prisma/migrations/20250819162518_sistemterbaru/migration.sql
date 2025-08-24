-- CreateTable
CREATE TABLE "public"."user" (
    "id_user" VARCHAR(36) NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "role" VARCHAR(20) NOT NULL DEFAULT 'ANGGOTA',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id_user")
);

-- CreateTable
CREATE TABLE "public"."anggota" (
    "id_anggota" VARCHAR(36) NOT NULL,
    "nisn" VARCHAR(20) NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "tempat_lahir" VARCHAR(100) NOT NULL,
    "tanggal_lahir" TIMESTAMP(3) NOT NULL,
    "jenis_kelamin" VARCHAR(10) NOT NULL,
    "alamat" VARCHAR(255) NOT NULL,
    "gol_darah" VARCHAR(5) NOT NULL,
    "agama" VARCHAR(20) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "user_id" VARCHAR(36),

    CONSTRAINT "anggota_pkey" PRIMARY KEY ("id_anggota")
);

-- CreateTable
CREATE TABLE "public"."kta_digital" (
    "id_kta" VARCHAR(36) NOT NULL,
    "anggota_id" VARCHAR(36) NOT NULL,
    "pdf_url" VARCHAR(255) NOT NULL,
    "pdf_hash" VARCHAR(64) NOT NULL,
    "signature" TEXT NOT NULL,
    "public_key" TEXT NOT NULL,
    "qr_data" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kta_digital_pkey" PRIMARY KEY ("id_kta")
);

-- CreateTable
CREATE TABLE "public"."pengumuman" (
    "id_pengumuman" VARCHAR(36) NOT NULL,
    "judul" VARCHAR(100) NOT NULL,
    "author" VARCHAR(100) NOT NULL,
    "isi" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pengumuman_pkey" PRIMARY KEY ("id_pengumuman")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "public"."user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "anggota_nisn_key" ON "public"."anggota"("nisn");

-- CreateIndex
CREATE UNIQUE INDEX "anggota_user_id_key" ON "public"."anggota"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "kta_digital_anggota_id_key" ON "public"."kta_digital"("anggota_id");

-- AddForeignKey
ALTER TABLE "public"."anggota" ADD CONSTRAINT "anggota_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id_user") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."kta_digital" ADD CONSTRAINT "kta_digital_anggota_id_fkey" FOREIGN KEY ("anggota_id") REFERENCES "public"."anggota"("id_anggota") ON DELETE CASCADE ON UPDATE CASCADE;
