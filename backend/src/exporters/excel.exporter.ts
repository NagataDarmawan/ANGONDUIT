import ExcelJS from 'exceljs';
import {
  AssetReportRow,
  TransactionReportRow,
} from '../types/report.type.js';

export const buildPortfolioWorkbook = async (
  assets: AssetReportRow[],
  transactions: TransactionReportRow[]
): Promise<Buffer> => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'AngonDuit';
  workbook.created = new Date();

  const assetSheet = workbook.addWorksheet('Portofolio Aset');
  assetSheet.columns = [
    { header: 'Ticker', key: 'ticker', width: 15 },
    { header: 'Nama Aset', key: 'name', width: 28 },
    { header: 'Kategori', key: 'category', width: 20 },
    { header: 'Platform', key: 'platform', width: 18 },
    { header: 'Mata Uang', key: 'currency', width: 12 },
    { header: 'Total Unit', key: 'totalUnits', width: 16 },
    { header: 'Harga Rata-Rata', key: 'averagePrice', width: 18 },
    { header: 'Harga Pasar', key: 'currentPrice', width: 18 },
    { header: 'Total Modal', key: 'totalCapital', width: 20 },
    { header: 'Nilai Pasar', key: 'marketValue', width: 20 },
    { header: 'Unrealized P/L', key: 'unrealizedPnl', width: 20 },
  ];

  assetSheet.getRow(1).font = { bold: true };
  assets.forEach((row) => assetSheet.addRow(row));

  ['averagePrice', 'currentPrice', 'totalCapital', 'marketValue', 'unrealizedPnl'].forEach(
    (key) => {
      assetSheet.getColumn(key).numFmt = '#,##0.00';
    }
  );

  const trxSheet = workbook.addWorksheet('Riwayat Transaksi');
  trxSheet.columns = [
    { header: 'Tanggal', key: 'date', width: 15 },
    { header: 'Tipe', key: 'type', width: 14 },
    { header: 'Ticker', key: 'ticker', width: 15 },
    { header: 'Platform', key: 'platform', width: 18 },
    { header: 'Unit', key: 'units', width: 14 },
    { header: 'Harga', key: 'price', width: 18 },
    { header: 'Fee', key: 'fee', width: 15 },
    { header: 'Total Nominal', key: 'totalAmount', width: 20 },
    { header: 'Realized P/L', key: 'realizedPnl', width: 20 },
    { header: 'Catatan', key: 'notes', width: 30 },
  ];

  trxSheet.getRow(1).font = { bold: true };
  transactions.forEach((row) => trxSheet.addRow(row));

  ['price', 'fee', 'totalAmount', 'realizedPnl'].forEach((key) => {
    trxSheet.getColumn(key).numFmt = '#,##0.00';
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};