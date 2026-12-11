"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  PRODUCTS_PAGE_DATA,
  CREATE_PRODUCT,
  CREATE_CATEGORY,
  CREATE_UNIT,
} from "@/lib/products-queries";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { NumberInput } from "@/components/ui/NumberInput";
import { Card } from "@/components/ui/Card";
import { CreatableSelect } from "@/components/ui/CreatableSelect";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { LoadingState } from "@/components/ui/Spinner";
import { RemoteScanButton } from "@/components/ui/RemoteScanButton";
import { PackagingUnitsSection, PackagingUnitRow } from "@/components/products/PackagingUnitsSection";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="text-sm font-semibold text-text-primary">{children}</h2>;
}

export default function NewProductPage() {
  const router = useRouter();
  const { data, loading: loadingRefs, refetch } = useQuery(PRODUCTS_PAGE_DATA);
  const [createProduct, { loading: saving, error }] = useMutation(CREATE_PRODUCT, {
    refetchQueries: [{ query: PRODUCTS_PAGE_DATA }],
    awaitRefetchQueries: true,
  });
  const [createCategory] = useMutation(CREATE_CATEGORY);
  const [createUnit] = useMutation(CREATE_UNIT);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [barcode, setBarcode] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [retailPrice, setRetailPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [wholesaleMinQty, setWholesaleMinQty] = useState("5");
  const [stockQty, setStockQty] = useState("0");
  const [minStockAlert, setMinStockAlert] = useState("5");
  const [packagingUnits, setPackagingUnits] = useState<PackagingUnitRow[]>([]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const { data: result } = await createProduct({
      variables: {
        input: {
          name,
          barcode: barcode || null,
          imageUrl,
          categoryId,
          unitId,
          costPrice: Number(costPrice),
          retailPrice: Number(retailPrice),
          wholesalePrice: Number(wholesalePrice),
          wholesaleMinQty: Number(wholesaleMinQty),
          stockQty: Number(stockQty),
          minStockAlert: Number(minStockAlert),
          packagingUnits: packagingUnits
            .filter((u) => u.unitId && Number(u.factor) > 0)
            .map((u) => ({
              unitId: u.unitId,
              factor: Number(u.factor),
              costPrice: Number(u.costPrice),
              retailPrice: Number(u.retailPrice),
              wholesalePrice: Number(u.wholesalePrice),
              wholesaleMinQty: Number(u.wholesaleMinQty),
            })),
        },
      },
    });
    if (result?.createProduct) {
      router.push("/products");
    }
  }

  if (loadingRefs && !data) return <LoadingState />;

  const categories = data?.categories ?? [];
  const units = data?.units ?? [];

  return (
    <div className="flex min-h-screen flex-col p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-text-primary">ເພີ່ມສິນຄ້າ</h1>
        <p className="mt-1 text-sm text-text-secondary">ຕື່ມຂໍ້ມູນສິນຄ້າໃໝ່</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Card className="flex flex-col gap-6 p-6 lg:flex-row">
          {/* Left: image */}
          <ImageUpload value={imageUrl} onChange={setImageUrl} />

          {/* Right: fields */}
          <div className="flex flex-1 flex-col gap-6">
            <div className="flex flex-col gap-4">
              <SectionLabel>ຂໍ້ມູນທົ່ວໄປ</SectionLabel>
              <Input
                label="ຊື່ສິນຄ້າ"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <CreatableSelect
                  label="ໝວດໝູ່"
                  value={categoryId}
                  onChange={setCategoryId}
                  options={categories}
                  placeholder="ເລືອກໝວດໝູ່"
                  onCreate={async (newCatName) => {
                    const { data: res } = await createCategory({
                      variables: { input: { name: newCatName } },
                    });
                    if (!res?.createCategory) throw new Error("ບໍ່ສາມາດເພີ່ມໝວດໝູ່ໄດ້");
                    await refetch();
                    return res.createCategory;
                  }}
                />
                <CreatableSelect
                  label="ຫົວໜ່ວຍ"
                  value={unitId}
                  onChange={setUnitId}
                  options={units}
                  placeholder="ເລືອກຫົວໜ່ວຍ"
                  onCreate={async (newUnitName) => {
                    const { data: res } = await createUnit({
                      variables: { input: { name: newUnitName } },
                    });
                    if (!res?.createUnit) throw new Error("ບໍ່ສາມາດເພີ່ມຫົວໜ່ວຍໄດ້");
                    await refetch();
                    return res.createUnit;
                  }}
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-text-secondary">Barcode</label>
                  <div className="flex gap-2">
                    <Input
                      value={barcode}
                      onChange={(e) => setBarcode(e.target.value)}
                      placeholder="ບໍ່ບັງຄັບ"
                      className="min-w-0 flex-1"
                    />
                    <RemoteScanButton onScan={setBarcode} />
                  </div>
                </div>
              </div>
            </div>

            <div className="h-px bg-border" />

            <div className="flex flex-col gap-4">
              <SectionLabel>ລາຄາ</SectionLabel>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <NumberInput
                  label="ລາຄາຕົ້ນທຶນ"
                  value={costPrice}
                  onChange={setCostPrice}
                  required
                />
                <NumberInput
                  label="ລາຄາຍ່ອຍ"
                  value={retailPrice}
                  onChange={setRetailPrice}
                  required
                />
                <NumberInput
                  label="ລາຄາສົ່ງ"
                  value={wholesalePrice}
                  onChange={setWholesalePrice}
                  placeholder="ບໍ່ບັງຄັບ"
                />
              </div>
              <NumberInput
                label="ຊື້ຍົກຢ່າງໜ້ອຍ (ຫົວໜ່ວຍ) ຈຶ່ງໄດ້ລາຄາສົ່ງ"
                value={wholesaleMinQty}
                onChange={setWholesaleMinQty}
                required
                className="sm:max-w-64"
              />
            </div>

            <div className="h-px bg-border" />

            <div className="flex flex-col gap-4">
              <SectionLabel>ຫົວໜ່ວຍການຂາຍເພີ່ມເຕີມ</SectionLabel>
              <p className="text-sm text-text-secondary">
                ສຳລັບສິນຄ້າທີ່ຂາຍໄດ້ຫຼາຍຫົວໜ່ວຍ ເຊັ່ນ ຊື້ເປັນແກັດ ແຕ່ຂາຍແຍກເປັນຕຸກ — ຫົວໜ່ວຍຂ້າງເທິງແມ່ນຫົວໜ່ວຍພື້ນຖານ
                (ໃຊ້ນັບສະຕັອກ), ຫົວໜ່ວຍທີ່ເພີ່ມນີ້ຄືຫົວໜ່ວຍທາງເລືອກອື່ນທີ່ຂາຍໄດ້.
              </p>
              <PackagingUnitsSection
                rows={packagingUnits}
                onChange={setPackagingUnits}
                units={units}
                onCreateUnit={async (newUnitName) => {
                  const { data: res } = await createUnit({
                    variables: { input: { name: newUnitName } },
                  });
                  if (!res?.createUnit) throw new Error("ບໍ່ສາມາດເພີ່ມຫົວໜ່ວຍໄດ້");
                  await refetch();
                  return res.createUnit;
                }}
              /> 
            </div>

            <div className="h-px bg-border" />

            <div className="flex flex-col gap-4">
              <SectionLabel>ສະຕັອກ</SectionLabel>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <NumberInput
                  label="ຈຳນວນເລີ່ມຕົ້ນ"
                  value={stockQty}
                  onChange={setStockQty}
                  required
                />
                <NumberInput
                  label="ເຕືອນເມື່ອເຫຼືອ"
                  value={minStockAlert}
                  onChange={setMinStockAlert}
                  required
                />
              </div>
            </div>
          </div>
        </Card>

        {error && (
          <div className="rounded-control bg-danger-bg px-3.5 py-2.5 text-sm text-danger">
            {error.message}
          </div>
        )}

        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? "ກຳລັງບັນທຶກ..." : "ບັນທຶກສິນຄ້າ"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push("/products")}>
            ຍົກເລີກ
          </Button>
        </div>
      </form>
    </div>
  );
}
