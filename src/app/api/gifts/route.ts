import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request) {
  const b = await req.json();

  if (!b.tree_id || !b.sender_name || !b.message || !b.amount_eur || !b.reference_last6) {
    return NextResponse.json({ error: 'Completa todos los campos del regalo.' }, { status: 400 });
  }

  const { data: tree } = await supabaseAdmin
    .from('trees')
    .select('plan_status')
    .eq('id', b.tree_id)
    .single();

  if (!tree || tree.plan_status !== 'active') {
    return NextResponse.json({ error: 'Esta página aún no está activa.' }, { status: 403 });
  }

  const { error } = await supabaseAdmin.from('gifts').insert({
    tree_id: b.tree_id,
    sender_name: String(b.sender_name).trim(),
    message: String(b.message).trim(),
    amount_eur: Number(b.amount_eur),
    reference_last6: String(b.reference_last6).trim(),
    wrap_style: b.wrap_style || 'red-gold',
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
