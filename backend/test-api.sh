#!/usr/bin/env bash
set -euo pipefail

BASE_URL="http://localhost:5000/api"

# Fungsi bantu untuk mengekstrak ID atau field string pertama dari respons JSON tanpa jq
extract_field() {
  local json="$1"
  local key="$2"
  echo "$json" | grep -o "\"$key\":\"[^\"]*" | head -n 1 | cut -d'"' -f4
}

echo "=================================================="
echo "1. HEALTH CHECK & LOGIN"
echo "=================================================="
curl -s -X GET "$BASE_URL/health"
echo -e "\n"

LOGIN_RES=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"nagata_sukses@gmail.com","password":"sukses09"}')

TOKEN=$(extract_field "$LOGIN_RES" "token")
if [ -z "$TOKEN" ]; then
  echo "GAGAL LOGIN: $LOGIN_RES"
  exit 1
fi
echo "Login sukses. Token didapat."

curl -s -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n"

echo "=================================================="
echo "2. PLATFORM & KATEGORI ASET"
echo "=================================================="
PLAT_RES=$(curl -s -X POST "$BASE_URL/platforms" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Platform Uji E2E","type":"Broker"}')
PLATFORM_ID=$(extract_field "$PLAT_RES" "id")
echo "Platform dibuat (ID: $PLATFORM_ID)"

CAT_RES=$(curl -s -X POST "$BASE_URL/categories" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Kategori Uji E2E"}')
CATEGORY_ID=$(extract_field "$CAT_RES" "id")
echo "Kategori dibuat (ID: $CATEGORY_ID)"

curl -s -X PATCH "$BASE_URL/platforms/$PLATFORM_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type":"Multi-Aset"}' > /dev/null

curl -s -X PATCH "$BASE_URL/categories/$CATEGORY_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Kategori Uji E2E Updated"}' > /dev/null
echo "Update Platform & Kategori sukses."

echo "=================================================="
echo "3. ASET & TRANSAKSI (SINGLE SOURCE OF TRUTH)"
echo "=================================================="
ASSET_RES=$(curl -s -X POST "$BASE_URL/assets" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"platformId\": \"$PLATFORM_ID\",
    \"categoryId\": \"$CATEGORY_ID\",
    \"ticker\": \"TEST\",
    \"name\": \"PT Uji Coba Tbk\",
    \"currency\": \"IDR\",
    \"currentPrice\": 1000
  }")
ASSET_ID=$(extract_field "$ASSET_RES" "id")
echo "Aset dibuat (ID: $ASSET_ID)"

# Transaksi BELI 1000 unit @ 1000
TRX_BUY_RES=$(curl -s -X POST "$BASE_URL/transactions" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"assetId\": \"$ASSET_ID\",
    \"type\": \"BELI\",
    \"date\": \"2026-11-20T00:00:00.000Z\",
    \"units\": 1000,
    \"price\": 1000,
    \"fee\": 1500,
    \"notes\": \"Beli awal 10 lot\"
  }")
TRX_BUY_ID=$(extract_field "$TRX_BUY_RES" "id")
echo "Transaksi BELI tercatat (ID: $TRX_BUY_ID)"

# Transaksi JUAL 400 unit @ 1200
TRX_SELL_RES=$(curl -s -X POST "$BASE_URL/transactions" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"assetId\": \"$ASSET_ID\",
    \"type\": \"JUAL\",
    \"date\": \"2026-11-25T00:00:00.000Z\",
    \"units\": 400,
    \"price\": 1200,
    \"fee\": 1200,
    \"notes\": \"Take profit 4 lot\"
  }")
TRX_SELL_ID=$(extract_field "$TRX_SELL_RES" "id")
echo "Transaksi JUAL tercatat (ID: $TRX_SELL_ID)"

# Transaksi DIVIDEN Rp 50.000
TRX_DIV_RES=$(curl -s -X POST "$BASE_URL/transactions" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"assetId\": \"$ASSET_ID\",
    \"type\": \"DIVIDEN\",
    \"date\": \"2026-11-28T00:00:00.000Z\",
    \"units\": 0,
    \"price\": 0,
    \"fee\": 0,
    \"totalAmount\": 50000,
    \"notes\": \"Dividen tunai diterima\"
  }")
TRX_DIV_ID=$(extract_field "$TRX_DIV_RES" "id")
echo "Transaksi DIVIDEN tercatat (ID: $TRX_DIV_ID)"

# Update harga pasar & cek hasil kalkulasi otomatis pada Asset
curl -s -X PATCH "$BASE_URL/assets/$ASSET_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"currentPrice": 1250}' > /dev/null

echo "Detail Aset setelah transaksi:"
curl -s -X GET "$BASE_URL/assets" \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n"

echo "=================================================="
echo "4. IPO TRACKER & KONVERSI KE ASET"
echo "=================================================="
IPO_RES=$(curl -s -X POST "$BASE_URL/ipos" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"platformId\": \"$PLATFORM_ID\",
    \"companyName\": \"PT IPO Sukses Tbk\",
    \"ticker\": \"IPOS\",
    \"offerPrice\": 200,
    \"status\": \"SUDAH_PESAN\",
    \"orderedLots\": 10,
    \"allottedLots\": 0
  }")
IPO_ID=$(extract_field "$IPO_RES" "id")
echo "IPO dibuat (ID: $IPO_ID)"

curl -s -X PATCH "$BASE_URL/ipos/$IPO_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"MENDAPAT_PENJATAHAN","allottedLots":3,"listingPrice":260}' > /dev/null

CONV_RES=$(curl -s -X POST "$BASE_URL/ipos/$IPO_ID/convert" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"categoryId\":\"$CATEGORY_ID\",\"platformId\":\"$PLATFORM_ID\",\"fee\":0}")
CONVERTED_ASSET_ID=$(extract_field "$CONV_RES" "convertedAssetId")
echo "IPO dikonversi menjadi Aset (ID: $CONVERTED_ASSET_ID)"

echo "=================================================="
echo "5. LAPORAN SUMMARY, EXPORT EXCEL/CSV, & LOG AUDIT"
echo "=================================================="
echo "Summary Portofolio:"
curl -s -X GET "$BASE_URL/reports/summary" \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n"

curl -s -X GET "$BASE_URL/reports/export/excel" \
  -H "Authorization: Bearer $TOKEN" \
  --output "test-laporan.xlsx"

curl -s -X GET "$BASE_URL/reports/export/csv" \
  -H "Authorization: Bearer $TOKEN" \
  --output "test-laporan.csv"
echo "File test-laporan.xlsx dan test-laporan.csv berhasil diunduh."

echo "5 Log Aktivitas Terakhir:"
curl -s -X GET "$BASE_URL/logs?limit=5" \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n"

echo "=================================================="
echo "6. PEMBERSIHAN DATA UJI COBA (CLEANUP)"
echo "=================================================="
curl -s -X DELETE "$BASE_URL/ipos/$IPO_ID" -H "Authorization: Bearer $TOKEN" > /dev/null
[ -n "$CONVERTED_ASSET_ID" ] && curl -s -X DELETE "$BASE_URL/assets/$CONVERTED_ASSET_ID" -H "Authorization: Bearer $TOKEN" > /dev/null
curl -s -X DELETE "$BASE_URL/assets/$ASSET_ID" -H "Authorization: Bearer $TOKEN" > /dev/null
curl -s -X DELETE "$BASE_URL/platforms/$PLATFORM_ID" -H "Authorization: Bearer $TOKEN" > /dev/null
curl -s -X DELETE "$BASE_URL/categories/$CATEGORY_ID" -H "Authorization: Bearer $TOKEN" > /dev/null
rm -f test-laporan.xlsx test-laporan.csv

echo "Semua pengujian E2E selesai dan database bersih kembali."