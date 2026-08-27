import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as XLSX from 'xlsx';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const payments = await prisma.payment.findMany({
      where: { status: 'SUCCESS' },
      include: { manager: true }
    });

    const invoiceMap = new Map();

    for (const p of payments) {
      const key = p.invoice_number || (p.manager_id + '_' + p.submitted_at.getTime());
      if (!invoiceMap.has(key)) {
        invoiceMap.set(key, {
          name: p.manager?.name || 'Unknown Manager',
          total: 0
        });
      }
      invoiceMap.get(key).total += Number(p.amount);
    }

    const data = [['Nama Manager', 'Nominal']];
    for (const inv of invoiceMap.values()) {
      data.push([inv.name, inv.total]);
    }

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [{wch: 30}, {wch: 20}];
    XLSX.utils.book_append_sheet(wb, ws, 'Data Transfer');

    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Disposition': 'attachment; filename=\
Data_Transfer_Manager.xlsx\',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

