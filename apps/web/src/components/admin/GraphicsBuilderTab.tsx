import { useState, useRef, useCallback } from "react"
import { useQuery, useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  Upload,
  Image,
  Check,
  X,
  Wand2,
  ChevronRight,
  ChevronLeft,
  Loader2,
  ShoppingBag,
} from "lucide-react"
import { api } from "@/lib/api"
import { PageHeader, Card, Btn, Field, inputClass } from "@/components/admin/AdminUI"

// ── Types ─────────────────────────────────────────────────────────────────────

interface PlacementDef {
  key: string
  label: string
  width: string
  height: string
  required: boolean
}

interface BuilderTemplate {
  id: string
  label: string
  brand: string
  catalogProductId: number
  placements: PlacementDef[]
  sizes: readonly string[]
  defaultColors: readonly string[]
}

interface PlacementFile {
  fileId: number
  localUrl: string
  thumbnailUrl?: string | null
  filename?: string
}

interface VariantSelection {
  size: string
  color: string
  catalogVariantId: number
  selected: boolean
}

interface CreatedProduct {
  id: string
  title: string
  printfulSyncProductId: number
}

// ── Step indicator ─────────────────────────────────────────────────────────────

const STEPS = ["Pick Template", "Upload Art", "Choose Variants", "Review & Publish"] as const

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {STEPS.map((label, i) => {
        const idx = i + 1
        const done = current > idx
        const active = current === idx
        return (
          <div key={label} className="flex items-center">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-display font-bold border transition-all ${
                  done
                    ? "bg-toxic border-toxic text-black"
                    : active
                    ? "border-toxic text-toxic"
                    : "border-edge text-white/30"
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : idx}
              </div>
              <span
                className={`text-xs font-display uppercase tracking-wider hidden sm:block ${
                  active ? "text-toxic" : done ? "text-white/60" : "text-white/30"
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-8 h-px mx-2 ${current > idx ? "bg-toxic/60" : "bg-edge"}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Step 1: Template picker ───────────────────────────────────────────────────

function TemplatePicker({
  templates,
  selected,
  onSelect,
}: {
  templates: BuilderTemplate[]
  selected: BuilderTemplate | null
  onSelect: (t: BuilderTemplate) => void
}) {
  const ICONS: Record<string, string> = {
    tshirt: "👕",
    hoodie: "🧥",
    snapback: "🧢",
    sticker: "🏷️",
  }
  return (
    <div>
      <h2 className="font-display font-bold uppercase text-sm tracking-widest text-white/60 mb-4">
        Select a product type
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {templates.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(t)}
            className={`p-5 rounded border text-left transition-all ${
              selected?.id === t.id
                ? "border-toxic bg-toxic/10 text-toxic"
                : "border-edge hover:border-white/40 text-white/70 hover:text-white bg-surface"
            }`}
          >
            <div className="text-3xl mb-3">{ICONS[t.id] ?? "📦"}</div>
            <div className="font-display font-bold text-sm uppercase tracking-wider">
              {t.label}
            </div>
            <div className="text-xs text-white/40 mt-1">{t.brand}</div>
            <div className="text-xs text-white/30 mt-2">
              {t.placements.length} placement{t.placements.length !== 1 ? "s" : ""}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Drop zone for one placement ───────────────────────────────────────────────

function PlacementDropZone({
  placement,
  file,
  uploading,
  onFile,
  onRemove,
}: {
  placement: PlacementDef
  file: PlacementFile | null
  uploading: boolean
  onFile: (f: File) => void
  onRemove: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const dropped = e.dataTransfer.files[0]
      if (dropped) onFile(dropped)
    },
    [onFile]
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const picked = e.target.files?.[0]
      if (picked) onFile(picked)
      e.target.value = ""
    },
    [onFile]
  )

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-display uppercase tracking-widest text-white/60">
            {placement.label}
          </span>
          {placement.required && (
            <span className="ml-1 text-[9px] text-toxic uppercase tracking-widest font-display">
              required
            </span>
          )}
          <div className="text-[10px] text-white/30 mt-0.5">
            {placement.width} × {placement.height}
          </div>
        </div>
        {file && (
          <button
            onClick={onRemove}
            className="p-1.5 text-white/40 hover:text-red-400 transition-colors"
            title="Remove"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {file ? (
        <div className="relative rounded border border-toxic/40 overflow-hidden bg-surface aspect-square flex items-center justify-center">
          {file.thumbnailUrl ? (
            <img
              src={file.thumbnailUrl}
              alt={placement.label}
              className="w-full h-full object-contain p-2"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-toxic/60">
              <Image className="w-8 h-8" />
              <span className="text-[10px] font-display truncate max-w-[90%]">
                {file.filename ?? "uploaded"}
              </span>
            </div>
          )}
          <div className="absolute top-1 right-1 bg-toxic rounded-full p-0.5">
            <Check className="w-3 h-3 text-black" />
          </div>
          <button
            onClick={() => inputRef.current?.click()}
            className="absolute bottom-1 right-1 text-[9px] font-display uppercase tracking-widest bg-black/60 text-white/60 hover:text-white px-2 py-1 rounded transition-colors"
          >
            Replace
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`aspect-square rounded border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
            dragOver
              ? "border-toxic bg-toxic/10 text-toxic"
              : "border-edge text-white/30 hover:border-white/40 hover:text-white/50"
          }`}
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <>
              <Upload className="w-6 h-6" />
              <span className="text-[10px] font-display uppercase tracking-widest text-center px-2">
                Drop or click
              </span>
              <span className="text-[9px] text-white/20">PNG / JPG / SVG · max 10 MB</span>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  )
}

// ── Step 2: Upload art ────────────────────────────────────────────────────────

function ArtUploadStep({
  template,
  placementFiles,
  onPlacementFile,
  onRemovePlacement,
}: {
  template: BuilderTemplate
  placementFiles: Record<string, PlacementFile>
  onPlacementFile: (key: string, file: PlacementFile) => void
  onRemovePlacement: (key: string) => void
}) {
  const [uploading, setUploading] = useState<Record<string, boolean>>({})

  async function handleFile(key: string, file: File) {
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File exceeds 10 MB limit")
      return
    }
    setUploading((u) => ({ ...u, [key]: true }))
    try {
      const form = new FormData()
      form.append("file", file)
      const result = await api<{
        localUrl: string
        printfulFileId: number
        thumbnailUrl?: string | null
        filename?: string
      }>("/api/admin/merch/builder/upload", { method: "POST", body: form })
      onPlacementFile(key, {
        fileId: result.printfulFileId,
        localUrl: result.localUrl,
        thumbnailUrl: result.thumbnailUrl,
        filename: result.filename,
      })
      toast.success(`${key} uploaded`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed")
    } finally {
      setUploading((u) => ({ ...u, [key]: false }))
    }
  }

  return (
    <div>
      <h2 className="font-display font-bold uppercase text-sm tracking-widest text-white/60 mb-4">
        Upload art per placement — {template.label}
      </h2>
      <p className="text-xs text-white/40 mb-6">
        Optional placements are skipped if no art is uploaded. At least one is required.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {template.placements.map((p) => (
          <PlacementDropZone
            key={p.key}
            placement={p}
            file={placementFiles[p.key] ?? null}
            uploading={!!uploading[p.key]}
            onFile={(f) => handleFile(p.key, f)}
            onRemove={() => onRemovePlacement(p.key)}
          />
        ))}
      </div>
    </div>
  )
}

// ── Step 3: Variant grid ──────────────────────────────────────────────────────

const PLACEHOLDER_VARIANT_BASE = 10000 // offset so variants can be typed without a live catalog

function buildDefaultVariants(template: BuilderTemplate): VariantSelection[] {
  const variants: VariantSelection[] = []
  let id = PLACEHOLDER_VARIANT_BASE
  for (const size of template.sizes) {
    for (const color of template.defaultColors) {
      variants.push({
        size,
        color,
        catalogVariantId: id++,
        selected: true,
      })
    }
  }
  return variants
}

function VariantGrid({
  template,
  variants,
  onChange,
}: {
  template: BuilderTemplate
  variants: VariantSelection[]
  onChange: (v: VariantSelection[]) => void
}) {
  function toggle(size: string, color: string) {
    onChange(
      variants.map((v) =>
        v.size === size && v.color === color ? { ...v, selected: !v.selected } : v
      )
    )
  }

  function toggleAll(on: boolean) {
    onChange(variants.map((v) => ({ ...v, selected: on })))
  }

  const allSelected = variants.every((v) => v.selected)
  const anySelected = variants.some((v) => v.selected)

  // Unique colors present in this set
  const colors = [...new Set(variants.map((v) => v.color))]

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold uppercase text-sm tracking-widest text-white/60">
          Choose variants — {template.label}
        </h2>
        <div className="flex gap-2">
          <Btn
            variant="ghost"
            onClick={() => toggleAll(true)}
            disabled={allSelected}
            className="text-xs px-3 py-1.5"
          >
            All
          </Btn>
          <Btn
            variant="ghost"
            onClick={() => toggleAll(false)}
            disabled={!anySelected}
            className="text-xs px-3 py-1.5"
          >
            None
          </Btn>
        </div>
      </div>

      <p className="text-xs text-white/40 mb-4">
        Catalog variant IDs are placeholders — confirm against your Printful account before
        creating. You can map them via the Printful catalog API.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              <th className="text-left py-2 pr-4 text-[10px] font-display uppercase tracking-widest text-white/40">
                Size
              </th>
              {colors.map((c) => (
                <th
                  key={c}
                  className="py-2 px-3 text-[10px] font-display uppercase tracking-widest text-white/40"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {template.sizes.map((size) => (
              <tr key={size} className="border-t border-edge">
                <td className="py-2 pr-4 font-display text-xs text-white/70">{size}</td>
                {colors.map((color) => {
                  const v = variants.find((x) => x.size === size && x.color === color)
                  if (!v) return <td key={color} className="py-2 px-3 text-center text-white/20">—</td>
                  return (
                    <td key={color} className="py-2 px-3 text-center">
                      <button
                        onClick={() => toggle(size, color)}
                        className={`w-6 h-6 rounded border transition-all flex items-center justify-center mx-auto ${
                          v.selected
                            ? "bg-toxic border-toxic"
                            : "border-edge hover:border-white/40"
                        }`}
                      >
                        {v.selected && <Check className="w-3.5 h-3.5 text-black" />}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Step 4: Review & price ────────────────────────────────────────────────────

const BASE_COST_ESTIMATES: Record<string, number> = {
  tshirt: 14.0,
  hoodie: 22.0,
  snapback: 17.0,
  sticker: 3.5,
}

function ReviewStep({
  template,
  placementFiles,
  variants,
  productName,
  setProductName,
  retailPrice,
  setRetailPrice,
  currency,
  setCurrency,
  onSubmit,
  submitting,
}: {
  template: BuilderTemplate
  placementFiles: Record<string, PlacementFile>
  variants: VariantSelection[]
  productName: string
  setProductName: (s: string) => void
  retailPrice: number
  setRetailPrice: (n: number) => void
  currency: string
  setCurrency: (s: string) => void
  onSubmit: () => void
  submitting: boolean
}) {
  const baseCost = BASE_COST_ESTIMATES[template.id] ?? 15
  const suggested = Math.round(baseCost * 2.5 * 100) / 100
  const filledPlacements = Object.entries(placementFiles).filter(([, v]) => v != null)
  const selectedVariants = variants.filter((v) => v.selected)

  return (
    <div className="space-y-6">
      <h2 className="font-display font-bold uppercase text-sm tracking-widest text-white/60">
        Review & set price
      </h2>

      <div className="grid sm:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <Field label="Product name">
            <input
              className={inputClass}
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder={`${template.label} — CrazyFisher`}
            />
          </Field>

          <Field
            label="Retail price (USD)"
            hint={`Suggested: $${suggested.toFixed(2)} (base cost × 2.5 = $${baseCost.toFixed(2)} × 2.5)`}
          >
            <div className="flex gap-2">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="px-3 py-2 rounded bg-base border border-edge focus:border-toxic outline-none text-sm text-white/70"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="CAD">CAD</option>
              </select>
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                value={retailPrice}
                onChange={(e) => setRetailPrice(parseFloat(e.target.value) || 0)}
              />
            </div>
          </Field>
        </Card>

        <Card className="space-y-3">
          <div className="font-display text-xs uppercase tracking-widest text-white/40 mb-3">
            Summary
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-white/50">Template</span>
              <span className="font-display">{template.label}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Placements</span>
              <span className="font-display">
                {filledPlacements.length} of {template.placements.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Variants</span>
              <span className="font-display">{selectedVariants.length} selected</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Status</span>
              <span className="font-display text-white/40">Draft (unpublished)</span>
            </div>
          </div>

          <div className="pt-3 border-t border-edge text-xs text-white/30 space-y-1">
            <p>• Product is created as a draft — publish from the Merch tab.</p>
            <p>• Printful generates mockup images automatically.</p>
            <p>• Base cost charged on fulfillment only (zero upfront).</p>
          </div>
        </Card>
      </div>

      <div className="flex justify-end">
        <Btn
          variant="toxic"
          onClick={onSubmit}
          disabled={
            submitting ||
            !productName.trim() ||
            filledPlacements.length === 0 ||
            selectedVariants.length === 0
          }
          className="flex items-center gap-2 px-6 py-3"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Wand2 className="w-4 h-4" />
          )}
          {submitting ? "Creating product…" : "Create Product"}
        </Btn>
      </div>
    </div>
  )
}

// ── Success modal ─────────────────────────────────────────────────────────────

function SuccessModal({
  product,
  onClose,
}: {
  product: CreatedProduct
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-toxic/40 rounded-lg p-8 max-w-md w-full space-y-4 text-center">
        <div className="w-14 h-14 rounded-full bg-toxic/20 border border-toxic/40 flex items-center justify-center mx-auto">
          <Check className="w-7 h-7 text-toxic" />
        </div>
        <h3 className="font-display font-black uppercase text-xl tracking-tight">
          Product Created!
        </h3>
        <p className="text-white/60 text-sm">
          <span className="text-white font-display">{product.title}</span> has been created in
          Printful and saved as a draft. Publish it from the Merch tab.
        </p>
        <p className="text-xs text-white/30">
          Printful sync ID: #{product.printfulSyncProductId}
        </p>
        <div className="flex gap-3 justify-center pt-2">
          <a
            href="/admin/merch"
            className="btn-toxic flex items-center gap-2 px-5 py-2.5 text-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            Go to Merch Tab
          </a>
          <Btn variant="ghost" onClick={onClose} className="px-5 py-2.5 text-sm">
            Build Another
          </Btn>
        </div>
      </div>
    </div>
  )
}

// ── Main tab ──────────────────────────────────────────────────────────────────

export function GraphicsBuilderTab() {
  const [step, setStep] = useState(1)
  const [selectedTemplate, setSelectedTemplate] = useState<BuilderTemplate | null>(null)
  const [placementFiles, setPlacementFiles] = useState<Record<string, PlacementFile>>({})
  const [variants, setVariants] = useState<VariantSelection[]>([])
  const [productName, setProductName] = useState("")
  const [retailPrice, setRetailPrice] = useState(35)
  const [currency, setCurrency] = useState("USD")
  const [createdProduct, setCreatedProduct] = useState<CreatedProduct | null>(null)

  const { data: templates = [], isLoading: templatesLoading } = useQuery<BuilderTemplate[]>({
    queryKey: ["builder-templates"],
    queryFn: () => api("/api/admin/merch/builder/templates"),
  })

  const createMut = useMutation({
    mutationFn: (body: unknown) =>
      api<CreatedProduct>("/api/admin/merch/builder/create", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: (product) => {
      setCreatedProduct(product)
      toast.success("Product created! Review it in the Merch tab.")
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to create product"),
  })

  function selectTemplate(t: BuilderTemplate) {
    setSelectedTemplate(t)
    setVariants(buildDefaultVariants(t))
    setPlacementFiles({})
    setProductName(`${t.label} — CrazyFisher`)
    const base = BASE_COST_ESTIMATES[t.id] ?? 15
    setRetailPrice(Math.round(base * 2.5 * 100) / 100)
  }

  function canAdvance(): boolean {
    if (step === 1) return !!selectedTemplate
    if (step === 2) return Object.values(placementFiles).some(Boolean)
    if (step === 3) return variants.some((v) => v.selected)
    return false
  }

  function handleCreate() {
    if (!selectedTemplate) return
    const filledPlacements: Record<string, { fileId: number; localUrl: string }> = {}
    for (const [key, pf] of Object.entries(placementFiles)) {
      if (pf) filledPlacements[key] = { fileId: pf.fileId, localUrl: pf.localUrl }
    }
    const selectedVariants = variants
      .filter((v) => v.selected)
      .map((v) => ({
        size: v.size,
        color: v.color,
        catalogVariantId: v.catalogVariantId,
      }))

    createMut.mutate({
      templateId: selectedTemplate.id,
      productName: productName.trim() || `${selectedTemplate.label} — CrazyFisher`,
      retailPrice,
      currency,
      placements: filledPlacements,
      variants: selectedVariants,
    })
  }

  function resetBuilder() {
    setStep(1)
    setSelectedTemplate(null)
    setPlacementFiles({})
    setVariants([])
    setProductName("")
    setCreatedProduct(null)
  }

  return (
    <div>
      {createdProduct && (
        <SuccessModal product={createdProduct} onClose={resetBuilder} />
      )}

      <PageHeader
        title="Graphics Builder"
        subtitle="Upload artwork and create Printful products automatically — no dashboard required"
      />

      <StepIndicator current={step} />

      {templatesLoading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-24 bg-white/5 rounded animate-pulse" />
          ))}
        </div>
      ) : (
        <Card className="space-y-8">
          {step === 1 && (
            <TemplatePicker
              templates={templates}
              selected={selectedTemplate}
              onSelect={selectTemplate}
            />
          )}

          {step === 2 && selectedTemplate && (
            <ArtUploadStep
              template={selectedTemplate}
              placementFiles={placementFiles}
              onPlacementFile={(key, pf) =>
                setPlacementFiles((prev) => ({ ...prev, [key]: pf }))
              }
              onRemovePlacement={(key) => {
                setPlacementFiles((prev) => {
                  const next = { ...prev }
                  delete next[key]
                  return next
                })
              }}
            />
          )}

          {step === 3 && selectedTemplate && (
            <VariantGrid
              template={selectedTemplate}
              variants={variants}
              onChange={setVariants}
            />
          )}

          {step === 4 && selectedTemplate && (
            <ReviewStep
              template={selectedTemplate}
              placementFiles={placementFiles}
              variants={variants}
              productName={productName}
              setProductName={setProductName}
              retailPrice={retailPrice}
              setRetailPrice={setRetailPrice}
              currency={currency}
              setCurrency={setCurrency}
              onSubmit={handleCreate}
              submitting={createMut.isPending}
            />
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-edge">
            <Btn
              variant="ghost"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="flex items-center gap-2 text-xs px-4 py-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </Btn>

            {step < 4 && (
              <Btn
                variant="toxic"
                onClick={() => setStep((s) => Math.min(4, s + 1))}
                disabled={!canAdvance()}
                className="flex items-center gap-2 text-xs px-4 py-2"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Btn>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
