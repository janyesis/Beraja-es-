import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request) {
  const { tree_id, pin } = await req.json();

  if (!tree_id || !pin) {
    return NextResponse.json({ error: 'Ingresa tu PIN privado.' }, { status: 400 });
  }

  const { data: tree } = await supabaseAdmin
    .from('trees')
    .select('id, admin_pin_hash')
    .eq('id', tree_id)
    .single();

  if (!tree || tree.admin_pin_hash !== String(pin).trim()) {
    return NextResponse.json({ error: 'PIN incorrecto.' }, { status: 401 });
  }

  const { data: gifts } = await supabaseAdmin
    .from('gifts')
    .select('id, sender_name, amount_eur, reference_last6, message, created_at')
    .eq('tree_id', tree_id)
    .order('created_at', { ascending: false });

  const list = gifts || [];
  const totalEur = list.reduce((sum, g) => sum + Number(g.amount_eur || 0), 0);

  return NextResponse.json({
    total_eur: totalEur,
    count: list.length,
    gifts: list,
  });
}
