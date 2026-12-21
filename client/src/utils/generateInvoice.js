import jsPDF from "jspdf";
import logo from "../assets/logo.png";

const DOMAIN_INVOICE_META = {
  marketplace: {
    docTitle: "TAX INVOICE",
    subtitle: "ENTERPRISE ARCHITECTURE & SERVICES",
    clientLabel: "BILLED TO CLIENT",
    itemLabel: "SERVICE DESCRIPTION",
    footerNote: "Verified H&P Solutions Enterprise Invoice"
  },
  hospital: {
    docTitle: "CLINICAL INVOICE",
    subtitle: "HEALTHCARE & DIAGNOSTIC COMMAND",
    clientLabel: "PATIENT DETAILS",
    itemLabel: "CARE PLAN / PROCEDURE",
    footerNote: "Verified H&P Clinical Billing Record"
  },
  school: {
    docTitle: "FEE RECEIPT",
    subtitle: "CAMPUS & ACADEMY OPERATIONS",
    clientLabel: "STUDENT DETAILS",
    itemLabel: "ACADEMIC PROGRAM",
    footerNote: "Verified H&P Academic Ledger Receipt"
  }
};

const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return `Rs. ${num.toLocaleString("en-IN")}`;
};

// Pure-vector fallback luxury HP monogram emblem (zero external assets required)
const drawVectorMonogram = (doc, x, y, size) => {
  doc.setFillColor(12, 18, 32);
  doc.setDrawColor(212, 175, 55); // Champagne Gold border
  doc.setLineWidth(0.7);
  doc.roundedRect(x, y, size, size, 3, 3, "FD");

  doc.setFont("times", "bold");
  doc.setFontSize(14);
  doc.setTextColor(212, 175, 55);
  doc.text("H&P", x + size / 2, y + size / 2 + 2.2, { align: "center" });
};

export const generateInvoice = async (order) => {
  try {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
    const pageHeight = doc.internal.pageSize.getHeight(); // 297mm

    let activePreset = "marketplace";
    try {
      const saved = localStorage.getItem("hp_domain_preset");
      if (saved && DOMAIN_INVOICE_META[saved]) activePreset = saved;
    } catch {
      // Fallback to default preset
    }
    const meta = DOMAIN_INVOICE_META[activePreset];

    // =========================================================
    // 1. LUXURY OBSIDIAN HEADER BANNER
    // =========================================================
    doc.setFillColor(8, 11, 20); // #080B14 Obsidian
    doc.rect(0, 0, pageWidth, 48, "F");

    // Top Champagne Gold + Cyan Dual Hairline Accent
    doc.setFillColor(212, 175, 55); // Gold
    doc.rect(0, 0, pageWidth * 0.65, 1.8, "F");
    doc.setFillColor(34, 211, 238); // Cyan
    doc.rect(pageWidth * 0.65, 0, pageWidth * 0.35, 1.8, "F");

    // Brand Logo (with crisp luxury frame + vector fallback)
    let logoDrawn = false;
    if (logo) {
      try {
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(14, 11, 34, 18, 2.5, 2.5, "F");
        doc.addImage(logo, "PNG", 16, 12.5, 30, 15);
        logoDrawn = true;
      } catch {
        logoDrawn = false;
      }
    }
    if (!logoDrawn) {
      drawVectorMonogram(doc, 14, 11, 18);
    }

    const brandTextX = logoDrawn ? 53 : 36;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(255, 255, 255);
    doc.text("H&P", brandTextX, 19);
    doc.setTextColor(34, 211, 238);
    doc.text(".", brandTextX + 11.2, 19);
    doc.setTextColor(255, 255, 255);
    doc.text("SOLUTIONS", brandTextX + 13.5, 19);

    doc.setFont("courier", "bold");
    doc.setFontSize(7);
    doc.setTextColor(212, 175, 55); // Champagne Gold
    doc.text(meta.subtitle, brandTextX, 24.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("support@hpsolutions.com  |  hpsolutions.enterprise", brandTextX, 30);

    // Right Header: Invoice Title & Reference
    const shortId = order?._id?.toString().slice(-6).toUpperCase() || "N/A";
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text(meta.docTitle, 196, 20, { align: "right" });

    doc.setFont("courier", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(34, 211, 238);
    doc.text(`INV-#${shortId}`, 196, 27, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    const issuedDate = order?.createdAt
      ? new Date(order.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        })
      : "N/A";
    doc.text(`Issued: ${issuedDate}`, 196, 33, { align: "right" });

    // Bottom subtle gold border under header
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.5);
    doc.line(0, 48, pageWidth, 48);

    // =========================================================
    // 2. BILLING & TRANSACTION METADATA CARDS
    // =========================================================
    const addr = order?.address || {};

    // Left Card: Client Details
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(14, 57, 90, 38, 3, 3, "FD");

    doc.setFont("courier", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(meta.clientLabel, 19, 64);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(String(addr.fullName || "Enterprise Client"), 19, 71);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    const streetLine = String(addr.street || "Verified Workspace Address").slice(0, 42);
    const cityLine = `${addr.city || "-"}, ${addr.state || "-"} ${
      addr.pincode ? `- ${addr.pincode}` : ""
    }`.trim();
    doc.text(streetLine, 19, 77);
    doc.text(cityLine, 19, 82.5);
    doc.text(`Contact: ${addr.phone || "-"}`, 19, 88.5);

    // Right Card: Order & Settlement Details
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(108, 57, 88, 38, 3, 3, "FD");

    doc.setFont("courier", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text("SETTLEMENT & LIFECYCLE", 113, 64);

    const statusText = (order?.status || "Pending").toUpperCase();
    const method = (order?.paymentMethod || "COD").toUpperCase();
    const isPaid =
      order?.paymentStatus === "Paid" || order?.isPaid || method !== "COD";
    const txnId = order?.transactionId || `HP-${shortId}-VERIFIED`;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text("Order Status:", 113, 71);
    doc.text("Payment Mode:", 113, 77.5);
    doc.text("Transaction Ref:", 113, 84);
    doc.text("Settlement:", 113, 90.5);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(statusText, 191, 71, { align: "right" });
    doc.text(method, 191, 77.5, { align: "right" });
    doc.setFont("courier", "bold");
    doc.setFontSize(8);
    doc.text(String(txnId).slice(0, 20), 191, 84, { align: "right" });

    // Settlement Pill Text
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    if (method === "COD" && !isPaid) {
      doc.setTextColor(180, 83, 9); // Amber
      doc.text("PENDING (COD)", 191, 90.5, { align: "right" });
    } else {
      doc.setTextColor(5, 150, 105); // Emerald
      doc.text("PAID & VERIFIED", 191, 90.5, { align: "right" });
    }

    // =========================================================
    // 3. PAYMENT VERIFICATION STRIP
    // =========================================================
    const stripY = 102;
    if (method === "COD" && !isPaid) {
      doc.setFillColor(254, 249, 195);
      doc.setDrawColor(234, 179, 8);
      doc.roundedRect(14, stripY, 182, 10, 2, 2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(133, 77, 14);
      doc.text(
        "SETTLEMENT NOTICE: Cash on Delivery selected — payable upon service completion.",
        19,
        stripY + 6.4
      );
    } else {
      doc.setFillColor(236, 253, 245);
      doc.setDrawColor(16, 185, 129);
      doc.roundedRect(14, stripY, 182, 10, 2, 2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(6, 95, 70);
      doc.text(
        `PAYMENT CONFIRMED: Digitally settled via ${method}  |  Ref: ${txnId}`,
        19,
        stripY + 6.4
      );
    }

    // =========================================================
    // 4. ITEMIZED LEDGER TABLE (Obsidian Header + Clean Rows)
    // =========================================================
    const tableTop = 120;
    doc.setFillColor(15, 23, 42); // Deep Slate
    doc.roundedRect(14, tableTop, 182, 11, 2, 2, "F");

    doc.setFont("courier", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(212, 175, 55); // Gold headers
    doc.text(meta.itemLabel, 20, tableTop + 7);
    doc.text("QTY", 132, tableTop + 7, { align: "center" });
    doc.text("AMOUNT (INR)", 190, tableTop + 7, { align: "right" });

    // Calculate financial figures safely
    const serviceName = order?.service?.name || "Enterprise Service Package";
    const basePrice =
      Number(order?.service?.price ?? order?.service?.basePrice) || 0;
    const discount = Math.max(0, Number(order?.discountValue) || 0);
    const coupon = order?.couponCode || "";

    let tax = order?.taxAmount;
    let delivery = order?.deliveryCharge;
    let total = order?.totalAmount;

    if (!total || total === 0) {
      const discountedPrice = Math.max(0, basePrice - discount);
      tax = Math.round(discountedPrice * 0.18);
      delivery = discountedPrice === 0 ? 0 : discountedPrice > 1000 ? 0 : 49;
      total = discountedPrice + tax + delivery;
    }

    let currentY = tableTop + 19;
    const drawRow = (label, qty, val, isDiscount = false, shaded = false) => {
      if (shaded) {
        doc.setFillColor(248, 250, 252);
        doc.rect(14, currentY - 6, 182, 10, "F");
      }
      doc.setFont("helvetica", isDiscount ? "bold" : "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(isDiscount ? 5 : 30, isDiscount ? 150 : 41, isDiscount ? 105 : 59);
      doc.text(label, 20, currentY);

      doc.setFont("courier", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(qty, 132, currentY, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setTextColor(isDiscount ? 5 : 15, isDiscount ? 150 : 23, isDiscount ? 105 : 42);
      doc.text(val, 190, currentY, { align: "right" });

      doc.setDrawColor(241, 245, 249);
      doc.setLineWidth(0.25);
      doc.line(14, currentY + 3.5, 196, currentY + 3.5);
      currentY += 11;
    };

    drawRow(`${serviceName} (Base Rate)`, "1", formatINR(basePrice), false, false);

    if (discount > 0) {
      drawRow(
        `Privileged Discount ${coupon ? `[${coupon}]` : ""}`,
        "-",
        `- ${formatINR(discount)}`,
        true,
        true
      );
    }

    drawRow("Goods & Services Tax (GST @ 18%)", "18%", `+ ${formatINR(tax)}`, false, discount === 0);
    drawRow(
      "Platform Fulfillment & Delivery",
      "-",
      Number(delivery) === 0 ? "COMPLIMENTARY" : `+ ${formatINR(delivery)}`,
      Number(delivery) === 0,
      discount > 0
    );

    // =========================================================
    // 5. OBSIDIAN GRAND TOTAL EXECUTIVE BOX
    // =========================================================
    currentY += 6;
    doc.setFillColor(8, 11, 20);
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.6);
    doc.roundedRect(108, currentY, 88, 22, 3, 3, "FD");

    doc.setFont("courier", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(212, 175, 55);
    doc.text("NET PAYABLE AMOUNT (INCL. GST)", 114, currentY + 7.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text(formatINR(total), 190, currentY + 16.5, { align: "right" });

    // Left side stamp next to total box
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.roundedRect(14, currentY, 86, 22, 3, 3, "D");
    doc.setFont("courier", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text("DIGITAL AUTHENTICITY SEAL", 20, currentY + 7);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text("Computer-generated enterprise invoice.", 20, currentY + 12.5);
    doc.text("No physical signature required under IT Act.", 20, currentY + 17.5);

    // =========================================================
    // 6. LUXURY FOOTER BAR
    // =========================================================
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(14, pageHeight - 24, 196, pageHeight - 24);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(meta.footerNote, 105, pageHeight - 17, { align: "center" });

    doc.setFont("courier", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `H&P Solutions Pvt. Ltd.  •  Zero-Trust 4-Tier RBAC Architecture  •  Invoice #${shortId}`,
      105,
      pageHeight - 11.5,
      { align: "center" }
    );

    // Bottom Gold Hairline
    doc.setFillColor(212, 175, 55);
    doc.rect(0, pageHeight - 2, pageWidth, 2, "F");

    return doc;
  } catch (err) {
    console.error("PDF ERROR:", err);
    throw err;
  }
};