"use client";
import { useState } from 'react';

export default function CreateProposalForm() {
    // State Header Surat
    const [header, setHeader] = useState({
        tanggal_surat: '', nomor_surat: '', perihal: 'Penawaran Pengadaan Peralatan TIK',
        instansi: '', alamat_instansi: '', up_pejabat: ''
    });

    // State Dynamic Items
    const [items, setItems] = useState([
        { nama_barang: '', note_barang: '', qty: 1, satuan: 'Unit', harga_satuan: 0 }
    ]);

    // State Dynamic Notes
    const [notes, setNotes] = useState([{ poin: 'Harga sudah termasuk PPN 11%' }]);

    // Handlers
    const handleHeaderChange = (e) => setHeader({ ...header, [e.target.name]: e.target.value });
    
    const addItemRow = () => setItems([...items, { nama_barang: '', note_barang: '', qty: 1, satuan: 'Unit', harga_satuan: 0 }]);
    const updateItem = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
    };

    const addNoteRow = () => setNotes([...notes, { poin: '' }]);
    const updateNote = (index, value) => {
        const newNotes = [...notes];
        newNotes[index].poin = value;
        setNotes(newNotes);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Kalkulasi Grand Total otomatis sebelum dikirim
        const grand_total = items.reduce((acc, curr) => acc + (Number(curr.qty) * Number(curr.harga_satuan)), 0);

        const payload = {
            ...header,
            grand_total,
            syarat_ketentuan: notes,
            items: items
        };

        const res = await fetch('/api/proposals', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        // --- BAGIAN YANG DIUBAH ADA DI SINI ---
        if (res.ok) {
            // Ambil ID dari response database
            const data = await res.json();
            alert("Penawaran berhasil disimpan ke Supabase!");
            
            // Buka tab/jendela baru untuk langsung men-download dokumen
            window.open(`/api/proposals/${data.proposal_id}/download`, '_blank');
            
            // Opsi: Jika ingin mereset form setelah selesai
            // window.location.reload(); 
        } else {
            alert("Gagal menyimpan data.");
        }
        // --- BATAS PERUBAHAN ---
    };

    return (
        <div style={{ maxWidth: '800px', margin: 'auto', padding: '20px', fontFamily: 'sans-serif' }}>
            <h2>Buat Penawaran Baru</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* INFORMASI SURAT */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h3>Informasi Surat</h3>
                    <input type="date" name="tanggal_surat" onChange={handleHeaderChange} required />
                    <input type="text" name="nomor_surat" placeholder="Nomor Surat (contoh: 045/CV/IV/2026)" onChange={handleHeaderChange} required />
                    <input type="text" name="perihal" value={header.perihal} onChange={handleHeaderChange} required />
                    <input type="text" name="instansi" placeholder="Instansi Tujuan (contoh: Dinas Pendidikan)" onChange={handleHeaderChange} required />
                    <textarea name="alamat_instansi" placeholder="Alamat Instansi" onChange={handleHeaderChange} required />
                    <input type="text" name="up_pejabat" placeholder="UP (Contoh: Bpk. Budi - PPK)" onChange={handleHeaderChange} required />
                </div>

                {/* RINCIAN BARANG */}
                <div>
                    <h3>Rincian Barang</h3>
                    {items.map((item, index) => (
                        <div key={index} style={{ border: '1px solid #ccc', padding: '15px', marginBottom: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <input type="text" placeholder="Nama Barang (Gunakan *bold* atau _italic_)" value={item.nama_barang} onChange={(e) => updateItem(index, 'nama_barang', e.target.value)} required />
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <input type="number" placeholder="Qty" value={item.qty} onChange={(e) => updateItem(index, 'qty', e.target.value)} style={{ width: '80px' }} required />
                                <input type="text" placeholder="Satuan (Unit/Pcs)" value={item.satuan} onChange={(e) => updateItem(index, 'satuan', e.target.value)} style={{ width: '120px' }} required />
                                <input type="number" placeholder="Harga Satuan" value={item.harga_satuan} onChange={(e) => updateItem(index, 'harga_satuan', e.target.value)} required />
                            </div>
                            <textarea placeholder="Note Barang (Opsional)" value={item.note_barang} onChange={(e) => updateItem(index, 'note_barang', e.target.value)} />
                        </div>
                    ))}
                    <button type="button" onClick={addItemRow} style={{ padding: '8px' }}>+ Tambah Barang</button>
                </div>

                {/* SYARAT & KETENTUAN */}
                <div>
                    <h3>Syarat & Ketentuan</h3>
                    {notes.map((note, index) => (
                        <div key={index} style={{ marginBottom: '5px' }}>
                            <input type="text" value={note.poin} onChange={(e) => updateNote(index, e.target.value)} style={{ width: '100%', padding: '8px' }} placeholder="Masukkan poin S&K" required />
                        </div>
                    ))}
                    <button type="button" onClick={addNoteRow} style={{ padding: '8px', marginTop: '5px' }}>+ Tambah S&K</button>
                </div>

                <hr />
                <button type="submit" style={{ padding: '15px', backgroundColor: '#000', color: '#fff', fontSize: '16px', cursor: 'pointer', border: 'none', borderRadius: '5px' }}>
                    Simpan Data Penawaran
                </button>
            </form>
        </div>
    );
}