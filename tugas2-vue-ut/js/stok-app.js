var app = new Vue({
    el: '#app',
    data: {
        // Mengambil data dari objek global
        stok: sharedData.stok,
        upbjjList: sharedData.upbjjList,
        kategoriList: sharedData.kategoriList,

        // Properti untuk filter
        filter: {
            upbjj: '',
            kategori: '',
            kritis: false
        },
        
        // Properti untuk sort
        sortKey: '',
        sortOrder: 1, // 1 untuk asc, -1 untuk desc
        
        // Properti untuk form tambah data (termasuk validasi)
        newStok: {
            kode: '',
            judul: '',
            kategori: '',
            upbjj: '',
            lokasiRak: '',
            harga: 0,
            qty: 0,
            safety: 10,
            catatanHTML: ''
        }
    },
    computed: {
        // Computed property untuk filter dependen (Kategori berdasarkan UT-Daerah)
        availableKategori() {
            if (!this.filter.upbjj) {
                return [];
            }
            // Filter stok berdasarkan UT-Daerah yang dipilih
            const stokDiDaerah = this.stok.filter(item => item.upbjj === this.filter.upbjj);
            // Ambil semua kategori unik dari hasil filter
            const kategoriUnik = [...new Set(stokDiDaerah.map(item => item.kategori))];
            return kategoriUnik;
        },

        // Computed property utama untuk menampilkan data
        // Ini memastikan filter tidak perlu di-recompute secara manual (efisien)
        filteredStok() {
            let data = [...this.stok]; // Buat salinan agar tidak mengubah data asli saat sorting

            // 1. Terapkan filter
            if (this.filter.upbjj) {
                data = data.filter(item => item.upbjj === this.filter.upbjj);
            }
            if (this.filter.kategori) {
                data = data.filter(item => item.kategori === this.filter.kategori);
            }
            if (this.filter.kritis) {
                data = data.filter(item => item.qty < item.safety || item.qty === 0);
            }
            
            // 2. Terapkan sorting
            if (this.sortKey) {
                data.sort((a, b) => {
                    let valA = a[this.sortKey];
                    let valB = b[this.sortKey];
                    if (valA < valB) return -1 * this.sortOrder;
                    if (valA > valB) return 1 * this.sortOrder;
                    return 0;
                });
            }

            return data;
        }
    },
    watch: {
        // Watcher untuk mereset filter Kategori jika filter UT-Daerah berubah
        'filter.upbjj'() {
            this.filter.kategori = '';
        }
    },
    methods: {
        addStok() {
            // Validasi sederhana untuk setiap field
            for (let key in this.newStok) {
                if (this.newStok[key] === '' || (typeof this.newStok[key] === 'number' && this.newStok[key] < 0)) {
                     if (key !== 'catatanHTML') { // catatan boleh kosong
                        alert(`Field '${key}' harus diisi dengan benar.`);
                        return;
                    }
                }
            }

            this.stok.push({ ...this.newStok });

            // Reset form
            this.newStok = {
                kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: 0, qty: 0, safety: 10, catatanHTML: ''
            };
        },
        resetFilters() {
            this.filter.upbjj = '';
            this.filter.kategori = '';
            this.filter.kritis = false;
            this.sortKey = '';
        },
        sortBy(key) {
            // Jika klik tombol yang sama, balik urutan
            if (this.sortKey === key) {
                this.sortOrder *= -1;
            } else {
                this.sortKey = key;
                this.sortOrder = 1; // Default ke ascending
            }
        }
    }
});