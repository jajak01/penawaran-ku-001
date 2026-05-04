import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import fs from 'fs';
import path from 'path';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

export async function GET(request, { params }) {
    try {
        const { id } = await params;

        // 1. Ambil data Header dari Supabase
        const { data: proposal, error: proposalError } = await supabase
            .from('proposals')
            .select('*')
            .eq('id', id)
            .single();

        if (proposalError || !proposal) throw new Error("Data penawaran tidak ditemukan");

        // 2. Ambil data Items dari Supabase
        const { data: items, error: itemsError } = await supabase
            .from('proposal_items')
            .select('*')
            .eq('proposal_id', id);

        if (itemsError) throw itemsError;

        // 3. Baca template Word Master
        const templatePath = path.resolve(process.cwd(), 'public/templates/Master_Penawaran_Putra_Daerah.docx');
        const content = fs.readFileSync(templatePath, 'binary');

        // 4. Inisialisasi library pembuat dokumen
        const zip = new PizZip(content);
        const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });

        // 5. Suntikkan data dari Supabase ke dalam Template
        doc.render({
            nomor_surat: proposal.nomor_surat,
            tanggal_surat: proposal.tanggal_surat,
            perihal: proposal.perihal,
            instansi: proposal.instansi,
            grand_total: Number(proposal.grand_total).toLocaleString('id-ID'), // Format ke Rupiah otomatis
            items: items.map((item, index) => ({
                no: index + 1,
                note_barang: item.note_barang,
                nama_barang: item.nama_barang,
                qty: item.qty,
                satuan: item.satuan,
                harga_satuan: Number(item.harga_satuan).toLocaleString('id-ID'),
                total_harga: Number(item.total_harga).toLocaleString('id-ID')
            })),
            notes: proposal.syarat_ketentuan
        });

        // 6. Generate file akhir
        const buf = doc.getZip().generate({ type: 'nodebuffer', compression: 'DEFLATE' });

        // 7. Kirim file ke browser user untuk di-download
        return new NextResponse(buf, {
            status: 200,
            headers: {
                'Content-Disposition': `attachment; filename="Penawaran_${proposal.instansi}.docx"`,
                'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            },
        });

    } catch (error) {
        console.error("Error generating doc:", error);
        return NextResponse.json({ error: "Gagal membuat dokumen" }, { status: 500 });
    }
}