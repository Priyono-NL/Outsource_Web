import os

def gabungkan_file_proyek(folder_sumber, file_output, ekstensi_diizinkan=None, folder_diabaikan=None):
    """
    Menggabungkan semua file teks/source code dari folder sumber dan seluruh subfoldernya
    menjadi satu file besar dengan penanda asal file (path relatif) yang jelas.
    """
    if ekstensi_diizinkan is None:
        # Tentukan ekstensi file teks/kode yang ingin Anda gabungkan
        ekstensi_diizinkan = {'.py', '.js', '.jsx', '.json', '.md', '.html', '.txt', '.css', '.example', '.php'}
        
    if folder_diabaikan is None:
        # Daftar folder yang diabaikan agar file hasil penggabungan tidak kotor atau membengkak
        folder_diabaikan = {'node_modules', '.git', '__pycache__', 'venv', 'env', 'dist', 'build', 'vendors'}

    daftar_file_proses = []

    # 1. Menelusuri seluruh struktur folder secara rekursif
    for root, dirs, files in os.walk(folder_sumber):
        # Abaikan folder yang tidak diinginkan dari penelusuran selanjutnya
        dirs[:] = [d for d in dirs if d not in folder_diabaikan]
        
        for file in files:
            _, ext = os.path.splitext(file)
            # Periksa kecocokan ekstensi atau file konfigurasi khusus
            if ext.lower() in ekstensi_diizinkan or file in ['.env.example', 'Dockerfile']:
                path_lengkap = os.path.join(root, file)
                daftar_file_proses.append(path_lengkap)

    if not daftar_file_proses:
        print(f"⚠️ Tidak ditemukan file yang cocok di dalam folder '{folder_sumber}'.")
        return

    print(f"🔍 Menemukan {len(daftar_file_proses)} file dalam proyek. Memulai penggabungan...")

    # 2. Tulis isi dari setiap file ke dalam satu file teks besar
    with open(file_output, 'w', encoding='utf-8', errors='ignore') as outfile:
        for index, path_file in enumerate(daftar_file_proses, 1):
            # Menggunakan path relatif agar strukturnya rapi (misalnya: backend/model/absensi_all.py)
            path_relatif = os.path.relpath(path_file, folder_sumber)
            nama_file = os.path.basename(path_file)
            
            print(f"[{index}/{len(daftar_file_proses)}] Menyisipkan: {path_relatif}")
            
            # --- HEADER PENANDA AWAL FILE ---
            outfile.write("\n" + "="*80 + "\n")
            outfile.write(f"📂 AWAL FILE: {nama_file}\n")
            outfile.write(f"📍 PATH RELATIF: {path_relatif}\n")
            outfile.write("="*80 + "\n\n")
            
            # --- MEMBACA DAN MENYALIN ISI FILE ---
            try:
                with open(path_file, 'r', encoding='utf-8', errors='ignore') as infile:
                    outfile.write(infile.read())
            except Exception as e:
                outfile.write(f"\n❌ [ERROR] Gagal membaca file ini: {str(e)}\n")
            
            # --- FOOTER PENANDA AKHIR FILE ---
            outfile.write("\n\n" + "-"*80 + "\n")
            outfile.write(f"🛑 AKHIR FILE: {nama_file} ({path_relatif})\n")
            outfile.write("-"*80 + "\n\n")
            
    print(f"\n✨ Selesai! Semua file proyek berhasil digabungkan ke: {file_output}")

# --- KONFIGURASI PENGGUNAAN ---
if __name__ == "__main__":
    # Ganti dengan path root folder proyek Anda.
    # Gunakan '.' (titik) jika skrip ditaruh dan dijalankan langsung di dalam folder proyek tersebut.
    FOLDER_PROYEK = "." 
    
    # Nama file hasil penggabungan
    FILE_GABUNGAN = "gabungan_semua_file_proyek.txt"
    
    # Jalankan proses penggabungan
    gabungkan_file_proyek(FOLDER_PROYEK, FILE_GABUNGAN)
