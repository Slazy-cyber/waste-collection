import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { format } from "date-fns";

// GET /api/payments/[id]/receipt — returns receipt HTML (print-friendly)
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();

  const payment = await Payment.findById(params.id)
    .populate("client", "name email phone address localGovernment")
    .populate("psp", "name email phone")
    .populate("pickup", "address wasteType completedAt scheduledDate");

  if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });

  // Access control
  if (session.user.role === "client" && payment.client._id.toString() !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const c = payment.client as any;
  const p = payment.psp as any;
  const pk = payment.pickup as any;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>Receipt ${payment.receiptNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Courier New', monospace; background: #f5f5f5; display: flex; justify-content: center; padding: 40px 20px; }
    .receipt { background: white; width: 400px; padding: 32px; border: 2px solid #000; }
    .header { text-align: center; margin-bottom: 24px; border-bottom: 2px dashed #000; padding-bottom: 16px; }
    .logo { font-size: 24px; font-weight: 900; letter-spacing: 2px; }
    .tagline { font-size: 11px; color: #555; margin-top: 4px; }
    .receipt-no { font-size: 12px; margin-top: 8px; font-weight: bold; }
    .section { margin: 16px 0; }
    .section-title { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #888; margin-bottom: 8px; border-bottom: 1px solid #eee; padding-bottom: 4px; }
    .row { display: flex; justify-content: space-between; font-size: 12px; margin: 4px 0; }
    .row .label { color: #555; }
    .row .value { font-weight: bold; text-align: right; max-width: 60%; }
    .total-row { border-top: 2px solid #000; margin-top: 12px; padding-top: 12px; }
    .total-row .label, .total-row .value { font-size: 16px; font-weight: 900; }
    .footer { text-align: center; margin-top: 24px; border-top: 2px dashed #000; padding-top: 16px; font-size: 10px; color: #888; }
    .status-badge { display: inline-block; background: #000; color: white; padding: 2px 10px; font-size: 11px; font-weight: bold; letter-spacing: 1px; margin-top: 8px; }
    @media print { body { background: white; padding: 0; } .receipt { border: none; } }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <div class="logo">♻ WASTECOLLECT</div>
      <div class="tagline">${c.localGovernment} Local Government Area</div>
      <div class="receipt-no">Receipt No: ${payment.receiptNumber}</div>
      <div class="status-badge">PAID</div>
    </div>

    <div class="section">
      <div class="section-title">Transaction Details</div>
      <div class="row"><span class="label">Reference</span><span class="value">${payment.reference}</span></div>
      <div class="row"><span class="label">Date Paid</span><span class="value">${payment.paidAt ? format(new Date(payment.paidAt), "dd MMM yyyy, HH:mm") : "—"}</span></div>
    </div>

    <div class="section">
      <div class="section-title">Client</div>
      <div class="row"><span class="label">Name</span><span class="value">${c.name}</span></div>
      <div class="row"><span class="label">Email</span><span class="value">${c.email}</span></div>
      ${c.phone ? `<div class="row"><span class="label">Phone</span><span class="value">${c.phone}</span></div>` : ""}
    </div>

    <div class="section">
      <div class="section-title">Service Provider (PSP)</div>
      <div class="row"><span class="label">Name</span><span class="value">${p.name}</span></div>
      <div class="row"><span class="label">Phone</span><span class="value">${p.phone || "—"}</span></div>
    </div>

    <div class="section">
      <div class="section-title">Pickup Details</div>
      <div class="row"><span class="label">Address</span><span class="value">${pk.address}</span></div>
      <div class="row"><span class="label">Waste Type</span><span class="value" style="text-transform:capitalize">${pk.wasteType}</span></div>
      <div class="row"><span class="label">Completed</span><span class="value">${pk.completedAt ? format(new Date(pk.completedAt), "dd MMM yyyy") : "—"}</span></div>
    </div>

    <div class="section">
      <div class="section-title">Amount</div>
      <div class="row total-row">
        <span class="label">TOTAL PAID</span>
        <span class="value">₦${payment.amount.toLocaleString()}</span>
      </div>
    </div>

    <div class="footer">
      <p>Thank you for keeping your community clean!</p>
      <p style="margin-top:4px">This is an official receipt. Please retain for your records.</p>
      <p style="margin-top:4px">Powered by WasteCollect | ${new Date().getFullYear()}</p>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html" },
  });
}
