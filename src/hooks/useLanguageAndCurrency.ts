import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export type Language = 'pt' | 'en';
export type Currency = 'real' | 'dollar' | 'euro';

export interface CurrencyConfig {
  symbol: string;
  decimalSeparator: string;
  groupSeparator: string;
}

const currencyConfigs: Record<Currency, CurrencyConfig> = {
  real: {
    symbol: 'R$',
    decimalSeparator: ',',
    groupSeparator: '.'
  },
  dollar: {
    symbol: '$',
    decimalSeparator: '.',
    groupSeparator: ','
  },
  euro: {
    symbol: '€',
    decimalSeparator: ',',
    groupSeparator: '.'
  }
};

export const useLanguageAndCurrency = () => {
  const { i18n } = useTranslation();
  const [currency, setCurrency] = useState<Currency>('real');

  // Carregar configurações salvas
  useEffect(() => {
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.get(['language', 'currency'], (data) => {
        if (data.language) {
          i18n.changeLanguage(data.language);
        }
        if (data.currency) {
          setCurrency(data.currency);
        }
      });
    }
  }, [i18n]);

  const changeLanguage = (lang: Language) => {
    i18n.changeLanguage(lang);
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.set({ language: lang });
    }
  };

  const changeCurrency = (newCurrency: Currency) => {
    setCurrency(newCurrency);
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.set({ currency: newCurrency });
    }
  };

  const saveHourlyWage = (wage: string) => {
    if (typeof chrome !== "undefined" && chrome.storage) {
      const numericWage = parseFloat(wage.replace(',', '.'));
      chrome.storage.local.set({ hourlyWage: numericWage });
    }
  };

  const getCurrentLanguage = (): Language => {
    return i18n.language as Language;
  };

  const getCurrencyConfig = (): CurrencyConfig => {
    return currencyConfigs[currency];
  };

  return {
    currentLanguage: getCurrentLanguage(),
    currency,
    currencyConfig: getCurrencyConfig(),
    changeLanguage,
    changeCurrency,
    saveHourlyWage
  };
};
