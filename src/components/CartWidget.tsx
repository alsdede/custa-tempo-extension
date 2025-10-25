import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageAndCurrency } from '../hooks/useLanguageAndCurrency';

interface CartWidgetProps {
  cartPrice: number;
}

export function CartWidget({ cartPrice }: CartWidgetProps) {
  const { t } = useTranslation();
  const { currencyConfig } = useLanguageAndCurrency();
  const [hourlyWage, setHourlyWage] = useState<string>('0.00');
  const [result, setResult] = useState<number | null>(null);

  useEffect(() => {
    // Carregar o salário por hora do storage
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['hourlyWage'], (data) => {
        if (data.hourlyWage) {
          setHourlyWage(String(data.hourlyWage));
        }
      });
    }
  }, []);

  useEffect(() => {
    if (Number(hourlyWage) > 0 && cartPrice > 0) {
      const totalSeconds = (cartPrice / Number(hourlyWage)) * 3600;
      setResult(totalSeconds);
    } else {
      setResult(null);
    }
  }, [hourlyWage, cartPrice]);

  const openExtension = () => {
    chrome.storage.local.set({ selectedPrice: cartPrice });
    chrome.runtime.sendMessage({ action: 'openExtension' });
  };

  const containerStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: '28rem',
    margin: '0 auto',
    padding: '1rem',
    background: '#fff',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: '#FF5B10',
    borderTopLeftRadius: '20px',
    borderBottomLeftRadius: '20px',
    borderBottomRightRadius: '20px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',

  };

  const logoContainerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    width: '100%'
  };

  const logoStyle: React.CSSProperties = {
    height: '3rem',
    width: '3rem'
  };

  const titleStyle: React.CSSProperties = {
    color: 'white',
    fontWeight: 'bold',
    fontSize: '1.125rem'
  };

  const openButtonStyle: React.CSSProperties = {
    color: 'rgba(255, 255, 255, 0.8)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.875rem',
    transition: 'color 0.2s'
  };

  const resultContainerStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '0.5rem',

  };

  const resultTextStyle: React.CSSProperties = {
    fontSize: '0.875rem',
    color: '#6b7280',
    marginBottom: '0.5rem',
    textAlign: 'center'
  };

  const timeContainerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around'
  };

  const timeBlockStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  };

  const timeValueStyle: React.CSSProperties = {
    fontSize: '1.5rem',
    fontWeight: '800',
    color: "#FF5B10"
  };

  const timeLabelStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    color: '#6b7280'
  };

  const separatorStyle: React.CSSProperties = {
    height: '2rem',
    width: '1px',
    background: '#d1d5db'
  };

  const wageInfoStyle: React.CSSProperties = {
    marginTop: '0.75rem',
    textAlign: 'center',
    fontSize: '0.75rem',
    color: '#6b7280'
  };

  const wageValueStyle: React.CSSProperties = {
    fontWeight: 'bold',
    color: "#FF5B10"
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    background: 'white',
    color: "#FF5B10",
    fontWeight: '600',
    padding: '0.75rem 1rem',
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={logoContainerStyle}>
          <img src={chrome.runtime.getURL('custa-logo.svg')} alt="Logo" style={logoStyle} />
     
        </div>
        {/* <button onClick={openExtension} style={openButtonStyle}>
          Abrir extensão →
        </button> */}
      </div>

      {result !== null && Number(hourlyWage) > 0 ? (
        <div style={resultContainerStyle}>
          <p style={resultTextStyle}>
            {t('youNeedToWork')}
          </p>
          <div style={timeContainerStyle}>
            <div style={timeBlockStyle}>
              <span style={timeValueStyle}>
                {Math.floor((result || 0) / (24 * 3600))}
              </span>
              <span style={timeLabelStyle}>{t('days')}</span>
            </div>
            <div style={separatorStyle}></div>
            <div style={timeBlockStyle}>
              <span style={timeValueStyle}>
                {Math.floor(((result || 0) % (24 * 3600)) / 3600)}
              </span>
              <span style={timeLabelStyle}>{t('hours')}</span>
            </div>
            <div style={separatorStyle}></div>
            <div style={timeBlockStyle}>
              <span style={timeValueStyle}>
                {Math.floor(((result || 0) % 3600) / 60)}
              </span>
              <span style={timeLabelStyle}>{t('minutes')}</span>
            </div>
            <div style={separatorStyle}></div>
            <div style={timeBlockStyle}>
              <span style={timeValueStyle}>
                {Math.floor((result || 0) % 60)}
              </span>
              <span style={timeLabelStyle}>{t('seconds')}</span>
            </div>
          </div>
          <div style={wageInfoStyle}>
            Seu salário por hora: <span style={wageValueStyle}>{currencyConfig.symbol} {hourlyWage}</span>
          </div>
        </div>
      ) : (
        <button onClick={openExtension} style={buttonStyle}>
          ⏱️ Calcular quanto tempo preciso trabalhar
        </button>
      )}
    </div>
  );
}
