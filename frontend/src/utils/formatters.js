/**
 * Utility functions for formatting numbers, currency, and percentages across Zenve BI.
 */

/**
 * Formats a raw number as USD currency.
 * @param {number} value
 * @returns {string} Formatted currency string (e.g. "$1,234.56")
 */
export const formatCurrency = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '$0.00';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

/**
 * Formats a fraction or percentage decimal as a percentage string.
 * @param {number} value (e.g. 0.154 -> "15.4%")
 * @param {number} decimals
 * @returns {string}
 */
export const formatPercent = (value, decimals = 1) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0%';
  }
  return `${(value * 100).toFixed(decimals)}%`;
};

/**
 * Formats large metrics with K/M/B suffixes.
 * @param {number} num
 * @returns {string}
 */
export const formatCompactNumber = (num) => {
  if (num === null || num === undefined || isNaN(num)) {
    return '0';
  }
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    compactDisplay: 'short',
  }).format(num);
};

/**
 * Formats an ISO date string to readable format.
 * @param {string|Date} dateStr
 * @returns {string}
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};
