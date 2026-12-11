export interface SaleItemRow {
  key: string;
  name: string;
  unitName: string;
  quantity: number;
  // Omitted for summary rows, where one product may have been sold at several prices.
  unitPrice?: number;
  subtotal: number;
}

function formatMoney(n: number) {
  return n.toLocaleString("lo-LA");
}

export function SaleItemsTable({ rows }: { rows: SaleItemRow[] }) {
  const showUnitPrice = rows.some((r) => r.unitPrice !== undefined);

  return (
    <div className="overflow-x-auto rounded-control border border-border">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-surface-muted text-xs text-text-secondary">
            <th className="px-3 py-2 font-medium">ສິນຄ້າ</th>
            <th className="px-3 py-2 text-right font-medium">ຈຳນວນ</th>
            {showUnitPrice && <th className="px-3 py-2 text-right font-medium">ລາຄາ</th>}
            <th className="px-3 py-2 text-right font-medium">ລວມ</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-b border-border last:border-0">
              <td className="px-3 py-2 text-text-primary">{r.name}</td>
              <td className="whitespace-nowrap px-3 py-2 text-right text-text-primary">
                {formatMoney(r.quantity)} {r.unitName}
              </td>
              {showUnitPrice && (
                <td className="px-3 py-2 text-right text-text-secondary">
                  {r.unitPrice !== undefined ? formatMoney(r.unitPrice) : "-"}
                </td>
              )}
              <td className="whitespace-nowrap px-3 py-2 text-right font-medium text-text-primary">
                {formatMoney(r.subtotal)} ກີບ
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
