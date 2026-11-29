import { createClient } from '@supabase/supabase-js';
import { SUPABASE } from './config.js';

export const sb = createClient(SUPABASE.url, SUPABASE.key, {
  auth: { persistSession: true, storageKey: 'noamaker-admin' },
});

/** Colors the workshop currently has in stock, in display order. */
export async function fetchColors({ includeOutOfStock = false } = {}) {
  let q = sb.from('colors').select('id,name,hex,swatch,in_stock,sort_order').order('sort_order').order('id');
  if (!includeOutOfStock) q = q.eq('in_stock', true);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

/** Check a coupon code. Returns { code, percent, amount, label } or null. */
export async function checkCoupon(code) {
  const { data, error } = await sb.rpc('check_coupon', { p_code: code });
  if (error) throw error;
  return data?.[0] || null;
}

/** Per-product store settings set in the admin inventory page. */
export async function fetchProductSettings() {
  const { data, error } = await sb.from('product_settings').select('sku,hidden,color_ids');
  if (error) throw error;
  return data;
}

export const ORDER_STATUS = [
  { id: 'new', label: 'חדשה', emoji: '📥' },
  { id: 'printing', label: 'בהדפסה', emoji: '🖨️' },
  { id: 'ready', label: 'מוכנה', emoji: '📦' },
  { id: 'delivered', label: 'נמסרה', emoji: '🚲' },
  { id: 'cancelled', label: 'בוטלה', emoji: '✖️' },
];
