"use client";

import { useMemo, useState } from "react";
import {
  defaultContentPages,
  defaultProgramSettings,
  demoBatches,
  demoCategories,
  demoMemberTransactions,
  demoMembers,
  demoProducts,
  demoRedemptions,
  demoRewards,
} from "@/lib/admin-demo-data";
import { recentBatches, scanChart, summaryStats } from "@/lib/dashboard-data";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

function downloadCsv(filename, rows) {
  const contents = rows
    .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([`\uFEFF${contents}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function Panel({ children, className = "" }) {
  return <section className={`panel manage-panel ${className}`}>{children}</section>;
}

function EmptyState({ icon = "bi-inbox", title, children }) {
  return (
    <div className="manage-empty">
      <i className={`bi ${icon}`} aria-hidden="true" />
      <strong>{title}</strong>
      <span>{children}</span>
    </div>
  );
}

function InlineNotice({ children }) {
  if (!children) return null;
  return (
    <div className="manage-notice" role="status">
      <i className="bi bi-info-circle" aria-hidden="true" />
      {children}
    </div>
  );
}

function Dialog({ title, onClose, children, size = "" }) {
  return (
    <div
      className="manage-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`manage-modal ${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-modal-title"
      >
        <div className="manage-modal-header">
          <h2 id="manage-modal-title">{title}</h2>
          <button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}>
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="manage-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function TextInput(props) {
  return <input className="manage-input" {...props} />;
}

function SelectInput(props) {
  return <select {...props} className={`manage-input ${props.className || ""}`.trim()} />;
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      className={`manage-toggle${checked ? " is-on" : ""}`}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
    >
      <span />
    </button>
  );
}

function RowActions({ onEdit, onDelete }) {
  return (
    <div className="row-actions">
      <button className="icon-button small" type="button" aria-label="Edit" onClick={onEdit}>
        <i className="bi bi-pencil" aria-hidden="true" />
      </button>
      <button className="icon-button small danger" type="button" aria-label="Delete" onClick={onDelete}>
        <i className="bi bi-trash3" aria-hidden="true" />
      </button>
    </div>
  );
}

function StatusBadge({ active }) {
  return <span className={`manage-status${active ? " active" : " inactive"}`}>{active ? "Active" : "Inactive"}</span>;
}

function ProductForm({ product, categories, onClose, onSave }) {
  const [values, setValues] = useState(product || {
    name: "",
    categoryId: categories[0]?.id || "",
    price: "",
    image: "",
    description: "",
    pointsPerScan: 25,
    active: true,
    featured: false,
  });

  function update(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onSave({
      ...values,
      name: values.name.trim(),
      price: Number(values.price),
      pointsPerScan: Number(values.pointsPerScan),
    });
  }

  return (
    <Dialog title={product ? "Edit product" : "Add product"} onClose={onClose}>
      <form className="manage-form" onSubmit={submit}>
        <div className="manage-form-grid">
          <Field label="Product name">
            <TextInput required maxLength={100} value={values.name} onChange={(event) => update("name", event.target.value)} />
          </Field>
          <Field label="Category">
            <SelectInput required value={values.categoryId} onChange={(event) => update("categoryId", event.target.value)}>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </SelectInput>
          </Field>
          <Field label="Rate (INR)">
            <TextInput required type="number" min="0.01" step="0.01" value={values.price} onChange={(event) => update("price", event.target.value)} />
          </Field>
          <Field label="Points per scan">
            <TextInput required type="number" min="1" step="1" value={values.pointsPerScan} onChange={(event) => update("pointsPerScan", event.target.value)} />
          </Field>
          <Field label="Product image" hint="The selected image will upload when the backend is connected.">
            <TextInput type="file" accept="image/*" onChange={(event) => update("image", event.target.files?.[0]?.name || values.image)} />
          </Field>
          <Field label="Description">
            <TextInput maxLength={280} value={values.description} onChange={(event) => update("description", event.target.value)} />
          </Field>
        </div>
        <div className="manage-form-switches">
          <label><input type="checkbox" checked={values.active} onChange={(event) => update("active", event.target.checked)} /> Active</label>
          <label><input type="checkbox" checked={values.featured} onChange={(event) => update("featured", event.target.checked)} /> Featured</label>
        </div>
        <div className="manage-modal-footer">
          <button className="button-secondary" type="button" onClick={onClose}>Cancel</button>
          <button className="button-primary" type="submit">{product ? "Save changes" : "Add product"}</button>
        </div>
      </form>
    </Dialog>
  );
}

function ProductsPage({ products, setProducts, categories, search, onNotice }) {
  const [dialogProduct, setDialogProduct] = useState(undefined);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const filtered = useMemo(() => products.filter((product) => {
    const category = categories.find((item) => item.id === product.categoryId)?.name || "";
    const matchesSearch = `${product.name} ${category}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesSearch && (categoryFilter === "all" || product.categoryId === categoryFilter);
  }), [products, categories, search, categoryFilter]);

  function saveProduct(product) {
    if (product.id) {
      setProducts((current) => current.map((item) => item.id === product.id ? product : item));
      onNotice("Product changes saved in this demo session.");
    } else {
      setProducts((current) => [{ ...product, id: makeId("prd") }, ...current]);
      onNotice("Product added to the demo catalog.");
    }
    setDialogProduct(undefined);
  }

  function deleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}" from the demo catalog?`)) return;
    setProducts((current) => current.filter((item) => item.id !== product.id));
    onNotice("Product removed from the demo catalog.");
  }

  return (
    <>
      <div className="manage-toolbar">
        <div className="manage-toolbar-copy"><strong>Product catalog</strong><span>{filtered.length} products</span></div>
        <div className="manage-toolbar-actions">
          <SelectInput aria-label="Filter products by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="all">All categories</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </SelectInput>
          <button className="button-primary" type="button" disabled={categories.length === 0} onClick={() => setDialogProduct(null)}>
            <i className="bi bi-plus-lg" aria-hidden="true" /> Add product
          </button>
        </div>
      </div>
      <InlineNotice>{!categories.length ? "Create a category before adding products." : null}</InlineNotice>
      <Panel>
        {filtered.length ? (
          <div className="manage-table-wrap">
            <table className="manage-table">
              <thead><tr><th>Product</th><th>Category</th><th>Rate</th><th>Points / scan</th><th>Featured</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td><span className="table-main"><span className="product-placeholder"><i className="bi bi-box-seam" aria-hidden="true" /></span><span>{product.name}<small>{product.description}</small></span></span></td>
                    <td>{categories.find((category) => category.id === product.categoryId)?.name || "Uncategorized"}</td>
                    <td>{money.format(product.price)}</td>
                    <td>{product.pointsPerScan} pts</td>
                    <td><Toggle checked={product.featured} label={`Featured: ${product.name}`} onChange={() => setProducts((current) => current.map((item) => item.id === product.id ? { ...item, featured: !item.featured } : item))} /></td>
                    <td><button className="status-button" type="button" aria-label={`Set ${product.name} ${product.active ? "inactive" : "active"}`} onClick={() => setProducts((current) => current.map((item) => item.id === product.id ? { ...item, active: !item.active } : item))}><StatusBadge active={product.active} /></button></td>
                    <td><RowActions onEdit={() => setDialogProduct(product)} onDelete={() => deleteProduct(product)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="bi-box-seam" title="No products found">Try another search or add your first product.</EmptyState>}
      </Panel>
      {dialogProduct !== undefined && <ProductForm product={dialogProduct || undefined} categories={categories} onClose={() => setDialogProduct(undefined)} onSave={saveProduct} />}
    </>
  );
}

function CategoryForm({ category, onClose, onSave }) {
  const [values, setValues] = useState(category || { name: "", slug: "", image: "", active: true });

  function updateName(name) {
    setValues((current) => ({
      ...current,
      name,
      slug: category ? current.slug : name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    }));
  }

  function submit(event) {
    event.preventDefault();
    onSave({ ...values, name: values.name.trim(), slug: values.slug.trim().toLowerCase() });
  }

  return (
    <Dialog title={category ? "Edit category" : "Add category"} onClose={onClose}>
      <form className="manage-form" onSubmit={submit}>
        <Field label="Category name"><TextInput required maxLength={80} value={values.name} onChange={(event) => updateName(event.target.value)} /></Field>
        <Field label="Slug"><TextInput required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={values.slug} onChange={(event) => setValues((current) => ({ ...current, slug: event.target.value }))} /></Field>
        <Field label="Category image" hint="The selected image will upload when the backend is connected."><TextInput type="file" accept="image/*" onChange={(event) => setValues((current) => ({ ...current, image: event.target.files?.[0]?.name || current.image }))} /></Field>
        <div className="manage-form-switches"><label><input type="checkbox" checked={values.active} onChange={(event) => setValues((current) => ({ ...current, active: event.target.checked }))} /> Active</label></div>
        <div className="manage-modal-footer">
          <button className="button-secondary" type="button" onClick={onClose}>Cancel</button>
          <button className="button-primary" type="submit">{category ? "Save changes" : "Add category"}</button>
        </div>
      </form>
    </Dialog>
  );
}

function CategoriesPage({ categories, setCategories, products, search, onNotice }) {
  const [dialogCategory, setDialogCategory] = useState(undefined);
  const filtered = categories.filter((category) => `${category.name} ${category.slug}`.toLowerCase().includes(search.trim().toLowerCase()));

  function saveCategory(category) {
    if (category.id) {
      setCategories((current) => current.map((item) => item.id === category.id ? category : item));
      onNotice("Category changes saved in this demo session.");
    } else {
      setCategories((current) => [{ ...category, id: makeId("cat") }, ...current]);
      onNotice("Category added to the demo catalog.");
    }
    setDialogCategory(undefined);
  }

  function deleteCategory(category) {
    const linkedProducts = products.filter((product) => product.categoryId === category.id).length;
    const detail = linkedProducts ? ` It currently contains ${linkedProducts} product(s).` : "";
    if (!window.confirm(`Delete "${category.name}"?${detail}`)) return;
    setCategories((current) => current.filter((item) => item.id !== category.id));
    onNotice("Category removed from the demo catalog.");
  }

  return (
    <>
      <div className="manage-toolbar">
        <div className="manage-toolbar-copy"><strong>Product categories</strong><span>{filtered.length} categories</span></div>
        <button className="button-primary" type="button" onClick={() => setDialogCategory(null)}><i className="bi bi-plus-lg" aria-hidden="true" /> Add category</button>
      </div>
      {filtered.length ? (
        <div className="category-grid">
          {filtered.map((category) => {
            const count = products.filter((product) => product.categoryId === category.id).length;
            return (
              <Panel className="category-card" key={category.id}>
                <div className="category-card-head">
                  <span className="category-icon"><i className="bi bi-collection" aria-hidden="true" /></span>
                  <RowActions onEdit={() => setDialogCategory(category)} onDelete={() => deleteCategory(category)} />
                </div>
                <h2>{category.name}</h2>
                <p>/{category.slug}</p>
                <div className="category-card-footer">
                  <span>{count} {count === 1 ? "product" : "products"}</span>
                  <button className="status-button" type="button" aria-label={`Set ${category.name} ${category.active ? "inactive" : "active"}`} onClick={() => setCategories((current) => current.map((item) => item.id === category.id ? { ...item, active: !item.active } : item))}><StatusBadge active={category.active} /></button>
                </div>
              </Panel>
            );
          })}
        </div>
      ) : <Panel><EmptyState icon="bi-collection" title="No categories found">Try another search or create a category.</EmptyState></Panel>}
      {dialogCategory !== undefined && <CategoryForm category={dialogCategory || undefined} onClose={() => setDialogCategory(undefined)} onSave={saveCategory} />}
    </>
  );
}

function QrBatchesPage({ products, batches, setBatches, nextSerial, setNextSerial, batchNumber, setBatchNumber, onNotice }) {
  const [productId, setProductId] = useState(products.find((product) => product.active)?.id || "");
  const [size, setSize] = useState("1000");
  const [error, setError] = useState("");

  function generateBatch(event) {
    event.preventDefault();
    const count = Number(size);
    if (!Number.isInteger(count) || count < 1 || count > 10000) {
      setError("Enter a whole number from 1 to 10,000.");
      return;
    }
    const product = products.find((item) => item.id === productId);
    if (!product?.active) {
      setError("Choose an active product before generating a batch.");
      return;
    }
    const start = nextSerial;
    const end = start + count - 1;
    const batch = {
      id: `BTH-${new Date().getFullYear()}-${String(batchNumber).padStart(4, "0")}`,
      productId,
      product: product.name,
      start,
      end,
      total: count,
      remaining: count,
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };
    setBatches((current) => [batch, ...current]);
    setNextSerial(end + 1);
    setBatchNumber((current) => current + 1);
    setError("");
    onNotice(`${batch.id} preview generated for serials ${start}–${end}. Real QR codes are not generated in demo mode.`);
  }

  return (
    <>
      <InlineNotice>Demo mode reserves sample serial ranges only. Secure QR tokens, PDF sheets, and PNG ZIP downloads will be provided by the backend.</InlineNotice>
      <Panel className="batch-generator">
        <div className="manage-panel-heading">
          <div><h2>Generate a QR batch</h2><p>Select a product and reserve a sequential serial range.</p></div>
          <span className="stat-icon gold"><i className="bi bi-qr-code" aria-hidden="true" /></span>
        </div>
        <form className="batch-generator-form" onSubmit={generateBatch}>
          <Field label="Product">
            <SelectInput required value={productId} onChange={(event) => setProductId(event.target.value)} disabled={!products.length}>
              {products.filter((product) => product.active).map((product) => <option key={product.id} value={product.id}>{product.name} · {product.pointsPerScan} pts</option>)}
            </SelectInput>
          </Field>
          <Field label="Batch size" hint="Choose between 1 and 10,000 codes. Default: 1,000.">
            <TextInput type="number" min="1" max="10000" step="1" value={size} onChange={(event) => setSize(event.target.value)} required />
          </Field>
          <button className="button-primary" type="submit" disabled={!products.some((product) => product.active)}>
            <i className="bi bi-plus-lg" aria-hidden="true" /> Generate preview
          </button>
        </form>
        {error && <p className="manage-error" role="alert">{error}</p>}
      </Panel>

      <div className="manage-toolbar batches-toolbar">
        <div className="manage-toolbar-copy"><strong>QR code batches</strong><span>{batches.length} batches</span></div>
      </div>
      <Panel>
        {batches.length ? (
          <div className="manage-table-wrap">
            <table className="manage-table">
              <thead><tr><th>Batch ID</th><th>Product</th><th>Serial range</th><th>Total</th><th>Remaining</th><th>Created</th><th>Downloads</th></tr></thead>
              <tbody>
                {batches.map((batch) => (
                  <tr key={batch.id}>
                    <td className="table-strong">{batch.id}</td>
                    <td>{batch.product}</td>
                    <td>{batch.start.toLocaleString("en-IN")} – {batch.end.toLocaleString("en-IN")}</td>
                    <td>{batch.total.toLocaleString("en-IN")}</td>
                    <td>{batch.remaining.toLocaleString("en-IN")}</td>
                    <td>{batch.date}</td>
                    <td>
                      <div className="download-actions">
                        <button className="icon-button small" type="button" disabled title="PDF export becomes available after backend integration" aria-label={`Download PDF for ${batch.id}`}><i className="bi bi-filetype-pdf" aria-hidden="true" /></button>
                        <button className="icon-button small" type="button" disabled title="PNG ZIP export becomes available after backend integration" aria-label={`Download PNG ZIP for ${batch.id}`}><i className="bi bi-file-earmark-zip" aria-hidden="true" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="bi-qr-code" title="No batches yet">Generate the first batch for your active products.</EmptyState>}
      </Panel>
    </>
  );
}

function RewardForm({ reward, onClose, onSave }) {
  const [values, setValues] = useState(reward || { name: "", description: "", image: "", pointsRequired: 50, stock: "", active: true });

  function submit(event) {
    event.preventDefault();
    onSave({
      ...values,
      name: values.name.trim(),
      pointsRequired: Number(values.pointsRequired),
      stock: values.stock === "" ? null : Number(values.stock),
    });
  }

  return (
    <Dialog title={reward ? "Edit reward" : "Add reward"} onClose={onClose}>
      <form className="manage-form" onSubmit={submit}>
        <Field label="Reward name"><TextInput required maxLength={100} value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} /></Field>
        <Field label="Description"><TextInput required maxLength={280} value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} /></Field>
        <Field label="Reward image" hint="The selected image will upload when the backend is connected."><TextInput type="file" accept="image/*" onChange={(event) => setValues((current) => ({ ...current, image: event.target.files?.[0]?.name || current.image }))} /></Field>
        <div className="manage-form-grid">
          <Field label="Points required"><TextInput required type="number" min="1" step="1" value={values.pointsRequired} onChange={(event) => setValues((current) => ({ ...current, pointsRequired: event.target.value }))} /></Field>
          <Field label="Stock" hint="Leave empty for unlimited stock."><TextInput type="number" min="0" step="1" value={values.stock ?? ""} onChange={(event) => setValues((current) => ({ ...current, stock: event.target.value }))} /></Field>
        </div>
        <div className="manage-form-switches"><label><input type="checkbox" checked={values.active} onChange={(event) => setValues((current) => ({ ...current, active: event.target.checked }))} /> Active</label></div>
        <div className="manage-modal-footer">
          <button className="button-secondary" type="button" onClick={onClose}>Cancel</button>
          <button className="button-primary" type="submit">{reward ? "Save changes" : "Add reward"}</button>
        </div>
      </form>
    </Dialog>
  );
}

function RewardsPage({ rewards, setRewards, search, onNotice }) {
  const [dialogReward, setDialogReward] = useState(undefined);
  const filtered = rewards
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter((reward) => `${reward.name} ${reward.description}`.toLowerCase().includes(search.trim().toLowerCase()));

  function saveReward(reward) {
    if (reward.id) {
      setRewards((current) => current.map((item) => item.id === reward.id ? reward : item));
      onNotice("Reward changes saved in this demo session.");
    } else {
      setRewards((current) => [...current, { ...reward, id: makeId("rwd"), sortOrder: current.length + 1 }]);
      onNotice("Reward added to the demo catalog.");
    }
    setDialogReward(undefined);
  }

  function deleteReward(reward) {
    if (!window.confirm(`Delete "${reward.name}" from the demo rewards?`)) return;
    setRewards((current) => current.filter((item) => item.id !== reward.id).map((item, index) => ({ ...item, sortOrder: index + 1 })));
    onNotice("Reward removed from the demo catalog.");
  }

  function moveReward(reward, direction) {
    setRewards((current) => {
      const sorted = current.slice().sort((a, b) => a.sortOrder - b.sortOrder);
      const index = sorted.findIndex((item) => item.id === reward.id);
      const target = index + direction;
      if (target < 0 || target >= sorted.length) return current;
      [sorted[index], sorted[target]] = [sorted[target], sorted[index]];
      return sorted.map((item, order) => ({ ...item, sortOrder: order + 1 }));
    });
  }

  return (
    <>
      <div className="manage-toolbar">
        <div className="manage-toolbar-copy"><strong>Reward catalog</strong><span>{filtered.length} rewards · sorted by order</span></div>
        <button className="button-primary" type="button" onClick={() => setDialogReward(null)}><i className="bi bi-plus-lg" aria-hidden="true" /> Add reward</button>
      </div>
      <InlineNotice>Members can redeem the first 3 active rewards once they have enough points. The unlocked count is configurable in Settings.</InlineNotice>
      <Panel>
        {filtered.length ? (
          <div className="manage-table-wrap">
            <table className="manage-table">
              <thead><tr><th>Order</th><th>Reward</th><th>Points</th><th>Stock</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
              <tbody>
                {filtered.map((reward, index) => (
                  <tr key={reward.id}>
                    <td>
                      <div className="order-buttons">
                        <button className="icon-button small" type="button" aria-label={`Move ${reward.name} up`} disabled={index === 0} onClick={() => moveReward(reward, -1)}><i className="bi bi-chevron-up" aria-hidden="true" /></button>
                        <button className="icon-button small" type="button" aria-label={`Move ${reward.name} down`} disabled={index === filtered.length - 1} onClick={() => moveReward(reward, 1)}><i className="bi bi-chevron-down" aria-hidden="true" /></button>
                      </div>
                    </td>
                    <td><span className="table-main"><span className="product-placeholder reward-placeholder"><i className="bi bi-gift" aria-hidden="true" /></span><span>{reward.name}<small>{reward.description}</small></span></span></td>
                    <td><span className="points-chip">{reward.pointsRequired} pts</span></td>
                    <td>{reward.stock === null ? "Unlimited" : reward.stock.toLocaleString("en-IN")}</td>
                    <td><StatusBadge active={reward.active} /></td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button small" type="button" aria-label={`Toggle ${reward.name} active`} aria-pressed={reward.active} onClick={() => setRewards((current) => current.map((item) => item.id === reward.id ? { ...item, active: !item.active } : item))}><i className={`bi ${reward.active ? "bi-toggle-on" : "bi-toggle-off"}`} aria-hidden="true" /></button>
                        <RowActions onEdit={() => setDialogReward(reward)} onDelete={() => deleteReward(reward)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="bi-gift" title="No rewards found">Try another search or add a reward.</EmptyState>}
      </Panel>
      {dialogReward !== undefined && <RewardForm reward={dialogReward || undefined} onClose={() => setDialogReward(undefined)} onSave={saveReward} />}
    </>
  );
}

function tierForPoints(points, tiers) {
  return [...tiers].sort((a, b) => b.threshold - a.threshold).find((tier) => points >= tier.threshold)?.name || "Bronze";
}

function MemberDetails({ member, transactions, onClose, onAdjust }) {
  const [adjustment, setAdjustment] = useState({ points: "", reason: "" });
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    const points = Number(adjustment.points);
    const reason = adjustment.reason.trim();
    if (!Number.isInteger(points) || points === 0 || !reason) {
      setError("Enter a non-zero whole number of points and a reason.");
      return;
    }
    if (member.availablePoints + points < 0) {
      setError("This adjustment cannot reduce available points below zero.");
      return;
    }
    onAdjust(member, points, reason);
    setAdjustment({ points: "", reason: "" });
    setError("");
  }

  return (
    <Dialog title="Member details" onClose={onClose} size="wide">
      <div className="member-detail-head">
        <div className="profile-avatar large">{member.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div>
        <div><h3>{member.name}</h3><span>{member.memberId} · {member.tier} member</span></div>
      </div>
      <div className="member-stats-grid">
        <div><span>Available points</span><strong>{member.availablePoints.toLocaleString("en-IN")}</strong></div>
        <div><span>Lifetime earned</span><strong>{member.lifetimeEarned.toLocaleString("en-IN")}</strong></div>
        <div><span>Redeemed</span><strong>{member.redeemedPoints.toLocaleString("en-IN")}</strong></div>
        <div><span>Successful scans</span><strong>{member.successfulScans}</strong></div>
      </div>
      <div className="member-contact">
        <span><i className="bi bi-telephone" aria-hidden="true" /> {member.phone}</span>
        <span><i className="bi bi-envelope" aria-hidden="true" /> {member.email}</span>
        <span><i className="bi bi-calendar3" aria-hidden="true" /> Joined {member.joined}</span>
      </div>
      <h3 className="manage-subheading">Recent transactions</h3>
      {transactions.length ? (
        <div className="member-transactions">
          {transactions.slice(0, 5).map((transaction) => (
            <div className="member-transaction" key={transaction.id}>
              <span><strong>{transaction.description}</strong><small>{transaction.date} · {transaction.type}</small></span>
              <b className={transaction.points < 0 ? "negative" : ""}>{transaction.points > 0 ? "+" : ""}{transaction.points} pts</b>
            </div>
          ))}
        </div>
      ) : <p className="muted-copy">No transactions recorded in this demo.</p>}
      <form className="adjustment-form" onSubmit={submit}>
        <h3 className="manage-subheading">Manual points adjustment</h3>
        <div className="adjustment-fields">
          <Field label="Points (+ or −)">
            <TextInput required type="number" step="1" value={adjustment.points} onChange={(event) => setAdjustment((current) => ({ ...current, points: event.target.value }))} />
          </Field>
          <Field label="Reason (required)">
            <TextInput required maxLength={200} value={adjustment.reason} onChange={(event) => setAdjustment((current) => ({ ...current, reason: event.target.value }))} />
          </Field>
          <button className="button-primary" type="submit">Apply adjustment</button>
        </div>
        {error && <p className="manage-error" role="alert">{error}</p>}
      </form>
    </Dialog>
  );
}

function MembersPage({ members, setMembers, transactions, setTransactions, search, settings, onNotice }) {
  const [tierFilter, setTierFilter] = useState("all");
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const filtered = members.filter((member) => {
    const matchesSearch = `${member.name} ${member.memberId} ${member.phone} ${member.email}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesSearch && (tierFilter === "all" || member.tier === tierFilter);
  });
  const selectedMember = members.find((member) => member.id === selectedMemberId);

  function applyAdjustment(member, points, reason) {
    const updated = {
      ...member,
      availablePoints: member.availablePoints + points,
      lifetimeEarned: member.lifetimeEarned + Math.max(points, 0),
    };
    updated.tier = tierForPoints(updated.lifetimeEarned, settings.tiers);
    setMembers((current) => current.map((item) => item.id === member.id ? updated : item));
    const code = member.memberId.replaceAll("-", "");
    const random = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, "0");
    const transaction = {
      id: `TXN-ADJUST-${code}-${random}`,
      memberId: member.memberId,
      type: "ADJUST",
      description: reason,
      points,
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };
    setTransactions((current) => [transaction, ...current]);
    onNotice(`Adjusted ${member.name} by ${points > 0 ? "+" : ""}${points} points. Sample changes are not persisted.`);
  }

  return (
    <>
      <div className="manage-toolbar">
        <div className="manage-toolbar-copy"><strong>Program members</strong><span>{filtered.length} members</span></div>
        <div className="manage-toolbar-actions">
          <SelectInput aria-label="Filter members by tier" value={tierFilter} onChange={(event) => setTierFilter(event.target.value)}>
            <option value="all">All tiers</option>
            {settings.tiers.map((tier) => <option key={tier.name} value={tier.name}>{tier.name}</option>)}
          </SelectInput>
        </div>
      </div>
      <Panel>
        {filtered.length ? (
          <div className="manage-table-wrap">
            <table className="manage-table">
              <thead><tr><th>Member</th><th>Tier</th><th>Available</th><th>Lifetime earned</th><th>Redeemed</th><th>Scans</th><th /></tr></thead>
              <tbody>
                {filtered.map((member) => (
                  <tr key={member.id}>
                    <td><span className="member-table-name"><span className="profile-avatar small-avatar">{member.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span>{member.name}<small>{member.memberId}</small></span></span></td>
                    <td><span className={`tier-chip tier-${member.tier.toLowerCase()}`}>{member.tier}</span></td>
                    <td className="table-strong">{member.availablePoints.toLocaleString("en-IN")} pts</td>
                    <td>{member.lifetimeEarned.toLocaleString("en-IN")} pts</td>
                    <td>{member.redeemedPoints.toLocaleString("en-IN")} pts</td>
                    <td>{member.successfulScans}</td>
                    <td><button className="button-secondary" type="button" onClick={() => setSelectedMemberId(member.id)}>View details</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="bi-people" title="No members found">Try a different name, member ID, phone, or tier.</EmptyState>}
      </Panel>
      {selectedMember && (
        <MemberDetails
          member={selectedMember}
          transactions={transactions.filter((transaction) => !transaction.memberId || transaction.memberId === selectedMember.memberId)}
          onClose={() => setSelectedMemberId(null)}
          onAdjust={applyAdjustment}
        />
      )}
    </>
  );
}

function RedemptionsPage({ redemptions, setRedemptions, search, onNotice }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const statuses = ["Pending", "Approved", "Delivered", "Rejected"];
  const filtered = redemptions.filter((item) => {
    const matchesSearch = `${item.id} ${item.member} ${item.memberId} ${item.reward}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesSearch && (statusFilter === "all" || item.status === statusFilter);
  });

  function changeStatus(id, status) {
    setRedemptions((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    onNotice(`Redemption ${id} set to ${status} in this demo session.`);
  }

  return (
    <>
      <div className="manage-toolbar">
        <div className="manage-toolbar-copy"><strong>Redemption requests</strong><span>{filtered.length} requests</span></div>
        <SelectInput aria-label="Filter redemptions by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">All statuses</option>
          {statuses.map((status) => <option value={status} key={status}>{status}</option>)}
        </SelectInput>
      </div>
      <Panel>
        {filtered.length ? (
          <div className="manage-table-wrap">
            <table className="manage-table">
              <thead><tr><th>Request</th><th>Member</th><th>Reward</th><th>Points</th><th>Requested</th><th>Status</th></tr></thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="table-strong">{item.id}</td>
                    <td>{item.member}<small className="table-subline">{item.memberId}</small></td>
                    <td>{item.reward}</td>
                    <td>{item.points.toLocaleString("en-IN")} pts</td>
                    <td>{item.date}</td>
                    <td>
                      <SelectInput className={`status-select status-${item.status.toLowerCase()}`} aria-label={`Update status for ${item.id}`} value={item.status} onChange={(event) => changeStatus(item.id, event.target.value)}>
                        {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                      </SelectInput>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="bi-ticket-perforated" title="No requests found">No redemption requests match this filter.</EmptyState>}
      </Panel>
    </>
  );
}

function ReportsPage({ onNotice }) {
  const total = recentBatches.reduce((sum, batch) => sum + batch.scanned, 0);
  const rows = [
    ["Metric", "Value"],
    ...summaryStats.map((stat) => [stat.label, stat.value]),
    ["Scans in sample week", total],
  ];

  return (
    <>
      <div className="manage-toolbar">
        <div className="manage-toolbar-copy"><strong>Program performance</strong><span>Sample report · last 7 days</span></div>
        <button className="button-secondary" type="button" onClick={() => { downloadCsv("cloud-flare-report.csv", rows); onNotice("Report CSV downloaded."); }}>
          <i className="bi bi-download" aria-hidden="true" /> Export CSV
        </button>
      </div>
      <div className="stats-grid report-stats">
        {summaryStats.map((stat) => (
          <article className="stat-card" key={stat.id}>
            <div className="stat-label">{stat.label}</div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-footer"><span className="stat-change">{stat.change}</span><span>{stat.context}</span></div>
          </article>
        ))}
      </div>
      <Panel className="report-chart-panel">
        <div className="panel-header"><div><h2 className="panel-title">Scans per day</h2><p className="panel-subtitle">Weekly sample trend</p></div><span className="chart-key">Scans</span></div>
        <div className="report-chart">
          {scanChart.map((entry) => (
            <div className="report-bar-item" key={entry.day}>
              <strong>{entry.count}</strong>
              <span className="report-bar" style={{ height: `${Math.round((entry.count / 800) * 100)}%` }} />
              <small>{entry.day}</small>
            </div>
          ))}
        </div>
      </Panel>
      <InlineNotice>Report values are sample data and will be replaced by aggregated backend data.</InlineNotice>
    </>
  );
}

function SettingsPage({ settings, setSettings, onNotice }) {
  const [values, setValues] = useState(settings);

  function save(event) {
    event.preventDefault();
    const updated = {
      ...values,
      companyName: values.companyName.trim(),
      welcomeBonus: Number(values.welcomeBonus),
      unlockedRewards: Number(values.unlockedRewards),
      tiers: values.tiers.map((tier) => ({ ...tier, threshold: Number(tier.threshold) })),
    };
    setSettings(updated);
    setValues(updated);
    onNotice("Program settings saved in this demo session.");
  }

  return (
    <Panel className="settings-panel">
      <form className="manage-form" onSubmit={save}>
        <div className="manage-panel-heading"><div><h2>Program settings</h2><p>Set the loyalty defaults shown to members.</p></div></div>
        <div className="settings-form-grid">
          <Field label="Company name"><TextInput required maxLength={80} value={values.companyName} onChange={(event) => setValues((current) => ({ ...current, companyName: event.target.value }))} /></Field>
          <Field label="Welcome bonus (points)"><TextInput required type="number" min="0" step="1" value={values.welcomeBonus} onChange={(event) => setValues((current) => ({ ...current, welcomeBonus: event.target.value }))} /></Field>
          <Field label="Unlocked rewards shown to members"><TextInput required type="number" min="1" max="100" step="1" value={values.unlockedRewards} onChange={(event) => setValues((current) => ({ ...current, unlockedRewards: event.target.value }))} /></Field>
        </div>
        <h3 className="manage-subheading">Tier thresholds</h3>
        <div className="tier-settings">
          {values.tiers.map((tier, index) => (
            <Field label={`${tier.name} · lifetime points`} key={tier.name}>
              <TextInput required type="number" min="0" step="1" value={tier.threshold} disabled={index === 0} onChange={(event) => setValues((current) => ({ ...current, tiers: current.tiers.map((item) => item.name === tier.name ? { ...item, threshold: event.target.value } : item) }))} />
            </Field>
          ))}
        </div>
        <div className="manage-modal-footer"><button className="button-primary" type="submit"><i className="bi bi-check2" aria-hidden="true" /> Save settings</button></div>
      </form>
    </Panel>
  );
}

function ContentPage({ content, setContent, onNotice }) {
  const [activeTab, setActiveTab] = useState("terms");
  const pageLabels = { terms: "Terms and Conditions", privacy: "Privacy Policy", help: "Help and Support" };

  function save() {
    onNotice(`${pageLabels[activeTab]} saved in this demo session.`);
  }

  return (
    <>
      <div className="content-tabs" role="tablist" aria-label="Member app content pages">
        {Object.entries(pageLabels).map(([id, label]) => (
          <button className={activeTab === id ? "content-tab active" : "content-tab"} type="button" role="tab" aria-selected={activeTab === id} key={id} onClick={() => setActiveTab(id)}>{label}</button>
        ))}
      </div>
      <Panel className="content-editor">
        <div className="manage-panel-heading"><div><h2>{pageLabels[activeTab]}</h2><p>This content will appear in the member app.</p></div></div>
        <Field label="Page content">
          <textarea className="manage-input content-textarea" rows="12" maxLength="10000" value={content[activeTab]} onChange={(event) => setContent((current) => ({ ...current, [activeTab]: event.target.value }))} />
        </Field>
        <div className="content-editor-footer"><span>{content[activeTab].length.toLocaleString("en-IN")} / 10,000 characters</span><button className="button-primary" type="button" onClick={save}><i className="bi bi-check2" aria-hidden="true" /> Save page</button></div>
      </Panel>
    </>
  );
}

export default function AdminPages({ section, search, onNotice }) {
  const [categories, setCategories] = useState(demoCategories);
  const [products, setProducts] = useState(demoProducts);
  const [batches, setBatches] = useState(demoBatches);
  const [nextSerial, setNextSerial] = useState(5001);
  const [batchNumber, setBatchNumber] = useState(49);
  const [rewards, setRewards] = useState(demoRewards);
  const [members, setMembers] = useState(demoMembers);
  const [transactions, setTransactions] = useState(demoMemberTransactions);
  const [redemptions, setRedemptions] = useState(demoRedemptions);
  const [settings, setSettings] = useState(defaultProgramSettings);
  const [content, setContent] = useState(defaultContentPages);

  switch (section) {
    case "products":
      return <ProductsPage products={products} setProducts={setProducts} categories={categories} search={search} onNotice={onNotice} />;
    case "categories":
      return <CategoriesPage categories={categories} setCategories={setCategories} products={products} search={search} onNotice={onNotice} />;
    case "qr-batches":
      return <QrBatchesPage products={products} batches={batches} setBatches={setBatches} nextSerial={nextSerial} setNextSerial={setNextSerial} batchNumber={batchNumber} setBatchNumber={setBatchNumber} onNotice={onNotice} />;
    case "rewards":
      return <RewardsPage rewards={rewards} setRewards={setRewards} search={search} onNotice={onNotice} />;
    case "members":
      return <MembersPage members={members} setMembers={setMembers} transactions={transactions} setTransactions={setTransactions} search={search} settings={settings} onNotice={onNotice} />;
    case "redemptions":
      return <RedemptionsPage redemptions={redemptions} setRedemptions={setRedemptions} search={search} onNotice={onNotice} />;
    case "reports":
      return <ReportsPage onNotice={onNotice} />;
    case "settings":
      return <SettingsPage settings={settings} setSettings={setSettings} onNotice={onNotice} />;
    case "content":
      return <ContentPage content={content} setContent={setContent} onNotice={onNotice} />;
    default:
      return null;
  }
}
