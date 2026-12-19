import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

function isAuthorized(req: Request) {
  const secret = req.headers.get('x-admin-secret');
  return Boolean(secret && secret === process.env.ADMIN_SECRET);
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from('platform_payments')
    .select('id, tree_id, amount_eur, payer_phone, reference_last6, created_at, trees(slug, owner_name)')
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data || []);
}

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }

  const { tree_id, approve } = await req.json();
  if (!tree_id || typeof approve !== 'boolean') {
    return NextResponse.json({ error: 'Parámetros inválidos.' }, { status: 400 });
  }

  const { error } = await supabaseAdmin.rpc('approve_tree_fee', {
    p_tree_id: tree_id,
    p_approve: approve,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
