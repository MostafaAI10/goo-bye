import type { Ticket } from "./api";
import { formatDateTime, formatIsoDate, formatMoney } from "./config";

/** The lines of a receipt, shared by the page and the PDF file (RCP-3). */
export function receiptRows(ticket: Ticket, issuedAt: Date): [string, string][] {
  return [
    ["Passenger", ticket.passengerName],
    ["Travel date", formatIsoDate(ticket.travelDate)],
    ["From", `${ticket.source} (${ticket.sourceCode})`],
    ["To", `${ticket.destination} (${ticket.destinationCode})`],
    ["Trip type", ticket.tripType],
    ["Class", `${ticket.ticketClass} class`],
    ["Issued", formatDateTime(issuedAt)],
  ];
}

async function logoPng(): Promise<{ data: string; ratio: number } | null> {
  try {
    const img = new Image();
    img.src = "/brand/goo-bye-logo-blue.png";
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext("2d")?.drawImage(img, 0, 0);
    return { data: canvas.toDataURL("image/png"), ratio: img.naturalHeight / img.naturalWidth };
  } catch {
    return null;
  }
}

/** Builds the receipt as an A4 PDF file in the browser. */
export async function buildReceiptPdf(ticket: Ticket, issuedAt: Date): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const left = 20;
  const right = 190;
  // Brand colours for the file: navy text, soft gray rules.
  const navy = [13, 27, 42] as const;
  const muted = [82, 96, 109] as const;
  const gray = [230, 233, 236] as const;

  const logo = await logoPng();
  if (logo) doc.addImage(logo.data, "PNG", left, 18, 50, 50 * logo.ratio);

  doc.setTextColor(...navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Ticket receipt", right, 30, { align: "right" });

  doc.setDrawColor(...gray);
  doc.line(left, 44, right, 44);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...muted);
  doc.text("Ticket number", left, 56);
  doc.setFont("courier", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...navy);
  doc.text(ticket.ticketNumber, left, 65);

  let y = 82;
  for (const [label, value] of receiptRows(ticket, issuedAt)) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...muted);
    doc.text(label, left, y);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...navy);
    const lines = doc.splitTextToSize(value, right - left - 50) as string[];
    doc.text(lines, left + 50, y);
    y += 6 + lines.length * 6;
  }

  doc.setDrawColor(...gray);
  doc.line(left, y + 2, right, y + 2);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Total price", left, y + 16);
  doc.setFontSize(20);
  doc.text(formatMoney(ticket.totalPrice), right, y + 16, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...muted);
  doc.text(
    `Paid from prepaid balance. Valid on ${formatIsoDate(ticket.travelDate)} only. Status: ${ticket.status}.`,
    left,
    y + 30,
  );
  return doc.output("blob");
}
