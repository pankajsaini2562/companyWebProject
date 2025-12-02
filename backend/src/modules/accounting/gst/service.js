import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GSTR-1 - Outward Supplies (Sales)
export const generateGSTR1 = async (fromDate, toDate) => {
  const invoices = await prisma.invoice.findMany({
    where: {
      invoiceDate: {
        gte: new Date(fromDate),
        lte: new Date(toDate),
      },
      status: { in: ['PAID', 'PARTIALLY_PAID'] },
    },
    include: {
      client: true,
    },
  });

  // B2B - Business to Business (registered clients)
  const b2b = invoices.filter(inv => inv.client?.gstNumber).map(inv => ({
    gstin: inv.client.gstNumber,
    companyName: inv.client.companyName,
    invoiceNumber: inv.invoiceNumber,
    invoiceDate: inv.invoiceDate,
    invoiceValue: inv.total,
    placeOfSupply: inv.client.state,
    taxableValue: inv.subtotal,
    igst: inv.gstType === 'IGST' ? inv.gstAmount : 0,
    cgst: inv.gstType === 'CGST_SGST' ? inv.gstAmount / 2 : 0,
    sgst: inv.gstType === 'CGST_SGST' ? inv.gstAmount / 2 : 0,
  }));

  // B2C Small - Business to Consumer (unregistered, value < 2.5L)
  const b2cL = invoices.filter(inv => !inv.client?.gstNumber && inv.total >= 250000);
  
  // Summary
  const summary = {
    totalInvoices: invoices.length,
    totalTaxableValue: invoices.reduce((sum, inv) => sum + Number(inv.subtotal), 0),
    totalIGST: invoices.reduce((sum, inv) => sum + (inv.gstType === 'IGST' ? Number(inv.gstAmount) : 0), 0),
    totalCGST: invoices.reduce((sum, inv) => sum + (inv.gstType === 'CGST_SGST' ? Number(inv.gstAmount) / 2 : 0), 0),
    totalSGST: invoices.reduce((sum, inv) => sum + (inv.gstType === 'CGST_SGST' ? Number(inv.gstAmount) / 2 : 0), 0),
  };

  return {
    b2b,
    b2cL,
    summary,
    period: { from: fromDate, to: toDate },
  };
};

// GSTR-3B - Monthly Summary Return
export const generateGSTR3B = async (month, year) => {
  const fromDate = new Date(year, month - 1, 1);
  const toDate = new Date(year, month, 0);

  // Outward Supplies
  const outward = await generateGSTR1(fromDate, toDate);

  // Inward Supplies (Purchases/Expenses)
  const expenses = await prisma.expense.findMany({
    where: {
      date: {
        gte: fromDate,
        lte: toDate,
      },
    },
  });

  const inwardIGST = expenses.reduce((sum, exp) => sum + (exp.gstType === 'IGST' ? Number(exp.gstAmount) : 0), 0);
  const inwardCGST = expenses.reduce((sum, exp) => sum + (exp.gstType === 'CGST_SGST' ? Number(exp.gstAmount) / 2 : 0), 0);
  const inwardSGST = expenses.reduce((sum, exp) => sum + (exp.gstType === 'CGST_SGST' ? Number(exp.gstAmount) / 2 : 0), 0);

  // Input Tax Credit (ITC)
  const itc = {
    igst: inwardIGST,
    cgst: inwardCGST,
    sgst: inwardSGST,
    total: inwardIGST + inwardCGST + inwardSGST,
  };

  // Tax Liability
  const liability = {
    igst: outward.summary.totalIGST - itc.igst,
    cgst: outward.summary.totalCGST - itc.cgst,
    sgst: outward.summary.totalSGST - itc.sgst,
    total: (outward.summary.totalIGST + outward.summary.totalCGST + outward.summary.totalSGST) - itc.total,
  };

  return {
    period: { month, year },
    outwardSupplies: {
      taxableValue: outward.summary.totalTaxableValue,
      igst: outward.summary.totalIGST,
      cgst: outward.summary.totalCGST,
      sgst: outward.summary.totalSGST,
    },
    inwardSupplies: {
      itc,
    },
    taxLiability: liability,
  };
};

// GST Summary
export const getGSTSummary = async (fromDate, toDate) => {
  const invoices = await prisma.invoice.findMany({
    where: {
      invoiceDate: {
        gte: new Date(fromDate),
        lte: new Date(toDate),
      },
    },
  });

  const expenses = await prisma.expense.findMany({
    where: {
      date: {
        gte: new Date(fromDate),
        lte: new Date(toDate),
      },
    },
  });

  const outputGST = invoices.reduce((sum, inv) => sum + Number(inv.gstAmount), 0);
  const inputGST = expenses.reduce((sum, exp) => sum + Number(exp.gstAmount || 0), 0);

  return {
    period: { from: fromDate, to: toDate },
    outputGST,
    inputGST,
    netGST: outputGST - inputGST,
    inputTaxCredit: inputGST,
    gstPayable: Math.max(0, outputGST - inputGST),
  };
};

export default {
  generateGSTR1,
  generateGSTR3B,
  getGSTSummary,
};
