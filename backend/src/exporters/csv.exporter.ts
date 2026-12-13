import {
  AssetReportRow,
  TransactionReportRow,
} from '../types/report.type.js';

const escapeCsvValue = (value: string | number): string => {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const toCsvSection = (headers: string[], rows: (string | number)[][]): string => {
  const headerLine = headers.map(escapeCsvValue).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvValue).join(','));
  return [headerLine, ...dataLines].join('\r\n');
};

export const buildPortfolioCsv = (
  assets: AssetReportRow[],
  transactions: TransactionReportRow[]
): Buffer => {
  const assetSection = toCsvSection(
    [
      'Ticker',
      'Nama Aset',
      'Kategori',
      'Platform',
      'Mata Uang',
      'Total Unit',
      'Harga Rata-Rata',
      'Harga Pasar',
      'Total Modal',
      'Nilai Pasar',
      'Unrealized P/L',
    ],
    assets.map((a) => [
      a.ticker,
      a.name,
      a.category,
      a.platform,
      a.currency,
      a.totalUnits,
      a.averagePrice,
      a.currentPrice,
      a.totalCapital,
      a.marketValue,
      a.unrealizedPnl,
    ])
  );

  const transactionSection = toCsvSection(
    [
      'Tanggal',
      'Tipe',
      'Ticker',
      'Platform',
      'Unit',
      'Harga',
      'Fee',
      'Total Nominal',
      'Realized P/L',
      'Catatan',
    ],
    transactions.map((t) => [
      t.date,
      t.type,
      t.ticker,
      t.platform,
      t.units,
      t.price,
      t.fee,
      t.totalAmount,
      t.realizedPnl,
      t.notes,
    ])
  );

  const combined = `\uFEFF=== PORTOFOLIO ASET ===\r\n${assetSection}\r\n\r\n=== RIWAYAT TRANSAKSI ===\r\n${transactionSection}`;
  return Buffer.from(combined, 'utf-8');
};