import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const q = await db.getQuotationById(id);
    if (!q) return NextResponse.json({ error: 'Quotation not found' }, { status: 404 });
    return NextResponse.json(q);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();

    // Recalculate totals if line items, charges, discount, or tax are modified
    const existing = await db.getQuotationById(id);
    if (!existing) return NextResponse.json({ error: 'Quotation not found' }, { status: 404 });

    const updates = { ...body };
    if (
      body.lineItems !== undefined ||
      body.additionalCharges !== undefined ||
      body.discountAmount !== undefined ||
      body.taxPercent !== undefined
    ) {
      const lineItems = Array.isArray(body.lineItems) ? body.lineItems : existing.lineItems;
      const additionalCharges = Array.isArray(body.additionalCharges)
        ? body.additionalCharges
        : existing.additionalCharges;
      const itemsSum = lineItems.reduce(
        (sum: number, item: any) => sum + (Number(item.total) || 0),
        0
      );
      const chargesSum = additionalCharges.reduce(
        (sum: number, chg: any) => sum + (Number(chg.amount) || 0),
        0
      );
      const subtotal = itemsSum + chargesSum;
      const discountAmount = Math.max(0, Number(body.discountAmount ?? existing.discountAmount) || 0);
      const taxable = Math.max(0, subtotal - discountAmount);
      const taxPercent = Number(body.taxPercent ?? existing.taxPercent);
      const taxAmount = Math.round((taxable * taxPercent) / 100);
      updates.lineItems = lineItems;
      updates.additionalCharges = additionalCharges;
      updates.subtotal = subtotal;
      updates.discountAmount = discountAmount;
      updates.taxPercent = taxPercent;
      updates.taxAmount = taxAmount;
      updates.finalAmount = taxable + taxAmount;
    }

    const updated = await db.updateQuotation(id, updates);
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const deleted = await db.deleteQuotation(id);
    if (!deleted) return NextResponse.json({ error: 'Quotation not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
