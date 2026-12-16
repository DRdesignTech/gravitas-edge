'use client';

import { useEffect, useMemo, useState } from 'react';
import { calculateDiscountPercentage } from '@job-portal/shared';
import {
  adminListRvaPlans,
  adminCreateRvaPlan,
  adminUpdateRvaPlan,
  adminArchiveRvaPlan,
} from '@/lib/services';
import { PlanCurrencyPrice, RvaPlan } from '@/lib/types';
import {
  ActionMenu,
  Badge,
  Button,
  Card,
  Column,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  PageHeader,
  Select,
  Skeleton,
  Table,
  Textarea,
  useToast,
} from '@/components/ui';
import { getErrorMessage } from '@/lib/errors';
import {
  CurrencyPriceDraft,
  EMPTY_CURRENCY_PRICE_DRAFT,
  PLAN_DURATION_OPTIONS,
  SUPPORTED_CURRENCY_OPTIONS,
  VALID_PLAN_DURATION_DAYS,
  formatPlanDurationLabel,
  formatPlanMoney,
  getCurrencyCountryLabel,
  nextDraftOnDiscountChange,
  nextDraftOnPriceChange,
  nextDraftOnRegularPriceChange,
  resolvePlanCurrencyRows,
} from '@/lib/plan-pricing';

interface FormState {
  name: string;
  description: string;
  durationDays: string;
  sortOrder: string;
  isActive: boolean;
  currencyPrices: PlanCurrencyPrice[];
}

const emptyForm: FormState = {
  name: '',
  description: '',
  durationDays: '30',
  sortOrder: '0',
  isActive: true,
  currencyPrices: [],
};

export default function RvaPlansPage() {
  const { showToast } = useToast();
  const [plans, setPlans] = useState<RvaPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<RvaPlan | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [draft, setDraft] = useState<CurrencyPriceDraft>(EMPTY_CURRENCY_PRICE_DRAFT);
  const [saving, setSaving] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<RvaPlan | null>(null);
  const [archiving, setArchiving] = useState(false);
  const [detailTarget, setDetailTarget] = useState<RvaPlan | null>(null);

  const load = () => {
    setLoading(true);
    setError('');
    adminListRvaPlans()
      .then(setPlans)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDraft(EMPTY_CURRENCY_PRICE_DRAFT);
    setFormOpen(true);
  };

  const openEdit = (p: RvaPlan) => {
    const existingRows = resolvePlanCurrencyRows(p);
    const usedCurrencies = new Set(existingRows.map((row) => row.currency.toUpperCase()));
    const nextAvailableCurrency =
      SUPPORTED_CURRENCY_OPTIONS.find((opt) => !usedCurrencies.has(opt.value))?.value ?? 'INR';

    setEditing(p);
    setForm({
      name: p.name,
      description: p.description ?? '',
      durationDays: String(p.durationDays),
      sortOrder: String(p.sortOrder ?? 0),
      isActive: p.isActive,
      currencyPrices: existingRows,
    });
    setDraft({
      currency: nextAvailableCurrency,
      price: '',
      regularPrice: '',
      discountPercent: '',
    });
    setFormOpen(true);
  };

  const discountPercentage = useMemo(() => {
    if (draft.regularPrice.trim() !== '' && draft.price.trim() !== '') {
      return calculateDiscountPercentage(draft.regularPrice, draft.price);
    }
    const typedPct = Number(draft.discountPercent);
    if (draft.discountPercent.trim() !== '' && Number.isFinite(typedPct)) {
      return Math.min(100, Math.max(0, Math.round(typedPct)));
    }
    return 0;
  }, [draft.regularPrice, draft.price, draft.discountPercent]);

  const currentPriceNum = Number(draft.price);
  const regularPriceNum = Number(draft.regularPrice);
  const typedDiscountNum = Number(draft.discountPercent);
  const discountOutOfRange =
    draft.discountPercent.trim() !== '' &&
    Number.isFinite(typedDiscountNum) &&
    (typedDiscountNum < 0 ||
      typedDiscountNum > 100 ||
      (typedDiscountNum >= 100 && draft.price.trim() !== '' && currentPriceNum > 0));
  const pricesInvalid =
    draft.price.trim() !== '' &&
    draft.regularPrice.trim() !== '' &&
    Number.isFinite(currentPriceNum) &&
    Number.isFinite(regularPriceNum) &&
    currentPriceNum > regularPriceNum;
  const savings = Math.max(0, (regularPriceNum || 0) - (currentPriceNum || 0));

  const addCurrencyPrice = () => {
    const currencyCode = draft.currency.trim().toUpperCase();
    const price = Number(draft.price);
    const regularPrice = draft.regularPrice.trim() === '' ? price : Number(draft.regularPrice);

    if (!currencyCode) {
      showToast('Select a currency first', 'error');
      return;
    }
    if (draft.price.trim() === '' || !Number.isFinite(price) || price < 0) {
      showToast('Current price must be 0 or more', 'error');
      return;
    }
    if (!Number.isFinite(regularPrice) || regularPrice < 0) {
      showToast('Regular price must be 0 or more', 'error');
      return;
    }
    if (price > regularPrice) {
      showToast('Current price cannot exceed regular price', 'error');
      return;
    }
    if (discountOutOfRange) {
      showToast('Discount % must be between 0 and 99 when current price is above 0', 'error');
      return;
    }

    const derivedDiscount = calculateDiscountPercentage(regularPrice, price);
    const nextEntry: PlanCurrencyPrice = {
      currency: currencyCode,
      price,
      regularPrice,
      discountPercentage: derivedDiscount,
    };

    const existingIdx = form.currencyPrices.findIndex(
      (item) => item.currency.toUpperCase() === currencyCode,
    );
    const updatedList =
      existingIdx >= 0
        ? form.currencyPrices.map((item, idx) => (idx === existingIdx ? nextEntry : item))
        : [...form.currencyPrices, nextEntry];

    const usedCurrencies = new Set(updatedList.map((item) => item.currency.toUpperCase()));
    const nextCurrency =
      SUPPORTED_CURRENCY_OPTIONS.find((opt) => !usedCurrencies.has(opt.value))?.value ??
      currencyCode;

    setForm((f) => ({ ...f, currencyPrices: updatedList }));
    setDraft({
      currency: nextCurrency,
      price: '',
      regularPrice: '',
      discountPercent: '',
    });
  };

  const editCurrencyPriceRow = (entry: PlanCurrencyPrice) => {
    setDraft({
      currency: entry.currency,
      price: String(entry.price),
      regularPrice: String(entry.regularPrice),
      discountPercent: String(
        entry.discountPercentage ?? calculateDiscountPercentage(entry.regularPrice, entry.price),
      ),
    });
  };

  const removeCurrencyPriceRow = (currencyCode: string) => {
    setForm((f) => ({
      ...f,
      currencyPrices: f.currencyPrices.filter(
        (item) => item.currency.toUpperCase() !== currencyCode.toUpperCase(),
      ),
    }));
  };

  const save = async () => {
    const durationDays = Number(form.durationDays);
    const sortOrder = Number(form.sortOrder || 0);

    if (!form.name.trim()) {
      showToast('Name is required', 'error');
      return;
    }
    if (!VALID_PLAN_DURATION_DAYS.includes(durationDays)) {
      showToast('Please choose a valid duration', 'error');
      return;
    }
    if (form.currencyPrices.length === 0) {
      showToast('Add at least one currency price using the + button', 'error');
      return;
    }
    if (!Number.isInteger(sortOrder)) {
      showToast('Sort order must be a whole number', 'error');
      return;
    }

    const primaryEntry =
      form.currencyPrices.find((item) => item.currency.toUpperCase() === 'INR') ??
      form.currencyPrices[0];

    setSaving(true);
    try {
      const body = {
        name: form.name.trim(),
        description: form.description || undefined,
        price: primaryEntry.price,
        regularPrice: primaryEntry.regularPrice,
        currency: primaryEntry.currency,
        currencyPrices: form.currencyPrices.map((item) => ({
          currency: item.currency,
          price: item.price,
          regularPrice: item.regularPrice,
          discountPercentage: item.discountPercentage,
        })),
        durationDays,
        sortOrder,
        isActive: form.isActive,
      };
      if (editing) {
        await adminUpdateRvaPlan(editing.id, body);
        showToast('Plan updated', 'success');
      } else {
        await adminCreateRvaPlan(body);
        showToast('Plan created', 'success');
      }
      setFormOpen(false);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmArchive = async () => {
    if (!archiveTarget) return;
    setArchiving(true);
    try {
      await adminArchiveRvaPlan(archiveTarget.id);
      showToast('Plan archived', 'success');
      setArchiveTarget(null);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setArchiving(false);
    }
  };

  const columns: Column<RvaPlan>[] = [
    {
      key: 'name',
      label: 'Name',
      render: (p) => (
        <div>
          <button
            type="button"
            onClick={() => setDetailTarget(p)}
            className="text-left font-medium text-content hover:text-brand-600 dark:hover:text-brand-300"
          >
            {p.name}
          </button>
          {p.description && (
            <p className="text-sm text-content-muted line-clamp-1">{p.description}</p>
          )}
        </div>
      ),
    },
    {
      key: 'duration',
      label: 'Duration',
      render: (p) => (
        <span className="text-content-muted">{formatPlanDurationLabel(p.durationDays)}</span>
      ),
    },
    {
      key: 'regularPrice',
      label: 'Regular',
      render: (p) => (
        <span className="text-content-muted line-through">
          {formatPlanMoney(p.regularPrice, p.currency)}
        </span>
      ),
    },
    {
      key: 'price',
      label: 'Current & Currencies',
      render: (p) => {
        const rows = resolvePlanCurrencyRows(p);
        return (
          <div className="space-y-1">
            <span className="font-semibold text-content">
              {formatPlanMoney(p.price, p.currency)}
            </span>
            {rows.length > 1 && (
              <div className="flex flex-wrap items-center gap-1">
                <Badge variant="neutral">{rows.length} currencies</Badge>
                <span className="text-xs text-content-muted">
                  {rows.map((r) => r.currency).join(', ')}
                </span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'discount',
      label: 'Discount',
      render: (p) =>
        (p.discountPercentage ?? 0) > 0 ? (
          <Badge variant="success">{p.discountPercentage}% OFF</Badge>
        ) : (
          <span className="text-content-faint">—</span>
        ),
    },
    { key: 'sortOrder', label: 'Order', render: (p) => <span>{p.sortOrder}</span> },
    {
      key: 'status',
      label: 'Status',
      render: (p) => (
        <Badge variant={p.isActive ? 'success' : 'danger'}>
          {p.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (p) => (
        <>
          <div className="hidden items-center gap-2 sm:flex">
            <Button maxWidth="max-w-md" variant="secondary" onClick={() => setDetailTarget(p)}>
              Details
            </Button>
            <Button maxWidth="max-w-md" variant="secondary" onClick={() => openEdit(p)}>
              Edit
            </Button>
            <Button maxWidth="max-w-md" variant="danger" onClick={() => setArchiveTarget(p)}>
              Archive
            </Button>
          </div>
          <ActionMenu
            className="sm:hidden"
            label={`Actions for ${p.name}`}
            items={[
              { label: 'Details', onClick: () => setDetailTarget(p) },
              { label: 'Edit', onClick: () => openEdit(p) },
              { label: 'Archive', danger: true, onClick: () => setArchiveTarget(p) },
            ]}
          />
        </>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="RVA Plans"
        subtitle={
          loading ? 'Manage Recruitment Vendor Access pricing' : `${plans.length} active plans`
        }
        actions={
          <Button onClick={openCreate}>
            <span className="text-lg leading-none">+</span> New Plan
          </Button>
        }
      />

      {loading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={load} />
        </Card>
      ) : plans.length > 0 ? (
        <Table columns={columns} data={plans} rowKey={(p) => p.id} />
      ) : (
        <Card>
          <EmptyState
            title="No plans yet"
            description="Create the 1, 3, 6 and 12 month plans to start selling Recruitment Vendor Access."
            action={<Button onClick={openCreate}>New Plan</Button>}
          />
        </Card>
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit plan' : 'New plan'}
        maxWidth="max-w-2xl"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save} loading={saving}>
              Save
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Duration"
              value={form.durationDays}
              onChange={(e) => setForm((f) => ({ ...f, durationDays: e.target.value }))}
              options={PLAN_DURATION_OPTIONS}
            />
            <Input
              label="Sort order"
              type="number"
              value={form.sortOrder}
              onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
            />
          </div>

          <div className="rounded-xl border border-line bg-surface-muted/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-content">Currency Pricing</p>
                <p className="text-xs text-content-muted">
                  Select a currency, enter prices for{' '}
                  <span className="font-medium text-content">
                    {formatPlanDurationLabel(Number(form.durationDays))}
                  </span>
                  , and click + to add it below.
                </p>
              </div>
              <Badge variant="info">
                {form.currencyPrices.length}{' '}
                {form.currencyPrices.length === 1 ? 'currency' : 'currencies'}
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-4">
                <Select
                  label="Currency"
                  value={draft.currency}
                  onChange={(e) => setDraft((d) => ({ ...d, currency: e.target.value }))}
                  options={SUPPORTED_CURRENCY_OPTIONS.map((c) => {
                    const added = form.currencyPrices.some(
                      (item) => item.currency.toUpperCase() === c.value,
                    );
                    return {
                      value: c.value,
                      label: added ? `${c.label} ✓` : c.label,
                    };
                  })}
                />
              </div>
              <div className="sm:col-span-3">
                <Input
                  label="Current price"
                  type="number"
                  min={0}
                  step="any"
                  value={draft.price}
                  onChange={(e) => setDraft((d) => nextDraftOnPriceChange(d, e.target.value))}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Regular price"
                  type="number"
                  min={0}
                  step="any"
                  value={draft.regularPrice}
                  onChange={(e) =>
                    setDraft((d) => nextDraftOnRegularPriceChange(d, e.target.value))
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Discount %"
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  placeholder="0"
                  title="Enter Discount % to auto-calculate Regular price (or leave auto-computed from Current & Regular price)"
                  value={draft.discountPercent}
                  onChange={(e) => setDraft((d) => nextDraftOnDiscountChange(d, e.target.value))}
                />
              </div>
              <div className="sm:col-span-1">
                <Button
                  type="button"
                  onClick={addCurrencyPrice}
                  title="Add currency price"
                  aria-label="Add currency price"
                  className="w-full px-0 text-lg font-bold"
                >
                  +
                </Button>
              </div>
            </div>

            <div className="flex min-h-6 items-center gap-2 text-xs text-content-muted">
              {discountOutOfRange ? (
                <span className="text-red-600 dark:text-red-400">
                  Discount % must be between 0 and 99 when current price is above 0
                </span>
              ) : pricesInvalid ? (
                <span className="text-red-600 dark:text-red-400">
                  Current price cannot exceed regular price
                </span>
              ) : discountPercentage > 0 ? (
                <>
                  <Badge variant="success">{discountPercentage}% OFF</Badge>
                  <span>
                    Vendors save {formatPlanMoney(savings, draft.currency)} in {draft.currency}
                  </span>
                </>
              ) : (
                <span>
                  Enter Current &amp; Regular price, or enter Current price &amp; Discount % to
                  auto-calculate Regular price.
                </span>
              )}
            </div>

            <div className="overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="min-w-full divide-y divide-line text-sm">
                <thead className="bg-surface-muted/70 text-left text-xs font-semibold uppercase tracking-wide text-content-muted">
                  <tr>
                    <th className="px-3 py-2.5">Currency</th>
                    <th className="px-3 py-2.5">Duration</th>
                    <th className="px-3 py-2.5">Current</th>
                    <th className="px-3 py-2.5">Regular</th>
                    <th className="px-3 py-2.5">Discount</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {form.currencyPrices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-4 text-center text-xs text-content-muted">
                        No currency prices added yet. Choose a currency above, enter prices, and
                        click +.
                      </td>
                    </tr>
                  ) : (
                    form.currencyPrices.map((entry) => (
                      <tr key={entry.currency} className="hover:bg-surface-muted/40">
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <Badge variant="neutral">{entry.currency}</Badge>
                            <span className="text-xs text-content-muted">
                              {getCurrencyCountryLabel(entry.currency)}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-content-muted">
                          {formatPlanDurationLabel(Number(form.durationDays))}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-content">
                          {formatPlanMoney(entry.price, entry.currency)}
                        </td>
                        <td className="px-3 py-2.5 text-content-muted line-through">
                          {formatPlanMoney(entry.regularPrice, entry.currency)}
                        </td>
                        <td className="px-3 py-2.5">
                          {entry.discountPercentage > 0 ? (
                            <Badge variant="success">{entry.discountPercentage}% OFF</Badge>
                          ) : (
                            <span className="text-content-faint">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => editCurrencyPriceRow(entry)}
                              className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-300"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => removeCurrencyPriceRow(entry.currency)}
                              className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-content">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-line-strong text-brand-600 focus:ring-brand-500"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            />
            Active
          </label>
        </div>
      </Modal>

      <Modal
        isOpen={!!detailTarget}
        onClose={() => setDetailTarget(null)}
        title={detailTarget ? `Plan Details — ${detailTarget.name}` : 'Plan Details'}
        maxWidth="max-w-2xl"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" onClick={() => setDetailTarget(null)}>
              Close
            </Button>
            {detailTarget && (
              <Button
                onClick={() => {
                  const target = detailTarget;
                  setDetailTarget(null);
                  openEdit(target);
                }}
              >
                Edit Plan
              </Button>
            )}
          </div>
        }
      >
        {detailTarget && (
          <div className="space-y-5">
            {detailTarget.description && (
              <p className="text-sm text-content-muted">{detailTarget.description}</p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-line bg-surface-muted/40 p-3">
                <p className="text-xs text-content-muted">Duration</p>
                <p className="mt-1 text-sm font-semibold text-content">
                  {formatPlanDurationLabel(detailTarget.durationDays)}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface-muted/40 p-3">
                <p className="text-xs text-content-muted">Status</p>
                <div className="mt-1">
                  <Badge variant={detailTarget.isActive ? 'success' : 'danger'}>
                    {detailTarget.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
              <div className="rounded-xl border border-line bg-surface-muted/40 p-3">
                <p className="text-xs text-content-muted">Primary Currency</p>
                <p className="mt-1 text-sm font-semibold text-content">
                  {detailTarget.currency} ({getCurrencyCountryLabel(detailTarget.currency)})
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface-muted/40 p-3">
                <p className="text-xs text-content-muted">Sort Order</p>
                <p className="mt-1 text-sm font-semibold text-content">{detailTarget.sortOrder}</p>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-content-muted">
                  Currency Pricing Entries
                </p>
                <Badge variant="neutral">
                  {resolvePlanCurrencyRows(detailTarget).length} configured
                </Badge>
              </div>
              <div className="overflow-x-auto rounded-xl border border-line bg-surface">
                <table className="min-w-full divide-y divide-line text-sm">
                  <thead className="bg-surface-muted/70 text-left text-xs font-semibold uppercase tracking-wide text-content-muted">
                    <tr>
                      <th className="px-3 py-2.5">Currency</th>
                      <th className="px-3 py-2.5">Country / Region</th>
                      <th className="px-3 py-2.5">Current</th>
                      <th className="px-3 py-2.5">Regular</th>
                      <th className="px-3 py-2.5">Discount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {resolvePlanCurrencyRows(detailTarget).map((entry) => (
                      <tr key={entry.currency}>
                        <td className="px-3 py-2.5">
                          <Badge variant="neutral">{entry.currency}</Badge>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-content-muted">
                          {getCurrencyCountryLabel(entry.currency)}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-content">
                          {formatPlanMoney(entry.price, entry.currency)}
                        </td>
                        <td className="px-3 py-2.5 text-content-muted line-through">
                          {formatPlanMoney(entry.regularPrice, entry.currency)}
                        </td>
                        <td className="px-3 py-2.5">
                          {entry.discountPercentage > 0 ? (
                            <Badge variant="success">{entry.discountPercentage}% OFF</Badge>
                          ) : (
                            <span className="text-content-faint">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!archiveTarget}
        onClose={() => setArchiveTarget(null)}
        onConfirm={confirmArchive}
        title="Archive plan"
        message={`Archive "${archiveTarget?.name}"? It will be hidden from the RVA catalog but existing subscriptions remain intact.`}
        confirmText="Archive"
        loading={archiving}
      />
    </div>
  );
}
