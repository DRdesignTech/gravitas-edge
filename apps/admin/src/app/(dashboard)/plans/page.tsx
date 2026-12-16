'use client';

import { useEffect, useMemo, useState } from 'react';
import { calculateDiscountPercentage } from '@job-portal/shared';
import {
  adminListPlans,
  adminCreatePlan,
  adminUpdatePlan,
  adminDeletePlan,
  adminDeletePlanPermanent,
  adminRestorePlan,
  adminListVaults,
  adminLinkPlanVault,
  adminUnlinkPlanVault,
} from '@/lib/services';
import { PlanCurrencyPrice, SubscriptionPlan, Vault, PaginatedResult } from '@/lib/types';
import {
  ActionMenu,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  StatusBadge,
  Textarea,
  EmptyState,
  ErrorState,
  PageHeader,
  useToast,
  Column,
  Table,
} from '@/components/ui';
import { formatMoney } from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';

const DURATION_OPTIONS = [
  { value: '30', label: 'Monthly (30 days)' },
  { value: '90', label: '3 Months (90 days)' },
  { value: '180', label: '6 Months (180 days)' },
  { value: '365', label: '12 Months (365 days)' },
];

const VALID_DURATION_DAYS = [30, 90, 180, 365];

const CURRENCY_OPTIONS = [
  { value: 'INR', country: 'India', label: 'India (INR)' },
  { value: 'USD', country: 'USA', label: 'USA (USD)' },
  { value: 'GBP', country: 'United Kingdom', label: 'United Kingdom (GBP)' },
  { value: 'AED', country: 'United Arab Emirates', label: 'United Arab Emirates (AED)' },
  { value: 'CAD', country: 'Canada', label: 'Canada (CAD)' },
  { value: 'EUR', country: 'Eurozone countries', label: 'Eurozone countries (EUR)' },
  { value: 'SGD', country: 'Singapore', label: 'Singapore (SGD)' },
  { value: 'AUD', country: 'Australia', label: 'Australia (AUD)' },
  { value: 'SAR', country: 'Saudi Arabia', label: 'Saudi Arabia (SAR)' },
] as const;

const CURRENCY_META_MAP = new Map<string, (typeof CURRENCY_OPTIONS)[number]>(
  CURRENCY_OPTIONS.map((c) => [c.value, c]),
);

function formatDurationLabel(durationDays: number): string {
  const match = DURATION_OPTIONS.find((opt) => Number(opt.value) === durationDays);
  return match ? match.label : `${durationDays} days`;
}

function getCurrencyCountry(code: string): string {
  return CURRENCY_META_MAP.get(code.toUpperCase())?.country ?? code.toUpperCase();
}

function formatPlanMoney(amount: number | string, currency: string): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return formatMoney(0, currency);
  const hasFraction = Math.abs(num - Math.round(num)) > 0.0001;
  if (!hasFraction) return formatMoney(num, currency);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

function resolvePlanCurrencyRows(plan: SubscriptionPlan): PlanCurrencyPrice[] {
  if (plan.currencyPrices && plan.currencyPrices.length > 0) {
    return plan.currencyPrices.map((cp) => ({
      id: cp.id,
      currency: cp.currency,
      price: Number(cp.price),
      regularPrice: Number(cp.regularPrice),
      discountPercentage: cp.discountPercentage,
    }));
  }
  return [
    {
      currency: plan.currency,
      price: Number(plan.price),
      regularPrice: Number(plan.regularPrice ?? plan.price),
      discountPercentage:
        plan.discountPercentage ??
        calculateDiscountPercentage(plan.regularPrice ?? plan.price, plan.price),
    },
  ];
}

interface CurrencyPriceDraft {
  currency: string;
  price: string;
  regularPrice: string;
  discountPercent: string;
}

function roundMoneyInput(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '';
  return String(Math.round(value * 100) / 100);
}

interface FormState {
  name: string;
  description: string;
  durationDays: string;
  isActive: boolean;
  vaultId: string;
  currencyPrices: PlanCurrencyPrice[];
}

const emptyDraft: CurrencyPriceDraft = {
  currency: 'INR',
  price: '',
  regularPrice: '',
  discountPercent: '',
};

const emptyForm: FormState = {
  name: '',
  description: '',
  durationDays: '30',
  isActive: true,
  vaultId: '',
  currencyPrices: [],
};

export default function PlansPage() {
  const { showToast } = useToast();
  const [data, setData] = useState<PaginatedResult<SubscriptionPlan> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [isActive, setIsActive] = useState('');
  const [page, setPage] = useState(1);

  const [allVaults, setAllVaults] = useState<Vault[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SubscriptionPlan | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [draft, setDraft] = useState<CurrencyPriceDraft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SubscriptionPlan | null>(null);
  const [permDeleting, setPermDeleting] = useState(false);
  const [permTarget, setPermTarget] = useState<SubscriptionPlan | null>(null);
  const [manageTarget, setManageTarget] = useState<SubscriptionPlan | null>(null);
  const [detailTarget, setDetailTarget] = useState<SubscriptionPlan | null>(null);
  const [linkedIds, setLinkedIds] = useState<string[]>([]);

  const load = () => {
    setLoading(true);
    setError('');
    adminListPlans({
      page,
      limit: 15,
      search,
      isActive: isActive === '' || isActive === 'archived' ? undefined : isActive === 'true',
      archived: isActive === 'archived' ? true : undefined,
    })
      .then(setData)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, isActive]);

  useEffect(() => {
    adminListVaults({ page: 1, limit: 100 })
      .then((v) => setAllVaults(v.items))
      .catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDraft(emptyDraft);
    setFormOpen(true);
  };

  const openEdit = (p: SubscriptionPlan) => {
    const existingRows = resolvePlanCurrencyRows(p);
    const usedCurrencies = new Set(existingRows.map((row) => row.currency.toUpperCase()));
    const nextAvailableCurrency =
      CURRENCY_OPTIONS.find((opt) => !usedCurrencies.has(opt.value))?.value ?? 'INR';

    setEditing(p);
    setForm({
      name: p.name,
      description: p.description ?? '',
      durationDays: String(p.durationDays),
      isActive: p.isActive,
      vaultId: (p.vaults && p.vaults[0]?.id) || '',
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

  // Derive the effective discount percentage for badges/savings using the same
  // shared helper as the API so "% OFF" matches what the backend stores.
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

  const handleDraftPriceChange = (nextPriceStr: string) => {
    setDraft((d) => {
      const nextPrice = Number(nextPriceStr);
      const pct = Number(d.discountPercent);

      // If Regular price is empty and user already typed a valid Discount %, calculate Regular price.
      if (
        d.regularPrice.trim() === '' &&
        nextPriceStr.trim() !== '' &&
        Number.isFinite(nextPrice) &&
        nextPrice > 0 &&
        d.discountPercent.trim() !== '' &&
        Number.isFinite(pct) &&
        pct > 0 &&
        pct < 100
      ) {
        return {
          ...d,
          price: nextPriceStr,
          regularPrice: roundMoneyInput(nextPrice / (1 - pct / 100)),
        };
      }

      if (nextPriceStr.trim() !== '' && d.regularPrice.trim() !== '') {
        const derived = calculateDiscountPercentage(d.regularPrice, nextPriceStr);
        return {
          ...d,
          price: nextPriceStr,
          discountPercent: String(derived),
        };
      }

      return { ...d, price: nextPriceStr };
    });
  };

  const handleDraftRegularPriceChange = (nextRegularStr: string) => {
    setDraft((d) => {
      if (nextRegularStr.trim() !== '' && d.price.trim() !== '') {
        const derived = calculateDiscountPercentage(nextRegularStr, d.price);
        return {
          ...d,
          regularPrice: nextRegularStr,
          discountPercent: String(derived),
        };
      }

      const nextRegular = Number(nextRegularStr);
      const pct = Number(d.discountPercent);
      if (
        d.price.trim() === '' &&
        nextRegularStr.trim() !== '' &&
        Number.isFinite(nextRegular) &&
        nextRegular >= 0 &&
        d.discountPercent.trim() !== '' &&
        Number.isFinite(pct) &&
        pct >= 0 &&
        pct <= 100
      ) {
        return {
          ...d,
          regularPrice: nextRegularStr,
          price: roundMoneyInput(nextRegular * (1 - pct / 100)),
        };
      }

      return { ...d, regularPrice: nextRegularStr };
    });
  };

  const handleDraftDiscountChange = (nextDiscountStr: string) => {
    setDraft((d) => {
      const pct = Number(nextDiscountStr);
      if (nextDiscountStr.trim() === '' || !Number.isFinite(pct)) {
        return { ...d, discountPercent: nextDiscountStr };
      }

      const currentNum = Number(d.price);
      const regularNum = Number(d.regularPrice);

      // Primary requested behavior: when Current price is entered and user fills Discount %,
      // calculate Regular price automatically: regular = current / (1 - discount / 100).
      if (d.price.trim() !== '' && Number.isFinite(currentNum) && currentNum > 0) {
        if (pct >= 0 && pct < 100) {
          return {
            ...d,
            discountPercent: nextDiscountStr,
            regularPrice: roundMoneyInput(currentNum / (1 - pct / 100)),
          };
        }
        return { ...d, discountPercent: nextDiscountStr };
      }

      if (d.price.trim() !== '' && Number.isFinite(currentNum) && currentNum === 0 && pct === 0) {
        return {
          ...d,
          discountPercent: nextDiscountStr,
          regularPrice: '0',
        };
      }

      // Secondary fallback: if Current price is empty but Regular price is already filled,
      // derive Current price: current = regular * (1 - discount / 100).
      if (
        d.regularPrice.trim() !== '' &&
        Number.isFinite(regularNum) &&
        regularNum >= 0 &&
        pct >= 0 &&
        pct <= 100
      ) {
        return {
          ...d,
          discountPercent: nextDiscountStr,
          price: roundMoneyInput(regularNum * (1 - pct / 100)),
        };
      }

      return { ...d, discountPercent: nextDiscountStr };
    });
  };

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
      CURRENCY_OPTIONS.find((opt) => !usedCurrencies.has(opt.value))?.value ?? currencyCode;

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

    if (!form.name.trim()) {
      showToast('Name is required', 'error');
      return;
    }
    if (!VALID_DURATION_DAYS.includes(durationDays)) {
      showToast('Please choose a valid duration', 'error');
      return;
    }
    if (form.currencyPrices.length === 0) {
      showToast('Add at least one currency price using the + button', 'error');
      return;
    }
    if (!editing && !form.vaultId) {
      showToast('A vault is required for a new pricing option', 'error');
      return;
    }

    const primaryEntry =
      form.currencyPrices.find((item) => item.currency.toUpperCase() === 'INR') ??
      form.currencyPrices[0];

    setSaving(true);
    try {
      const body = {
        name: form.name,
        description: form.description || undefined,
        price: primaryEntry.price,
        regularPrice: primaryEntry.regularPrice,
        currency: primaryEntry.currency,
        currencyPrices: form.currencyPrices.map((item) => ({
          currency: item.currency,
          price: item.price,
          regularPrice: item.regularPrice,
        })),
        durationDays,
        isActive: form.isActive,
        ...(editing ? {} : { vaultId: form.vaultId }),
      };
      if (editing) {
        await adminUpdatePlan(editing.id, body);
        showToast('Plan updated', 'success');
      } else {
        await adminCreatePlan(body);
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

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res: any = await adminDeletePlan(deleteTarget.id);
      const refs = res?.references;
      showToast(
        refs ? `Plan archived (${refs.subscriptions} subscriptions preserved)` : 'Plan archived',
        'success',
      );
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const confirmRestore = async (p: SubscriptionPlan) => {
    try {
      await adminRestorePlan(p.id);
      showToast('Plan restored to the active catalog', 'success');
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const confirmPermanentDelete = async () => {
    if (!permTarget) return;
    setPermDeleting(true);
    try {
      await adminDeletePlanPermanent(permTarget.id);
      showToast('Plan deleted permanently', 'success');
      setPermTarget(null);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setPermDeleting(false);
    }
  };

  const openManage = (p: SubscriptionPlan) => {
    setManageTarget(p);
    setLinkedIds((p.vaults || []).map((v) => v.id));
  };

  const toggleVault = async (v: Vault) => {
    if (!manageTarget) return;
    try {
      if (linkedIds.includes(v.id)) {
        await adminUnlinkPlanVault(manageTarget.id, v.id);
        setLinkedIds((prev) => prev.filter((x) => x !== v.id));
        showToast('Removed vault from plan', 'success');
      } else {
        await adminLinkPlanVault(manageTarget.id, v.id);
        setLinkedIds((prev) => [...prev, v.id]);
        showToast('Linked vault to plan', 'success');
      }
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const columns: Column<SubscriptionPlan>[] = [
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
      key: 'vaults',
      label: 'Vault',
      render: (p) =>
        (p.vaults || []).length === 0 ? (
          <span className="text-content-faint">—</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {(p.vaults || []).map((v) => (
              <Badge key={v.id} variant="info">
                {v.name}
              </Badge>
            ))}
          </div>
        ),
    },
    {
      key: 'duration',
      label: 'Duration',
      render: (p) => (
        <span className="text-content-muted">{formatDurationLabel(p.durationDays)}</span>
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
    {
      key: 'status',
      label: 'Status',
      render: (p) =>
        p.status ? (
          <StatusBadge status={p.status} />
        ) : (
          <Badge variant={p.isActive ? 'success' : 'danger'}>
            {p.isActive ? 'Active' : 'Inactive'}
          </Badge>
        ),
    },
    {
      key: 'actions',
      label: '',
      render: (p) =>
        p.status === 'ARCHIVED' ? (
          <>
            <div className="hidden items-center gap-2 sm:flex">
              <Button maxWidth="max-w-md" variant="secondary" onClick={() => setDetailTarget(p)}>
                Details
              </Button>
              <Button maxWidth="max-w-md" variant="secondary" onClick={() => confirmRestore(p)}>
                Restore
              </Button>
              <Button maxWidth="max-w-md" variant="danger" onClick={() => setPermTarget(p)}>
                Delete
              </Button>
            </div>
            <ActionMenu
              className="sm:hidden"
              label={`Actions for ${p.name}`}
              items={[
                { label: 'Details', onClick: () => setDetailTarget(p) },
                { label: 'Restore', onClick: () => confirmRestore(p) },
                { label: 'Delete', danger: true, onClick: () => setPermTarget(p) },
              ]}
            />
          </>
        ) : (
          <>
            <div className="hidden items-center gap-2 sm:flex">
              <Button maxWidth="max-w-md" variant="secondary" onClick={() => setDetailTarget(p)}>
                Details
              </Button>
              <Button maxWidth="max-w-md" variant="secondary" onClick={() => openManage(p)}>
                Link vaults
              </Button>
              <Button maxWidth="max-w-md" variant="secondary" onClick={() => openEdit(p)}>
                Edit
              </Button>
              <Button maxWidth="max-w-md" variant="secondary" onClick={() => setDeleteTarget(p)}>
                Archive
              </Button>
              <Button maxWidth="max-w-md" variant="danger" onClick={() => setPermTarget(p)}>
                Delete
              </Button>
            </div>
            <ActionMenu
              className="sm:hidden"
              label={`Actions for ${p.name}`}
              items={[
                { label: 'Details', onClick: () => setDetailTarget(p) },
                { label: 'Link vaults', onClick: () => openManage(p) },
                { label: 'Edit', onClick: () => openEdit(p) },
                { label: 'Archive', danger: true, onClick: () => setDeleteTarget(p) },
                { label: 'Delete permanently', danger: true, onClick: () => setPermTarget(p) },
              ]}
            />
          </>
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Subscription Plans"
        subtitle={
          data ? `${data.meta.totalItems.toLocaleString()} total plans` : 'Manage pricing plans'
        }
        actions={
          <Button onClick={openCreate}>
            <span className="text-lg leading-none">+</span> New Plan
          </Button>
        }
      />

      <Card className="mb-6" padding={false}>
        <form onSubmit={handleSearch} className="grid gap-4 p-5 md:grid-cols-3">
          <Input
            label="Search"
            placeholder="Name, description"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            label="Status"
            placeholder="All active"
            value={isActive}
            onChange={(e) => {
              setPage(1);
              setIsActive(e.target.value);
            }}
            options={[
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
              { value: 'archived', label: 'Archived' },
            ]}
          />
          <div className="flex items-end">
            <Button type="submit" className="w-full">
              Search
            </Button>
          </div>
        </form>
      </Card>

      {loading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={load} />
        </Card>
      ) : data && data.items.length > 0 ? (
        <>
          <Table columns={columns} data={data.items} />
          <Pagination
            currentPage={data.meta.page}
            totalPages={data.meta.totalPages}
            onPageChange={setPage}
          />
        </>
      ) : (
        <Card>
          <EmptyState title="No plans found" description="Try adjusting your search or filters." />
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
              options={DURATION_OPTIONS}
            />
            {!editing && (
              <Select
                label="Vault"
                placeholder="Select a vault"
                value={form.vaultId}
                onChange={(e) => setForm((f) => ({ ...f, vaultId: e.target.value }))}
                options={allVaults
                  .filter((v) => v.status === 'ACTIVE')
                  .map((v) => ({ value: v.id, label: v.name }))}
              />
            )}
          </div>

          <div className="rounded-xl border border-line bg-surface-muted/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-content">Currency Pricing</p>
                <p className="text-xs text-content-muted">
                  Select a currency, enter prices for{' '}
                  <span className="font-medium text-content">
                    {formatDurationLabel(Number(form.durationDays))}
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
                  options={CURRENCY_OPTIONS.map((c) => {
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
                  onChange={(e) => handleDraftPriceChange(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Regular price"
                  type="number"
                  min={0}
                  step="any"
                  value={draft.regularPrice}
                  onChange={(e) => handleDraftRegularPriceChange(e.target.value)}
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
                  onChange={(e) => handleDraftDiscountChange(e.target.value)}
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
                    Customers save {formatPlanMoney(savings, draft.currency)} in {draft.currency}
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
                              {getCurrencyCountry(entry.currency)}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-content-muted">
                          {formatDurationLabel(Number(form.durationDays))}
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
            {detailTarget && detailTarget.status !== 'ARCHIVED' && (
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
                  {formatDurationLabel(detailTarget.durationDays)}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface-muted/40 p-3">
                <p className="text-xs text-content-muted">Status</p>
                <div className="mt-1">
                  {detailTarget.status ? (
                    <StatusBadge status={detailTarget.status} />
                  ) : (
                    <Badge variant={detailTarget.isActive ? 'success' : 'danger'}>
                      {detailTarget.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-line bg-surface-muted/40 p-3">
                <p className="text-xs text-content-muted">Primary Currency</p>
                <p className="mt-1 text-sm font-semibold text-content">
                  {detailTarget.currency} ({getCurrencyCountry(detailTarget.currency)})
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface-muted/40 p-3">
                <p className="text-xs text-content-muted">Subscriptions</p>
                <p className="mt-1 text-sm font-semibold text-content">
                  {detailTarget._count?.subscriptions ?? 0}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-content-muted">
                Linked Vaults
              </p>
              {(detailTarget.vaults || []).length === 0 ? (
                <p className="text-sm text-content-muted">No vaults linked.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {(detailTarget.vaults || []).map((v) => (
                    <Badge key={v.id} variant="info">
                      {v.name}
                    </Badge>
                  ))}
                </div>
              )}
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
                          {getCurrencyCountry(entry.currency)}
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

      <Modal
        isOpen={!!manageTarget}
        onClose={() => setManageTarget(null)}
        title={`Link vaults — ${manageTarget?.name || ''}`}
      >
        <div className="space-y-2">
          {allVaults.length === 0 && (
            <p className="text-sm text-content-muted">No vaults defined.</p>
          )}
          {allVaults.map((v) => {
            const linked = linkedIds.includes(v.id);
            return (
              <div
                key={v.id}
                className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-content">{v.name}</p>
                  <p className="text-xs text-content-muted">{v.status}</p>
                </div>
                <Button
                  maxWidth="max-w-md"
                  variant={linked ? 'secondary' : 'primary'}
                  onClick={() => toggleVault(v)}
                >
                  {linked ? 'Remove' : 'Link'}
                </Button>
              </div>
            );
          })}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Archive plan"
        message={`Archive "${deleteTarget?.name}"? It will be hidden from the public catalog but existing subscriptions and entitlements remain intact. You can restore it later.`}
        confirmText="Archive"
        loading={deleting}
      />

      <ConfirmDialog
        isOpen={!!permTarget}
        onClose={() => setPermTarget(null)}
        onConfirm={confirmPermanentDelete}
        title="Delete permanently"
        message={`Are you sure you want to delete "${permTarget?.name}"? This will permanently remove it and cannot be undone.`}
        confirmText="Yes, delete"
        loading={permDeleting}
      />
    </div>
  );
}
