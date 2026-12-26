export const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

export const nowISO = () => new Date().toISOString();

export const formatDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('bn-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatMoney = (amount) => {
  return Number(amount || 0).toLocaleString('bn-BD');
};

export const dueStatus = (due) => {
  if (due > 0) return { label: 'বকি', color: '#dc2626' };
  if (due < 0) return { label: 'অগ্রিম', color: '#15803d' };
  return { label: 'শূন্য', color: '#64748b' };
};

export default { generateId, nowISO, formatDate, formatMoney, dueStatus };
