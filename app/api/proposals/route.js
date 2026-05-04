import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// Pastikan ENV variables sudah diset di .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; 
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request) {
    try {
        const payload = await request.json();
        
        const { 
            tanggal_surat, nomor_surat, perihal, instansi, 
            alamat_instansi, up_pejabat, grand_total, 
            syarat_ketentuan, items 
        } = payload;

        // 1. Insert ke tabel 'proposals' (Header)
        const { data: proposalData, error: proposalError } = await supabase
            .from('proposals')
            .insert([{
                tanggal_surat, nomor_surat, perihal, instansi,
                alamat_instansi, up_pejabat, grand_total, 
                syarat_ketentuan, status: 'Draft'
            }])
            .select('id')
            .single();

        if (proposalError) throw proposalError;
        const newProposalId = proposalData.id;

        // 2. Mapping items untuk menyisipkan proposal_id
        const itemsToInsert = items.map(item => ({
            proposal_id: newProposalId,
            nama_barang: item.nama_barang,
            note_barang: item.note_barang,
            qty: Number(item.qty),
            satuan: item.satuan,
            harga_satuan: Number(item.harga_satuan),
            total_harga: Number(item.qty) * Number(item.harga_satuan)
        }));

        // 3. Insert ke tabel 'proposal_items'
        const { error: itemsError } = await supabase
            .from('proposal_items')
            .insert(itemsToInsert);

        if (itemsError) throw itemsError;

        return NextResponse.json(
            { message: "Proposal berhasil disimpan!", proposal_id: newProposalId },
            { status: 201 }
        );

    } catch (error) {
        console.error("Error saving proposal:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}