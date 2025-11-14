var app = new Vue({
    el: '#app',
    data: {
        // Mengambil data dari objek global sharedData
        stok: sharedData.stok,
        pengirimanList: sharedData.pengirimanList,
        paket: sharedData.paket,
        tracking: sharedData.tracking,

        // Objek untuk menampung data dari form input (two-way data binding)
        newDO: {
            nim: '',
            nama: '',
            ekspedisi: '',
            selectedPaketKode: '', // Hanya menyimpan kode paket yang dipilih
            tanggalKirim: ''
        }
    },
    computed: {
        // Computed property untuk generate nomor DO secara otomatis
        newDoNumber() {
            const year = new Date().getFullYear();
            // Menghitung jumlah DO yang sudah ada untuk menentukan sequence number berikutnya
            const sequence = Object.keys(this.tracking).length + 1;
            // Format sequence number menjadi 3 digit (misal: 1 -> 001, 12 -> 012)
            const formattedSequence = String(sequence).padStart(3, '0');
            return `DO${year}-${formattedSequence}`;
        },

        // Computed property untuk mendapatkan detail lengkap dari paket yang dipilih
        selectedPaketDetails() {
            // Jika tidak ada paket yang dipilih, kembalikan null
            if (!this.newDO.selectedPaketKode) {
                return null;
            }
            // Cari objek paket di dalam array `paket` yang kodenya cocok
            return this.paket.find(p => p.kode === this.newDO.selectedPaketKode);
        },

        //Computed property untuk menghitung total harga secara otomatis
        totalHarga() {
            // Jika detail paket sudah ditemukan, ambil harganya dan format
            if (this.selectedPaketDetails) {
                // toLocaleString('id-ID') untuk format mata uang Rupiah
                return `Rp ${this.selectedPaketDetails.harga.toLocaleString('id-ID')}`;
            }
            // Jika belum ada paket yang dipilih
            return 'Rp 0';
        }
    },
    methods: {
        // Method untuk menambahkan data DO baru saat form di-submit
        addDO() {
            // Validasi sederhana
            if (!this.newDO.nim || !this.newDO.nama || !this.newDO.selectedPaketKode || !this.newDO.ekspedisi) {
                alert('Harap lengkapi semua field yang wajib diisi.');
                return;
            }
            
            // Siapkan objek data DO yang akan ditambahkan
            const doToAdd = {
                nim: this.newDO.nim,
                nama: this.newDO.nama,
                status: "Baru Dibuat",
                ekspedisi: this.newDO.ekspedisi,
                tanggalKirim: this.newDO.tanggalKirim,
                paket: this.newDO.selectedPaketKode,
                total: this.selectedPaketDetails.harga, // Ambil harga asli (angka)
                perjalanan: [
                    { waktu: new Date().toLocaleString('id-ID'), keterangan: "Delivery Order berhasil dibuat."}
                ]
            };
            
            // Menambahkan DO baru ke objek tracking.
            // Gunakan Vue.set (atau this.$set) agar Vue dapat mendeteksi penambahan properti baru pada objek dan menjaga reaktivitas.
            this.$set(this.tracking, this.newDoNumber, doToAdd);
            
            alert(`Delivery Order dengan nomor ${this.newDoNumber} berhasil ditambahkan!`);

            // Reset form kembali ke kondisi awal
            this.resetForm();
        },

        // Method helper untuk mencari judul mata kuliah berdasarkan kodenya
        getJudulMataKuliah(kodeMK) {
            const mataKuliah = this.stok.find(item => item.kode === kodeMK);
            // Jika ditemukan, kembalikan kode dan judulnya. Jika tidak, kembalikan kodenya saja.
            return mataKuliah ? `${kodeMK} - ${mataKuliah.judul}` : kodeMK;
        },

        resetForm() {
            this.newDO = {
                nim: '',
                nama: '',
                ekspedisi: '',
                selectedPaketKode: '',
                tanggalKirim: new Date().toISOString().slice(0,10) // Set tanggal kembali ke hari ini
            };
        }
    },
    mounted() {
        // Lifecycle hook yang dijalankan setelah instance Vue dibuat.
        // Berguna untuk mengisi nilai awal, seperti tanggal kirim diisi dengan tanggal hari ini.
        this.newDO.tanggalKirim = new Date().toISOString().slice(0,10);
    }
});