'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adminCreateOffer,
  adminDeleteOffer,
  adminListOffers,
  adminListPlans,
  adminListVaults,
  adminUpdateOffer,
} from '@/lib/services';
import {
  AdminBundleOffer,
  OfferCurrencyPrice,
  OfferPricingMode,
  OfferType,
  SubscriptionPlan,
  Vault,
} from '@/lib/types';
import {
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
import { formatMoney } from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';

const OFFER_TYPE_LABELS: Record<OfferType, string> = {
  FIXED_BUNDLE: 'Fixed Vault Bundle',
  PICK_N_BUNDLE: 'Pick Any N Vaults',
  PROMO_DISCOUNT: 'Promo Discount',
};

const DURATION_OPTIONS = [
  { value: '30', label: 'Monthly (30 days)' },
  { value: '90', label: '3 Months (90 days)' },
  { value: '180', label: '6 Months (180 days)' },
  { value: '365', label: '12 Months (365 days)' },
];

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

function getCurrencyCountry(code: string): string {
  return CURRENCY_META_MAP.get(code.toUpperCase())?.country ?? code.toUpperCase();
}

function formatOfferMoney(amount: number | string, currency: string): string {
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

function resolveOfferCurrencyRows(offer: AdminBundleOffer): OfferCurrencyPrice[] {
  if (offer.currencyPrices && offer.currencyPrices.length > 0) {
    return offer.currencyPrices.map((cp) => ({
      id: cp.id,
      currency: cp.currency.toUpperCase(),
      bundlePrice: cp.bundlePrice != null ? Number(cp.bundlePrice) : null,
      discountValue: cp.discountValue != null ? Number(cp.discountValue) : null,
    }));
  }
  return [
    {
      currency: (offer.currency || 'INR').toUpperCase(),
      bundlePrice: offer.bundlePrice != null ? Number(offer.bundlePrice) : null,
      discountValue: offer.discountValue != null ? Number(offer.discountValue) : null,
    },
  ];
}

const PRICING_MODE_OPTIONS = [
  { value: 'FIXED_PRICE', label: 'Fixed Bundle Price (e.g. ₹4,599 / $59)' },
  { value: 'PERCENTAGE_DISCOUNT', label: 'Percentage Off Combined Sum (e.g. 15%)' },
  { value: 'FIXED_DISCOUNT', label: 'Flat Amount Off Combined Sum (e.g. ₹400 / $5)' },
];

interface OfferCurrencyDraft {
  currency: string;
  value: string;
}

const emptyDraft: OfferCurrencyDraft = {
  currency: 'INR',
  value: '',
};

interface FormState {
  title: string;
  code: string;
  subtitle: string;
  badgeText: string;
  type: OfferType;
  pricingMode: OfferPricingMode;
  currencyPrices: OfferCurrencyPrice[];
  durationDays: string;
  minVaults: string;
  maxVaults: string;
  vaultIds: string[];
  validFrom: string;
  validUntil: string;
  usageLimit: string;
  perUserUsageLimit: string;
  allowCouponStacking: boolean;
  isFeatured: boolean;
  isActive: boolean;
}

const emptyForm: FormState = {
  title: '',
  code: '',
  subtitle: '',
  badgeText: 'Best Value',
  type: 'FIXED_BUNDLE',
  pricingMode: 'FIXED_PRICE',
  currencyPrices: [],
  durationDays: '30',
  minVaults: '2',
  maxVaults: '2',
  vaultIds: [],
  validFrom: '',
  validUntil: '',
  usageLimit: '',
  perUserUsageLimit: '1',
  allowCouponStacking: false,
  isFeatured: false,
  isActive: true,
};

function toDateInput(iso: string): string {
  if (!iso) return '';
  return iso.slice(0, 10);
}

export default function AdminOffersPage() {
  const { showToast } = useToast();
  const [vaults, setVaults] = useState<Vault[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [offers, setOffers] = useState<AdminBundleOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminBundleOffer | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [draft, setDraft] = useState<OfferCurrencyDraft>(emptyDraft);
  const [viewTarget, setViewTarget] = useState<AdminBundleOffer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminBundleOffer | null>(null);

  const loadData = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([
      adminListVaults({ limit: 50 }),
      adminListPlans({ limit: 100 }),
      adminListOffers({ limit: 100 }),
    ])
      .then(([vRes, pRes, oRes]) => {
        setVaults(vRes.items || []);
        setPlans(pRes.items || []);
        setOffers(oRes.items || []);
      })
      .catch((err) => {
        const msg = getErrorMessage(err);
        setError(msg);
        showToast(msg, 'error');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Helper: look up a vault's individual plan price for a chosen durationDays & currency
  const getVaultPriceForDuration = (
    vaultId: string,
    durationDays: number,
    currencyCode = 'INR',
  ) => {
    const target = currencyCode.trim().toUpperCase();
    const resolvePlanPrice = (p: SubscriptionPlan) => {
      const cp = p.currencyPrices?.find((row) => row.currency.toUpperCase() === target);
      if (cp) return Number(cp.price);
      if (p.currency.toUpperCase() === target) return Number(p.price);
      const usdCp = p.currencyPrices?.find((row) => row.currency.toUpperCase() === 'USD');
      if (usdCp) return Number(usdCp.price);
      return Number(p.price);
    };

    const match = plans.find(
      (p) =>
        p.isActive &&
        p.durationDays === durationDays &&
        (p.vaults?.some((v) => v.id === vaultId) ?? false),
    );
    if (match) return resolvePlanPrice(match);
    const anyPlan = plans.find(
      (p) => p.isActive && (p.vaults?.some((v) => v.id === vaultId) ?? false),
    );
    return anyPlan ? resolvePlanPrice(anyPlan) : 0;
  };

  const computeOfferSummary = (
    offer: {
      type: OfferType;
      pricingMode: OfferPricingMode;
      bundlePrice: number | null;
      discountValue: number | null;
      currency?: string;
      currencyPrices?: OfferCurrencyPrice[];
      durationDays: number;
      minVaults: number;
      vaultIds: string[];
    },
    requestedCurrency?: string,
  ) => {
    const targetCurrency = (requestedCurrency || offer.currency || 'INR').trim().toUpperCase();
    const matchedEntry = offer.currencyPrices?.find(
      (row) => row.currency.toUpperCase() === targetCurrency,
    );
    const effectiveCurrency = matchedEntry ? matchedEntry.currency.toUpperCase() : targetCurrency;
    const effectiveBundlePrice =
      matchedEntry !== undefined ? matchedEntry.bundlePrice : offer.bundlePrice;
    const effectiveDiscountValue =
      matchedEntry !== undefined ? matchedEntry.discountValue : offer.discountValue;

    const sampleIds =
      offer.type === 'PICK_N_BUNDLE'
        ? offer.vaultIds.slice(0, Math.max(2, offer.minVaults || 2))
        : offer.vaultIds;
    const individualSum = sampleIds.reduce(
      (sum, id) => sum + getVaultPriceForDuration(id, offer.durationDays, effectiveCurrency),
      0,
    );

    let finalPrice = individualSum;
    if (offer.pricingMode === 'FIXED_PRICE' && effectiveBundlePrice != null) {
      finalPrice = effectiveBundlePrice;
    } else if (offer.pricingMode === 'PERCENTAGE_DISCOUNT' && effectiveDiscountValue != null) {
      const raw = individualSum * (1 - effectiveDiscountValue / 100);
      finalPrice = Number.isInteger(individualSum)
        ? Math.max(0, Math.round(raw))
        : Math.max(0, Math.round(raw * 100) / 100);
    } else if (offer.pricingMode === 'FIXED_DISCOUNT' && effectiveDiscountValue != null) {
      finalPrice = Math.max(0, Math.round((individualSum - effectiveDiscountValue) * 100) / 100);
    }

    const savings = Math.max(0, Math.round((individualSum - finalPrice) * 100) / 100);
    const savingsPct = individualSum > 0 ? Math.round((savings / individualSum) * 100) : 0;

    return { currency: effectiveCurrency, individualSum, finalPrice, savings, savingsPct };
  };

  const activePreviewEntry = useMemo(() => {
    const draftCode = draft.currency.trim().toUpperCase();
    const hasDraftValue = draft.value.trim() !== '' && Number(draft.value) > 0;
    if (hasDraftValue) {
      const val = Number(draft.value);
      return {
        currency: draftCode,
        bundlePrice: form.pricingMode === 'FIXED_PRICE' ? val : null,
        discountValue: form.pricingMode !== 'FIXED_PRICE' ? val : null,
      };
    }
    const existingForDraft = form.currencyPrices.find(
      (item) => item.currency.toUpperCase() === draftCode,
    );
    if (existingForDraft) return existingForDraft;
    const primary =
      form.currencyPrices.find((item) => item.currency.toUpperCase() === 'INR') ??
      form.currencyPrices[0];
    if (primary) return primary;
    return {
      currency: draftCode || 'INR',
      bundlePrice: null,
      discountValue: null,
    };
  }, [draft, form.pricingMode, form.currencyPrices]);

  const draftPreview = useMemo(() => {
    const draftVal = draft.value.trim() !== '' ? Number(draft.value) : null;
    return computeOfferSummary(
      {
        type: form.type,
        pricingMode: form.pricingMode,
        bundlePrice: form.pricingMode === 'FIXED_PRICE' ? draftVal : null,
        discountValue: form.pricingMode !== 'FIXED_PRICE' ? draftVal : null,
        currency: draft.currency,
        durationDays: Number(form.durationDays) || 30,
        minVaults: Number(form.minVaults) || 2,
        vaultIds: form.vaultIds,
      },
      draft.currency,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, form.type, form.pricingMode, form.durationDays, form.minVaults, form.vaultIds, plans]);

  const modalPreview = useMemo(() => {
    return computeOfferSummary(
      {
        type: form.type,
        pricingMode: form.pricingMode,
        bundlePrice: activePreviewEntry.bundlePrice,
        discountValue: activePreviewEntry.discountValue,
        currency: activePreviewEntry.currency,
        durationDays: Number(form.durationDays) || 30,
        minVaults: Number(form.minVaults) || 2,
        vaultIds: form.vaultIds,
      },
      activePreviewEntry.currency,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, activePreviewEntry, plans]);

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offers.filter((o) => {
      if (typeFilter !== 'ALL' && o.type !== typeFilter) return false;
      if (statusFilter === 'ACTIVE' && !o.isActive) return false;
      if (statusFilter === 'INACTIVE' && o.isActive) return false;
      if (q) {
        const hay = `${o.title} ${o.code} ${o.subtitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [offers, search, typeFilter, statusFilter]);

  const stats = useMemo(() => {
    const activeCount = offers.filter((o) => o.isActive).length;
    const fixedCount = offers.filter((o) => o.type === 'FIXED_BUNDLE').length;
    const dynamicCount = offers.filter((o) => o.type !== 'FIXED_BUNDLE').length;
    const avgPct =
      offers.length > 0
        ? Math.round(
            offers.reduce((acc, o) => acc + computeOfferSummary(o).savingsPct, 0) / offers.length,
          )
        : 0;
    return { activeCount, fixedCount, dynamicCount, avgPct };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offers, plans]);

  const openCreateModal = () => {
    const activeIds = vaults
      .filter((v) => v.status === 'ACTIVE')
      .slice(0, 2)
      .map((v) => v.id);
    setEditing(null);
    setForm({
      ...emptyForm,
      vaultIds: activeIds,
    });
    setDraft({
      currency: plans[0]?.currency || 'INR',
      value: '',
    });
    setFormOpen(true);
  };

  const openEditModal = (offer: AdminBundleOffer) => {
    const existingRows = resolveOfferCurrencyRows(offer);
    const usedCurrencies = new Set(existingRows.map((row) => row.currency.toUpperCase()));
    const nextCurrency =
      CURRENCY_OPTIONS.find((opt) => !usedCurrencies.has(opt.value))?.value ??
      existingRows[0]?.currency ??
      'INR';

    setEditing(offer);
    setForm({
      title: offer.title,
      code: offer.code,
      subtitle: offer.subtitle,
      badgeText: offer.badgeText,
      type: offer.type,
      pricingMode: offer.pricingMode,
      currencyPrices: existingRows,
      durationDays: String(offer.durationDays),
      minVaults: String(offer.minVaults || 2),
      maxVaults: offer.maxVaults != null ? String(offer.maxVaults) : '',
      vaultIds: offer.vaultIds,
      validFrom: toDateInput(offer.validFrom),
      validUntil: toDateInput(offer.validUntil),
      usageLimit: offer.usageLimit != null ? String(offer.usageLimit) : '',
      perUserUsageLimit: String(offer.perUserUsageLimit || 1),
      allowCouponStacking: offer.allowCouponStacking,
      isFeatured: offer.isFeatured,
      isActive: offer.isActive,
    });
    setDraft({
      currency: nextCurrency,
      value: '',
    });
    setFormOpen(true);
  };

  const addCurrencyPriceRow = () => {
    const currencyCode = draft.currency.trim().toUpperCase();
    const numericVal = Number(draft.value);

    if (!currencyCode) {
      showToast('Select a currency first', 'error');
      return;
    }
    if (form.pricingMode === 'FIXED_PRICE') {
      if (draft.value.trim() === '' || !Number.isFinite(numericVal) || numericVal < 1) {
        showToast('Enter a valid bundle price (1 or more)', 'error');
        return;
      }
    } else {
      if (draft.value.trim() === '' || !Number.isFinite(numericVal) || numericVal <= 0) {
        showToast('Enter a valid discount value above 0', 'error');
        return;
      }
      if (form.pricingMode === 'PERCENTAGE_DISCOUNT' && numericVal > 95) {
        showToast('Percentage discount cannot exceed 95%', 'error');
        return;
      }
    }

    const nextEntry: OfferCurrencyPrice = {
      currency: currencyCode,
      bundlePrice: form.pricingMode === 'FIXED_PRICE' ? numericVal : null,
      discountValue: form.pricingMode !== 'FIXED_PRICE' ? numericVal : null,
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

    setForm((prev) => ({ ...prev, currencyPrices: updatedList }));
    setDraft({ currency: nextCurrency, value: '' });
  };

  const editCurrencyPriceRow = (entry: OfferCurrencyPrice) => {
    const rawVal = form.pricingMode === 'FIXED_PRICE' ? entry.bundlePrice : entry.discountValue;
    setDraft({
      currency: entry.currency,
      value: rawVal != null ? String(rawVal) : '',
    });
  };

  const removeCurrencyPriceRow = (currencyCode: string) => {
    setForm((prev) => ({
      ...prev,
      currencyPrices: prev.currencyPrices.filter(
        (item) => item.currency.toUpperCase() !== currencyCode.toUpperCase(),
      ),
    }));
  };

  const toggleVaultSelection = (vaultId: string) => {
    setForm((prev) => {
      const exists = prev.vaultIds.includes(vaultId);
      return {
        ...prev,
        vaultIds: exists
          ? prev.vaultIds.filter((id) => id !== vaultId)
          : [...prev.vaultIds, vaultId],
      };
    });
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Please enter an offer title', 'error');
      return;
    }
    if (form.vaultIds.length < 2 && form.type !== 'PROMO_DISCOUNT') {
      showToast('Select at least 2 vaults for a bundle offer', 'error');
      return;
    }
    if (form.vaultIds.length < 1) {
      showToast('Select at least 1 vault for this offer', 'error');
      return;
    }
    if (form.currencyPrices.length === 0) {
      showToast('Add at least one currency price using the + button', 'error');
      return;
    }

    if (form.type === 'PICK_N_BUNDLE') {
      const minV = Number(form.minVaults) || 0;
      const maxV = form.maxVaults ? Number(form.maxVaults) : null;
      if (minV < 2) {
        showToast('Pick Any N Vaults requires Minimum Vaults to be at least 2', 'error');
        return;
      }
      if (maxV !== null && maxV < minV) {
        showToast('Max Vaults cannot be less than Min Vaults', 'error');
        return;
      }
      if (form.vaultIds.length < minV) {
        showToast(`Eligible Vaults Pool must contain at least ${minV} vaults`, 'error');
        return;
      }
    }

    const primaryEntry =
      form.currencyPrices.find((item) => item.currency.toUpperCase() === 'INR') ??
      form.currencyPrices[0];

    const payload: Record<string, unknown> = {
      title: form.title.trim(),
      code: form.code.trim() ? form.code.trim().toUpperCase() : null,
      subtitle: form.subtitle.trim() || null,
      badgeText: form.badgeText.trim() || null,
      type: form.type,
      pricingMode: form.pricingMode,
      bundlePrice: form.pricingMode === 'FIXED_PRICE' ? primaryEntry.bundlePrice : null,
      discountValue: form.pricingMode !== 'FIXED_PRICE' ? primaryEntry.discountValue : null,
      currency: primaryEntry.currency,
      currencyPrices: form.currencyPrices.map((item) => ({
        currency: item.currency,
        bundlePrice: form.pricingMode === 'FIXED_PRICE' ? item.bundlePrice : null,
        discountValue: form.pricingMode !== 'FIXED_PRICE' ? item.discountValue : null,
      })),
      durationDays: Number(form.durationDays) || 30,
      minVaults: Math.max(1, Number(form.minVaults) || 2),
      maxVaults: form.maxVaults ? Math.max(1, Number(form.maxVaults)) : null,
      vaultIds: form.vaultIds,
      validFrom: form.validFrom ? new Date(`${form.validFrom}T00:00:00.000Z`).toISOString() : null,
      validUntil: form.validUntil
        ? new Date(`${form.validUntil}T23:59:59.999Z`).toISOString()
        : null,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      perUserUsageLimit: Math.max(1, Number(form.perUserUsageLimit) || 1),
      allowCouponStacking: form.allowCouponStacking,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editing) {
        const updated = await adminUpdateOffer(editing.id, payload);
        setOffers((prev) => prev.map((o) => (o.id === editing.id ? updated : o)));
        showToast('Offer updated', 'success');
      } else {
        const created = await adminCreateOffer(payload);
        setOffers((prev) => [created, ...prev]);
        showToast('Bundle offer created', 'success');
      }
      setFormOpen(false);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (offer: AdminBundleOffer) => {
    setBusyId(offer.id);
    try {
      const updated = await adminUpdateOffer(offer.id, { isActive: !offer.isActive });
      setOffers((prev) => prev.map((o) => (o.id === offer.id ? updated : o)));
      showToast(`Offer ${updated.isActive ? 'activated' : 'paused'}`, 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (offer: AdminBundleOffer) => {
    setBusyId(offer.id);
    try {
      const rows = resolveOfferCurrencyRows(offer);
      const copyPayload: Record<string, unknown> = {
        title: `${offer.title} (Copy)`,
        code: offer.code ? `${offer.code}-COPY-${Math.floor(100 + Math.random() * 900)}` : null,
        subtitle: offer.subtitle || null,
        badgeText: offer.badgeText || null,
        type: offer.type,
        pricingMode: offer.pricingMode,
        bundlePrice: offer.pricingMode === 'FIXED_PRICE' ? offer.bundlePrice : null,
        discountValue: offer.pricingMode !== 'FIXED_PRICE' ? offer.discountValue : null,
        currency: offer.currency,
        currencyPrices: rows.map((r) => ({
          currency: r.currency,
          bundlePrice: offer.pricingMode === 'FIXED_PRICE' ? r.bundlePrice : null,
          discountValue: offer.pricingMode !== 'FIXED_PRICE' ? r.discountValue : null,
        })),
        durationDays: offer.durationDays,
        minVaults: offer.minVaults,
        maxVaults: offer.maxVaults,
        vaultIds: offer.vaultIds,
        validFrom: offer.validFrom || null,
        validUntil: offer.validUntil || null,
        usageLimit: offer.usageLimit,
        perUserUsageLimit: offer.perUserUsageLimit,
        allowCouponStacking: offer.allowCouponStacking,
        isFeatured: false,
        isActive: false,
      };
      const created = await adminCreateOffer(copyPayload);
      setOffers((prev) => [created, ...prev]);
      showToast('Offer duplicated as paused draft', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await adminDeleteOffer(deleteTarget.id);
      setOffers((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast('Offer deleted', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const vaultMap = useMemo(() => new Map(vaults.map((v) => [v.id, v])), [vaults]);

  const columns: Column<AdminBundleOffer>[] = [
    {
      key: 'title',
      label: 'Offer & Code',
      render: (row) => (
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-content">{row.title}</span>
            {row.isFeatured && <Badge variant="premium">Featured</Badge>}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-content-muted">
            {row.code && (
              <span className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold text-content">
                {row.code}
              </span>
            )}
            {row.badgeText && <span>{row.badgeText}</span>}
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (row) => (
        <div>
          <Badge variant={row.type === 'FIXED_BUNDLE' ? 'info' : 'warning'}>
            {OFFER_TYPE_LABELS[row.type]}
          </Badge>
          {row.type === 'PICK_N_BUNDLE' && (
            <p className="mt-1 text-[11px] text-content-muted">
              Select {row.minVaults}
              {row.maxVaults && row.maxVaults > row.minVaults ? `–${row.maxVaults}` : ''} vaults
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'vaults',
      label: 'Included Vaults',
      render: (row) => (
        <div className="flex flex-wrap gap-1 max-w-[260px]">
          {row.type === 'PICK_N_BUNDLE' ? (
            <Badge variant="neutral">Any from {row.vaultIds.length} active vaults</Badge>
          ) : (
            row.vaultIds.map((vid) => (
              <Badge key={vid} variant="neutral">
                {vaultMap.get(vid)?.name?.replace(/\s*Vault$/i, '') || 'Vault'}
              </Badge>
            ))
          )}
        </div>
      ),
    },
    {
      key: 'duration',
      label: 'Duration',
      render: (row) => (
        <span className="text-xs font-semibold text-content">{row.durationDays} days</span>
      ),
    },
    {
      key: 'pricing',
      label: 'Bundle Pricing',
      render: (row) => {
        const calc = computeOfferSummary(row);
        const rows = resolveOfferCurrencyRows(row);
        return (
          <div className="text-xs space-y-1">
            <div className="flex items-baseline gap-1.5">
              {calc.individualSum > calc.finalPrice && (
                <span className="text-content-faint line-through">
                  {formatOfferMoney(calc.individualSum, calc.currency)}
                </span>
              )}
              <span className="text-sm font-bold text-content">
                {row.pricingMode === 'FIXED_PRICE'
                  ? formatOfferMoney(calc.finalPrice, calc.currency)
                  : row.pricingMode === 'PERCENTAGE_DISCOUNT'
                    ? `${row.discountValue}% Off Sum (${formatOfferMoney(calc.finalPrice, calc.currency)})`
                    : `${formatOfferMoney(row.discountValue ?? 0, calc.currency)} Off`}
              </span>
            </div>
            {calc.savings > 0 && (
              <span className="inline-block rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">
                Save {formatOfferMoney(calc.savings, calc.currency)} ({calc.savingsPct}%)
              </span>
            )}
            {rows.length > 1 && (
              <div className="flex flex-wrap items-center gap-1">
                <Badge variant="neutral">{rows.length} currencies</Badge>
                <span className="text-[11px] text-content-muted">
                  {rows.map((r) => r.currency).join(', ')}
                </span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'warning'}>
          {row.isActive ? 'ACTIVE' : 'PAUSED'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setViewTarget(row)}>
            View
          </Button>
          <Button size="sm" variant="outline" onClick={() => openEditModal(row)}>
            Edit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={busyId === row.id}
            onClick={() => handleToggleActive(row)}
          >
            {row.isActive ? 'Pause' : 'Activate'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={busyId === row.id}
            onClick={() => handleDuplicate(row)}
          >
            Duplicate
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={busyId === row.id}
            onClick={() => setDeleteTarget(row)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bundles & Offers"
        subtitle="Configure multi-vault bundle pricing, Pick-Any-N combos, and promotional offers — synced against live Vaults & Plans."
        actions={<Button onClick={openCreateModal}>+ Create Bundle / Offer</Button>}
      />

      {/* Filters & Offers Table */}
      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="sm:max-w-xs w-full">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search offer title or code..."
              />
            </div>
            <div className="sm:w-52 w-full">
              <Select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Offer Types' },
                  { value: 'FIXED_BUNDLE', label: 'Fixed Vault Bundles' },
                  { value: 'PICK_N_BUNDLE', label: 'Pick Any N Vaults' },
                  { value: 'PROMO_DISCOUNT', label: 'Promo Discounts' },
                ]}
              />
            </div>
            <div className="sm:w-40 w-full">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Statuses' },
                  { value: 'ACTIVE', label: 'Active' },
                  { value: 'INACTIVE', label: 'Paused' },
                ]}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : filteredOffers.length === 0 ? (
          <EmptyState
            title={
              offers.length === 0 ? 'No bundle offers created yet' : 'No offers match your filter'
            }
            description={
              offers.length === 0
                ? 'Create your first fixed bundle, Pick-Any-N combo, or promotional discount to show it live on the website.'
                : 'Try adjusting your search or status filter.'
            }
            action={<Button onClick={openCreateModal}>+ Create Offer</Button>}
          />
        ) : (
          <Table data={filteredOffers} columns={columns} rowKey={(row) => row.id} />
        )}
      </Card>

      {/* Create / Edit Modal with Live Savings Calculator */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Bundle / Offer' : 'Create Bundle / Offer'}
        maxWidth="max-w-5xl"
      >
        <form onSubmit={handleSaveOffer} className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
            {/* Left 7 cols: Core Offer Details */}
            <div className="space-y-4 lg:col-span-7">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Offer Title"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Executive + Global Duo"
                />
                <Input
                  label="Offer Code (Optional)"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. DUO-4599"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Select
                  label="Offer Type"
                  value={form.type}
                  onChange={(e) => {
                    const nextType = e.target.value as OfferType;
                    const activeIds = vaults.filter((v) => v.status === 'ACTIVE').map((v) => v.id);
                    setForm((prev) => ({
                      ...prev,
                      type: nextType,
                      vaultIds:
                        nextType === 'PICK_N_BUNDLE' && prev.vaultIds.length < 3
                          ? activeIds
                          : prev.vaultIds,
                    }));
                  }}
                  options={[
                    { value: 'FIXED_BUNDLE', label: 'Fixed Vault Bundle (X1 + X2)' },
                    { value: 'PICK_N_BUNDLE', label: 'Pick Any N Vaults Combo' },
                    { value: 'PROMO_DISCOUNT', label: 'Promotional Discount Offer' },
                  ]}
                />
                <Input
                  label="Highlight Badge"
                  value={form.badgeText}
                  onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                  placeholder="e.g. Most Popular"
                />
              </div>

              <Textarea
                label="Customer Subtitle / Value Pitch"
                rows={2}
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="Unlock both included vaults simultaneously at one discounted price."
              />

              {/* Duration & Pricing Mode */}
              <div className="grid gap-3 sm:grid-cols-2">
                <Select
                  label="Duration"
                  value={form.durationDays}
                  onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                  options={DURATION_OPTIONS}
                />
                <Select
                  label="Pricing Mode"
                  value={form.pricingMode}
                  onChange={(e) => {
                    const nextMode = e.target.value as OfferPricingMode;
                    setForm((prev) => ({
                      ...prev,
                      pricingMode: nextMode,
                      currencyPrices:
                        (prev.pricingMode === 'FIXED_PRICE') !== (nextMode === 'FIXED_PRICE')
                          ? []
                          : prev.currencyPrices,
                    }));
                    setDraft((d) => ({ ...d, value: '' }));
                  }}
                  options={PRICING_MODE_OPTIONS}
                />
              </div>
            </div>

            {/* Right 5 cols: Live Pricing Calculator & Customer Card Preview */}
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-line bg-surface-muted p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-content-faint">
                  Live Price Breakdown ({modalPreview.currency})
                </p>
                <dl className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-content-muted">
                      Individual Vaults Sum (
                      {form.type === 'PICK_N_BUNDLE'
                        ? `any ${form.minVaults}`
                        : form.vaultIds.length}
                      )
                    </dt>
                    <dd className="font-semibold text-content">
                      {formatOfferMoney(modalPreview.individualSum, modalPreview.currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-content-muted">Customer Bundle Price</dt>
                    <dd className="text-base font-extrabold text-brand-600 dark:text-brand-300">
                      {formatOfferMoney(modalPreview.finalPrice, modalPreview.currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2">
                    <dt className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Customer Savings
                    </dt>
                    <dd className="font-extrabold text-emerald-700 dark:text-emerald-400">
                      {formatOfferMoney(modalPreview.savings, modalPreview.currency)} (
                      {modalPreview.savingsPct}% off)
                    </dd>
                  </div>
                </dl>
                {modalPreview.individualSum > 0 &&
                  modalPreview.finalPrice >= modalPreview.individualSum && (
                    <p className="mt-2.5 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      Tip: Bundle price is equal to or higher than buying vaults individually. Lower
                      it so customers see savings.
                    </p>
                  )}
              </div>

              {/* Miniature Customer Card Preview */}
              <div className="rounded-2xl border border-[#D6952F]/40 bg-gradient-to-br from-[#061B36] to-[#0D2B52] p-4 text-white shadow-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#D6952F]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F0C27B]">
                    {form.badgeText || OFFER_TYPE_LABELS[form.type]}
                  </span>
                  {modalPreview.savingsPct > 0 && (
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      Save {modalPreview.savingsPct}%
                    </span>
                  )}
                </div>
                <h4 className="mt-2.5 text-base font-bold">
                  {form.title || 'Untitled Bundle Offer'}
                </h4>
                <p className="mt-1 text-xs text-[#C9D3EA] line-clamp-2">
                  {form.subtitle ||
                    'Unlock multiple Opportunity Vaults together at one discounted price.'}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {form.vaultIds.slice(0, 4).map((vid) => (
                    <span
                      key={vid}
                      className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold"
                    >
                      {vaultMap.get(vid)?.name?.replace(/\s*Vault$/i, '') || 'Vault'}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex items-baseline justify-between border-t border-white/10 pt-3">
                  <div>
                    {modalPreview.individualSum > modalPreview.finalPrice && (
                      <span className="mr-1.5 text-xs text-slate-400 line-through">
                        {formatOfferMoney(modalPreview.individualSum, modalPreview.currency)}
                      </span>
                    )}
                    <span className="text-xl font-extrabold text-[#F0C27B]">
                      {formatOfferMoney(modalPreview.finalPrice, modalPreview.currency)}
                    </span>
                    <span className="ml-1 text-[11px] text-slate-300">/ {form.durationDays}d</span>
                  </div>
                  <span className="rounded-lg bg-[#D6952F] px-3 py-1 text-[11px] font-bold text-[#061B36]">
                    {form.type === 'PICK_N_BUNDLE'
                      ? `Pick Any ${form.minVaults || 2}`
                      : 'Unlock Bundle'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width sections below */}
          {/* Multi-Currency Pricing Builder & Table */}
          <div className="rounded-xl border border-line bg-surface-muted/40 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-content">Currency Pricing</p>
                <p className="text-xs text-content-muted">
                  Choose a currency, enter{' '}
                  {form.pricingMode === 'FIXED_PRICE'
                    ? 'bundle price'
                    : form.pricingMode === 'PERCENTAGE_DISCOUNT'
                      ? 'discount %'
                      : 'flat discount'}
                  , and click + to add it to the final price table below.
                </p>
              </div>
              <Badge variant="info">
                {form.currencyPrices.length}{' '}
                {form.currencyPrices.length === 1 ? 'currency' : 'currencies'}
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-5">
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
                  label={
                    form.pricingMode === 'FIXED_PRICE'
                      ? `Bundle Price (${draft.currency})`
                      : form.pricingMode === 'PERCENTAGE_DISCOUNT'
                        ? 'Discount (%)'
                        : `Flat Off (${draft.currency})`
                  }
                  type="number"
                  min={form.pricingMode === 'FIXED_PRICE' ? 1 : 0.01}
                  max={form.pricingMode === 'PERCENTAGE_DISCOUNT' ? 95 : undefined}
                  step="any"
                  value={draft.value}
                  onChange={(e) => setDraft((d) => ({ ...d, value: e.target.value }))}
                  placeholder={
                    form.pricingMode === 'FIXED_PRICE'
                      ? 'e.g. 59'
                      : form.pricingMode === 'PERCENTAGE_DISCOUNT'
                        ? '15'
                        : '10'
                  }
                />
              </div>
              <div className="sm:col-span-3">
                <Input
                  label="Final Price"
                  readOnly
                  tabIndex={-1}
                  value={formatOfferMoney(draftPreview.finalPrice, draft.currency)}
                />
              </div>
              <div className="sm:col-span-1">
                <Button
                  type="button"
                  onClick={addCurrencyPriceRow}
                  title="Add currency price"
                  aria-label="Add currency price"
                  className="w-full px-0 text-lg font-bold"
                >
                  +
                </Button>
              </div>
            </div>

            <div className="flex min-h-5 flex-wrap items-center gap-2 text-xs text-content-muted">
              <span>
                Vaults sum in {draft.currency}:{' '}
                <strong className="text-content">
                  {formatOfferMoney(draftPreview.individualSum, draft.currency)}
                </strong>
              </span>
              {draft.value.trim() !== '' && draftPreview.savings > 0 && (
                <>
                  <span>·</span>
                  <Badge variant="success">{draftPreview.savingsPct}% OFF</Badge>
                  <span>Saves {formatOfferMoney(draftPreview.savings, draft.currency)}</span>
                </>
              )}
            </div>

            <div className="overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="min-w-full divide-y divide-line text-xs">
                <thead className="bg-surface-muted/70 text-left text-[11px] font-semibold uppercase tracking-wide text-content-muted">
                  <tr>
                    <th className="px-3 py-2">Currency</th>
                    <th className="px-3 py-2">Vaults Sum</th>
                    <th className="px-3 py-2">Rule / Value</th>
                    <th className="px-3 py-2">Final Price</th>
                    <th className="px-3 py-2">Savings</th>
                    <th className="px-3 py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {form.currencyPrices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-4 text-center text-content-muted">
                        No currency prices added yet. Select a currency, enter the price or
                        discount, and click +.
                      </td>
                    </tr>
                  ) : (
                    form.currencyPrices.map((entry) => {
                      const rowSummary = computeOfferSummary(
                        {
                          type: form.type,
                          pricingMode: form.pricingMode,
                          bundlePrice: entry.bundlePrice,
                          discountValue: entry.discountValue,
                          currency: entry.currency,
                          durationDays: Number(form.durationDays) || 30,
                          minVaults: Number(form.minVaults) || 2,
                          vaultIds: form.vaultIds,
                        },
                        entry.currency,
                      );
                      return (
                        <tr key={entry.currency} className="hover:bg-surface-muted/40">
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <Badge variant="neutral">{entry.currency}</Badge>
                              <span className="text-content-muted">
                                {getCurrencyCountry(entry.currency)}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-content-muted">
                            {formatOfferMoney(rowSummary.individualSum, entry.currency)}
                          </td>
                          <td className="px-3 py-2 text-content">
                            {form.pricingMode === 'FIXED_PRICE'
                              ? formatOfferMoney(entry.bundlePrice ?? 0, entry.currency)
                              : form.pricingMode === 'PERCENTAGE_DISCOUNT'
                                ? `${entry.discountValue ?? 0}% Off`
                                : `${formatOfferMoney(entry.discountValue ?? 0, entry.currency)} Off`}
                          </td>
                          <td className="px-3 py-2 font-bold text-content">
                            {formatOfferMoney(rowSummary.finalPrice, entry.currency)}
                          </td>
                          <td className="px-3 py-2">
                            {rowSummary.savingsPct > 0 ? (
                              <Badge variant="success">{rowSummary.savingsPct}% OFF</Badge>
                            ) : (
                              <span className="text-content-faint">—</span>
                            )}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => editCurrencyPriceRow(entry)}
                                className="font-medium text-brand-600 hover:underline dark:text-brand-300"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => removeCurrencyPriceRow(entry.currency)}
                                className="font-medium text-red-600 hover:underline dark:text-red-400"
                              >
                                Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pick Any N Rules + Usage Caps */}
          {form.type === 'PICK_N_BUNDLE' && (
            <div className="rounded-xl border border-brand-400/35 bg-brand-50/40 p-3 space-y-2.5 dark:border-brand-400/25 dark:bg-brand-950/25">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-content">
                  Pick Any N Rule Configuration
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'Pick Any 2', min: '2', max: '2' },
                    { label: 'Pick Any 3', min: '3', max: '3' },
                    { label: 'Pick 2–3', min: '2', max: '3' },
                    { label: 'Pick 2+', min: '2', max: '' },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          minVaults: preset.min,
                          maxVaults: preset.max,
                        }))
                      }
                      className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                        form.minVaults === preset.min && form.maxVaults === preset.max
                          ? 'border-brand-500 bg-brand-500 text-white'
                          : 'border-line bg-surface text-content-muted hover:border-brand-400'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Minimum Vaults Customer Must Pick"
                  type="number"
                  min={2}
                  value={form.minVaults}
                  onChange={(e) => setForm({ ...form, minVaults: e.target.value })}
                />
                <Input
                  label="Maximum Vaults (Empty = No Cap)"
                  type="number"
                  min={2}
                  value={form.maxVaults}
                  onChange={(e) => setForm({ ...form, maxVaults: e.target.value })}
                  placeholder="e.g. 2 or leave blank for 2+"
                />
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Global Cap (Optional)"
              type="number"
              min={1}
              value={form.usageLimit}
              onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
              placeholder="Unlimited"
            />
            <Input
              label="Per-User Limit"
              type="number"
              min={1}
              value={form.perUserUsageLimit}
              onChange={(e) => setForm({ ...form, perUserUsageLimit: e.target.value })}
            />
            <Input
              label="Valid From (Optional)"
              type="date"
              value={form.validFrom}
              onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
            />
            <Input
              label="Valid Until (Optional)"
              type="date"
              value={form.validUntil}
              onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
            />
          </div>

          {/* Vaults Selection */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-content">
                {form.type === 'PICK_N_BUNDLE'
                  ? 'Eligible Vaults Pool (Users pick from these)'
                  : 'Included Vaults (Unlocked together on purchase)'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      vaultIds: vaults.filter((v) => v.status === 'ACTIVE').map((v) => v.id),
                    }))
                  }
                  className="text-[11px] font-semibold text-brand-600 hover:underline dark:text-brand-300 cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, vaultIds: [] }))}
                  className="text-[11px] font-semibold text-content-muted hover:underline cursor-pointer"
                >
                  Clear
                </button>
                <span className="text-xs font-semibold text-content-muted">
                  ({form.vaultIds.length} selected)
                </span>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 max-h-52 overflow-y-auto rounded-xl border border-line p-2.5">
              {vaults
                .filter((v) => v.status === 'ACTIVE')
                .map((v) => {
                  const checked = form.vaultIds.includes(v.id);
                  const unitPrice = getVaultPriceForDuration(
                    v.id,
                    Number(form.durationDays) || 30,
                    activePreviewEntry.currency,
                  );
                  return (
                    <label
                      key={v.id}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                        checked
                          ? 'border-brand-500 bg-brand-50/70 font-semibold text-content dark:bg-brand-950/50'
                          : 'border-line bg-surface hover:bg-surface-muted'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleVaultSelection(v.id)}
                          className="h-4 w-4 rounded accent-brand-500"
                        />
                        <span className="truncate">{v.name}</span>
                      </span>
                      <span className="shrink-0 font-bold text-content-muted">
                        {unitPrice > 0
                          ? formatOfferMoney(unitPrice, activePreviewEntry.currency)
                          : '—'}
                      </span>
                    </label>
                  );
                })}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-content">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 rounded accent-brand-500"
              />
              <span>Active (visible to customers)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="h-4 w-4 rounded accent-brand-500"
              />
              <span>Featured Spotlight</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.allowCouponStacking}
                onChange={(e) => setForm({ ...form, allowCouponStacking: e.target.checked })}
                className="h-4 w-4 rounded accent-brand-500"
              />
              <span>Allow Coupon Stacking</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} disabled={saving}>
              {editing ? 'Save Changes' : 'Create Offer'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Offer Details Modal */}
      <Modal
        isOpen={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `Offer Details — ${viewTarget.title}` : 'Offer Details'}
        maxWidth="max-w-2xl"
      >
        {viewTarget &&
          (() => {
            const summary = computeOfferSummary(viewTarget);
            const currencyRows = resolveOfferCurrencyRows(viewTarget);
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={viewTarget.type === 'FIXED_BUNDLE' ? 'info' : 'warning'}>
                      {OFFER_TYPE_LABELS[viewTarget.type]}
                    </Badge>
                    <Badge variant={viewTarget.isActive ? 'success' : 'warning'}>
                      {viewTarget.isActive ? 'ACTIVE' : 'PAUSED'}
                    </Badge>
                    {viewTarget.isFeatured && <Badge variant="premium">Featured</Badge>}
                    {viewTarget.code && (
                      <span className="rounded bg-surface-muted px-2 py-0.5 font-mono text-xs font-semibold text-content">
                        {viewTarget.code}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-content-muted">
                    Duration:{' '}
                    <strong className="text-content">{viewTarget.durationDays} days</strong>
                  </span>
                </div>

                {viewTarget.subtitle && (
                  <p className="text-sm text-content-muted leading-relaxed">
                    {viewTarget.subtitle}
                  </p>
                )}

                {/* Included / Eligible Vaults with Individual Prices */}
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-content-faint">
                    {viewTarget.type === 'PICK_N_BUNDLE'
                      ? `Eligible Vaults Pool (Customer picks ${viewTarget.minVaults}${
                          viewTarget.maxVaults && viewTarget.maxVaults > viewTarget.minVaults
                            ? `–${viewTarget.maxVaults}`
                            : ''
                        } from ${viewTarget.vaultIds.length})`
                      : `Included Vaults (${viewTarget.vaultIds.length} unlocked together)`}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {viewTarget.vaultIds.map((vid) => {
                      const v = vaultMap.get(vid);
                      const unitPrice = getVaultPriceForDuration(
                        vid,
                        viewTarget.durationDays,
                        summary.currency,
                      );
                      return (
                        <div
                          key={vid}
                          className="flex items-center justify-between rounded-xl border border-line bg-surface-muted px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-content truncate">
                            {v?.name || vid}
                          </span>
                          <span className="font-bold text-content-muted shrink-0 ml-2">
                            {unitPrice > 0 ? formatOfferMoney(unitPrice, summary.currency) : '—'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Currency Pricing Entries Table */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-content-faint">
                      Currency Pricing Entries
                    </p>
                    <Badge variant="neutral">{currencyRows.length} configured</Badge>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-line bg-surface">
                    <table className="min-w-full divide-y divide-line text-xs">
                      <thead className="bg-surface-muted/70 text-left text-[11px] font-semibold uppercase tracking-wide text-content-muted">
                        <tr>
                          <th className="px-3 py-2">Currency</th>
                          <th className="px-3 py-2">Vaults Sum</th>
                          <th className="px-3 py-2">Final Price</th>
                          <th className="px-3 py-2">Savings</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {currencyRows.map((entry) => {
                          const rowSummary = computeOfferSummary(viewTarget, entry.currency);
                          return (
                            <tr key={entry.currency}>
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-1.5">
                                  <Badge variant="neutral">{entry.currency}</Badge>
                                  <span className="text-content-muted">
                                    {getCurrencyCountry(entry.currency)}
                                  </span>
                                </div>
                              </td>
                              <td className="px-3 py-2 text-content-muted line-through">
                                {formatOfferMoney(rowSummary.individualSum, entry.currency)}
                              </td>
                              <td className="px-3 py-2 font-bold text-content">
                                {formatOfferMoney(rowSummary.finalPrice, entry.currency)}
                              </td>
                              <td className="px-3 py-2">
                                {rowSummary.savingsPct > 0 ? (
                                  <Badge variant="success">
                                    Save {formatOfferMoney(rowSummary.savings, entry.currency)} (
                                    {rowSummary.savingsPct}%)
                                  </Badge>
                                ) : (
                                  <span className="text-content-faint">—</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pricing & Configuration Summary */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-line bg-surface-muted p-3.5 text-xs space-y-1.5">
                    <p className="font-bold uppercase tracking-wider text-[10.5px] text-content-faint">
                      Pricing Breakdown ({summary.currency})
                    </p>
                    <div className="flex justify-between">
                      <span className="text-content-muted">Combined Individual Sum</span>
                      <span className="line-through text-content-faint">
                        {formatOfferMoney(summary.individualSum, summary.currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-content-muted">Offer Price</span>
                      <span className="text-sm font-extrabold text-brand-600 dark:text-brand-300">
                        {formatOfferMoney(summary.finalPrice, summary.currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Customer Savings
                      </span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">
                        {formatOfferMoney(summary.savings, summary.currency)} ({summary.savingsPct}
                        %)
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-surface-muted p-3.5 text-xs space-y-1.5">
                    <p className="font-bold uppercase tracking-wider text-[10.5px] text-content-faint">
                      Limits &amp; Settings
                    </p>
                    <div className="flex justify-between">
                      <span className="text-content-muted">Redemptions Used</span>
                      <span className="font-semibold text-content">
                        {viewTarget.usageCount ?? 0}
                        {viewTarget.usageLimit ? ` / ${viewTarget.usageLimit}` : ''}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-content-muted">Global Cap</span>
                      <span className="font-semibold text-content">
                        {viewTarget.usageLimit ? `${viewTarget.usageLimit} uses` : 'Unlimited'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-content-muted">Per-User Limit</span>
                      <span className="font-semibold text-content">
                        {viewTarget.perUserUsageLimit}x
                      </span>
                    </div>
                    {(viewTarget.validFrom || viewTarget.validUntil) && (
                      <div className="flex justify-between">
                        <span className="text-content-muted">Active Window</span>
                        <span className="font-semibold text-content">
                          {viewTarget.validFrom ? viewTarget.validFrom.slice(0, 10) : 'Now'} →{' '}
                          {viewTarget.validUntil ? viewTarget.validUntil.slice(0, 10) : 'Ongoing'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-line pt-4">
                  <Button type="button" variant="outline" onClick={() => setViewTarget(null)}>
                    Close
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      const target = viewTarget;
                      setViewTarget(null);
                      openEditModal(target);
                    }}
                  >
                    Edit Offer
                  </Button>
                </div>
              </div>
            );
          })()}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Offer"
        message={`Delete "${deleteTarget?.title || ''}"? It will be hidden from the website while keeping existing purchase records intact.`}
        confirmText="Delete"
      />
    </div>
  );
}
