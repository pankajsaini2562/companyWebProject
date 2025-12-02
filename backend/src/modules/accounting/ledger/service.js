import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Ledger Entry CRUD
export const createLedgerEntry = async (entryData) => {
  return await prisma.ledgerEntry.create({
    data: entryData,
  });
};

export const getLedgerEntries = async (filters) => {
  const { accountType, fromDate, toDate, page = 1, limit = 50 } = filters;
  
  const where = {};
  
  if (accountType) {
    where.accountType = accountType;
  }
  
  if (fromDate || toDate) {
    where.date = {};
    if (fromDate) where.date.gte = new Date(fromDate);
    if (toDate) where.date.lte = new Date(toDate);
  }

  const [entries, total] = await Promise.all([
    prisma.ledgerEntry.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { date: 'desc' },
    }),
    prisma.ledgerEntry.count({ where }),
  ]);

  return {
    entries,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getAccountBalance = async (accountType) => {
  const entries = await prisma.ledgerEntry.findMany({
    where: { accountType },
  });

  const balance = entries.reduce((sum, entry) => {
    return entry.type === 'DEBIT' ? sum + Number(entry.amount) : sum - Number(entry.amount);
  }, 0);

  return balance;
};

// Trial Balance
export const generateTrialBalance = async (asOfDate = new Date()) => {
  const entries = await prisma.ledgerEntry.findMany({
    where: {
      date: { lte: asOfDate },
    },
  });

  // Group by account type
  const accounts = {};
  
  entries.forEach(entry => {
    if (!accounts[entry.accountType]) {
      accounts[entry.accountType] = {
        accountType: entry.accountType,
        debit: 0,
        credit: 0,
      };
    }
    
    if (entry.type === 'DEBIT') {
      accounts[entry.accountType].debit += Number(entry.amount);
    } else {
      accounts[entry.accountType].credit += Number(entry.amount);
    }
  });

  const trialBalance = Object.values(accounts);
  
  const totals = trialBalance.reduce(
    (sum, acc) => ({
      debit: sum.debit + acc.debit,
      credit: sum.credit + acc.credit,
    }),
    { debit: 0, credit: 0 }
  );

  return {
    trialBalance,
    totals,
    asOfDate,
    balanced: Math.abs(totals.debit - totals.credit) < 0.01,
  };
};

// P&L Statement
export const generateProfitAndLoss = async (fromDate, toDate) => {
  const revenue = await prisma.invoice.aggregate({
    where: {
      invoiceDate: {
        gte: new Date(fromDate),
        lte: new Date(toDate),
      },
      status: { in: ['PAID', 'PARTIALLY_PAID'] },
    },
    _sum: {
      total: true,
    },
  });

  const expenses = await prisma.expense.aggregate({
    where: {
      date: {
        gte: new Date(fromDate),
        lte: new Date(toDate),
      },
    },
    _sum: {
      amount: true,
    },
  });

  const expensesByCategory = await prisma.expense.groupBy({
    by: ['category'],
    where: {
      date: {
        gte: new Date(fromDate),
        lte: new Date(toDate),
      },
    },
    _sum: {
      amount: true,
    },
  });

  const totalRevenue = Number(revenue._sum.total || 0);
  const totalExpenses = Number(expenses._sum.amount || 0);
  const netProfit = totalRevenue - totalExpenses;

  return {
    period: { from: fromDate, to: toDate },
    revenue: {
      total: totalRevenue,
    },
    expenses: {
      total: totalExpenses,
      byCategory: expensesByCategory.map(cat => ({
        category: cat.category,
        amount: Number(cat._sum.amount),
      })),
    },
    netProfit,
    profitMargin: totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0,
  };
};

// Balance Sheet
export const generateBalanceSheet = async (asOfDate = new Date()) => {
  const trialBalance = await generateTrialBalance(asOfDate);
  
  // Assets
  const assets = trialBalance.trialBalance
    .filter(acc => ['CASH', 'BANK', 'ACCOUNTS_RECEIVABLE', 'INVENTORY', 'FIXED_ASSETS'].includes(acc.accountType))
    .reduce((sum, acc) => sum + (acc.debit - acc.credit), 0);

  // Liabilities
  const liabilities = trialBalance.trialBalance
    .filter(acc => ['ACCOUNTS_PAYABLE', 'LOANS', 'OTHER_LIABILITIES'].includes(acc.accountType))
    .reduce((sum, acc) => sum + (acc.credit - acc.debit), 0);

  // Equity
  const equity = assets - liabilities;

  return {
    asOfDate,
    assets: {
      total: assets,
      breakdown: trialBalance.trialBalance.filter(acc => 
        ['CASH', 'BANK', 'ACCOUNTS_RECEIVABLE', 'INVENTORY', 'FIXED_ASSETS'].includes(acc.accountType)
      ),
    },
    liabilities: {
      total: liabilities,
      breakdown: trialBalance.trialBalance.filter(acc =>
        ['ACCOUNTS_PAYABLE', 'LOANS', 'OTHER_LIABILITIES'].includes(acc.accountType)
      ),
    },
    equity: {
      total: equity,
    },
  };
};

export default {
  createLedgerEntry,
  getLedgerEntries,
  getAccountBalance,
  generateTrialBalance,
  generateProfitAndLoss,
  generateBalanceSheet,
};
