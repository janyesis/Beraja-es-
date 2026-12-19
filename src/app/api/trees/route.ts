import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request) {
  const b = await req.json();
  const slug = String(b.slug || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/^-|-$/g, '');

  const phone = String(b.phone || '').replace(/\D/g, '');
  const payerPhone = String(b.payer_phone || '').replace(/\D/g, '');

  if (!slug || !b.owner_name || !b.pin || !b.unlock_date || !phone || !payerPhone || !b.fee_reference) {
    return NextResponse.json({ error: 'Faltan datos obligatorios.' }, { status: 400 });
  }

  const { data: tree, error: treeErr } = await supabaseAdmin
    .from('trees')
    .insert({
      slug,
      owner_name: b.owner_name,
      occasion: b.occasion || 'cumpleanos',
      tree_style: { accentColor: b.accentColor || '#166534' },
      phone,
      admin_pin_hash: b.pin,
      plan_status: 'pending',
      unlock_at: `${b.unlock_date}T00:00:00+01:00`,
    })
    .select('id, slug')
    .single();

  if (treeErr) {
    return NextResponse.json({ error: treeErr.message }, { status: 400 });
  }

  const { error: feeErr } = await supabaseAdmin.from('platform_payments').insert({
    tree_id: tree.id,
    amount_eur: Number(process.env.TREE_FEE_EUR || 2.99),
    payer_phone: payerPhone,
    reference_last6: String(b.fee_reference).trim(),
    status: 'pending',
  });

  if (feeErr) {
    await supabaseAdmin.from('trees').delete().eq('id', tree.id);
    return NextResponse.json({ error: feeErr.message }, { status: 400 });
  }

  return NextResponse.json({ slug: tree.slug, status: 'pending' });
}
