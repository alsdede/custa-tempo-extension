import React, { useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";

import "./App.css";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "./components/ui/button";
import { useLanguageAndCurrency } from "./hooks/useLanguageAndCurrency";

function App() {
  const { t } = useTranslation();
  const { currentLanguage, currency, currencyConfig, changeLanguage, changeCurrency, saveHourlyWage } = useLanguageAndCurrency();
  
  const [netSalary, setNetSalary] = React.useState<number>(0);
  const [daysWorked, setDaysWorked] = React.useState<number>(0);
  const [hoursPerDay, setHoursPerDay] = React.useState<number>(0);
  const [hourlyWage, setHourlyWage] = React.useState<string>("0.00");
  const [result, setResult] = React.useState<number | null>(null);
  const [productPrice, setProductPrice] = React.useState<number | undefined>();
  const [productPriceInput, setProductPriceInput] = React.useState<string>(''); // Novo estado para o input

  const calculateHourlyWage = useCallback(() => {
    if (hoursPerDay > 0 && daysWorked > 0) {
      return (netSalary / (hoursPerDay * daysWorked)).toFixed(2);
    }
    return "0.00";
  }, [netSalary, hoursPerDay, daysWorked]);

  const handleNetSalaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    setNetSalary(value);
    
    // Salvar no storage
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.set({ netSalary: value });
    }
  };

  const handleDaysWorkedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    setDaysWorked(value);
    
    // Salvar no storage
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.set({ daysWorked: value });
    }
  };

  const handleHoursPerDayChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    setHoursPerDay(value);
    
    // Salvar no storage
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.set({ hoursPerDay: value });
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  useEffect(() => {
    if (typeof chrome !== "undefined" && chrome.storage) {
      // Carregar dados salvos quando a extensão abre
      chrome.storage.local.get(['selectedPrice', 'netSalary', 'daysWorked', 'hoursPerDay', 'hourlyWage'], (data) => {
        console.log("Data from storage:", data);

        if (data.selectedPrice) {
          const priceValue = Number(data.selectedPrice);
          if (!isNaN(priceValue)) {
            setProductPrice(priceValue);
            // Atualizar também o input com o formato correto
            const formattedValue = priceValue.toString().replace('.', currencyConfig.decimalSeparator);
            setProductPriceInput(formattedValue);
          }
          // Opcional: Limpar o valor salvo após carregá-lo
          chrome.storage.local.remove("selectedPrice");
        }

        // Carregar dados persistentes
        if (data.netSalary) {
          setNetSalary(Number(data.netSalary));
        }
        if (data.daysWorked) {
          setDaysWorked(Number(data.daysWorked));
        }
        if (data.hoursPerDay) {
          setHoursPerDay(Number(data.hoursPerDay));
        }
        if (data.hourlyWage) {
          setHourlyWage(String(data.hourlyWage));
        }
      });
    } else {
      console.warn(
        "Chrome API não disponível. Verifique se está rodando dentro da extensão."
      );
    }
  }, [currencyConfig.decimalSeparator]);

  React.useEffect(() => {
    const newWage = calculateHourlyWage();
    setHourlyWage(newWage);
    saveHourlyWage(newWage);
  }, [netSalary, daysWorked, hoursPerDay, calculateHourlyWage, saveHourlyWage]);

  useEffect(() => {
    if (Number(hourlyWage) > 0 && productPrice && !isNaN(productPrice)) {
      const totalSeconds = (productPrice / Number(hourlyWage)) * 3600; // Converte para segundos
      setResult(totalSeconds);
    } else {
      setResult(null);
    }
  }, [hourlyWage, productPrice]);

  return (
    <div className="w-screen h-screen flex flex-col">
      <div className="p-4">
        <div className="flex items-center justify-center">
          <img src="/custa-logo.svg" />
        </div>

        <Tabs defaultValue="calc" className="bg-white rounded-4xl p-4 mb-2 inter-nlack">
          <TabsList className="flex border-black rounded-full w-full justify-between p-1 border-2 overflow-hidden">
            <TabsTrigger value="calc">{t('calculator')}</TabsTrigger>
            <TabsTrigger value="gainHour">{t('hourlyEarnings')}</TabsTrigger>
            <TabsTrigger value="options">{t('about')}</TabsTrigger>
          </TabsList>

          <TabsContent value="calc">
            <div className="mt-6 flex flex-col pb-6">
              <div className="flex flex-col justify-start mb-4 border-1 rounded-2xl p-3 border-black">
                <label className="text-black font-medium text-sm mb-1 text-left">
                  {t('amount')}
                </label>
                <div className="flex items-center rounded-xl bg-[#f1f1f1] px-4 h-[43px] focus-within:ring-1 focus-within:ring-black transition justify-between">
                  <span className="font-bold text-black">{currencyConfig.symbol}</span>
                  <input
                    id="product-price-input"
                    type="text"
                    placeholder={currencyConfig.decimalSeparator === ',' ? "0,00" : "0.00"}
                    className="bg-[#f1f1f1] text-right w-full text-[#FF5B10] outline-none font-black text-[16px] border-none"
                    value={productPriceInput}
                    onChange={(e) => {
                      const value = e.target.value;
                      console.log('Input changed:', { value, currencyConfig });
                      
                      // Atualizar o estado do input diretamente
                      setProductPriceInput(value);
                      
                      if (value === '') {
                        setProductPrice(undefined);
                        return;
                      }
                      
                      // Converter o valor baseado no separador da moeda
                      const cleanValue = currencyConfig.decimalSeparator === ',' 
                        ? value.replace(',', '.') 
                        : value;
                      
                      const numericValue = parseFloat(cleanValue);
                      if (!isNaN(numericValue) && numericValue >= 0) {
                        setProductPrice(numericValue);
                      }
                    }}
                    onFocus={handleFocus}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between bg-white rounded-[20px] border-1 border-[#EBEBEB] p-3">
                <p className=" text-sm">{t('yourHourlyWage')}</p>
                <span className=" font-black text-base">{currencyConfig.symbol} {hourlyWage}</span>
              </div>

              {result !== null && (
                <div className="w-full  rounded-2xl bg-[#FF5B10] items-center justify-center flex flex-col mt-6 p-4">
                  <p className="text-sm text-white font-bold">
                    {t('youNeedToWork')}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex flex-col justify-center w-[56.5px] opacity-50">
                      <span className=" text-[32px] font-black leading-10 text-white">
                        {Math.floor((result || 0) / (24 * 3600))}
                      </span>
                      <span className=" text-[10px] text-white">{t('days')}</span>
                    </div>
                    <div className=" h-[18px] bg-white w-[1px] mr-2 ml-2 opacity-50"></div>
                    <div className="flex flex-col justify-center w-[56.5px]">
                      <span className=" text-[32px] font-black leading-10 text-white ">
                        {Math.floor(((result || 0) % (24 * 3600)) / 3600)}
                      </span>
                      <span className=" text-[10px] text-white">{t('hours')}</span>
                    </div>
                    <div className=" h-[18px] bg-white w-[1px] mr-2 ml-2 opacity-50"></div>

                    <div className="flex flex-col justify-center w-[56.5px]">
                      <span className=" text-[32px] font-black leading-10 text-white ">
                        {Math.floor(((result || 0) % 3600) / 60)}
                      </span>
                      <span className=" text-[10px] text-white">{t('minutes')}</span>
                    </div>
                    <div className=" h-[18px] bg-white w-[1px] mr-2 ml-2 opacity-50"></div>

                    <div className="flex flex-col justify-center w-[56.5px]">
                      <span className=" text-[32px] font-black leading-10 text-white ">
                        {Math.floor((result || 0) % 60)}
                      </span>
                      <span className=" text-[10px] text-white">{t('seconds')}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="gainHour">
            <div className="mt-6 flex flex-col pb-6">
              <div className="flex flex-col justify-start mb-4 border-1 rounded-2xl p-3 border-black">
                <Label className="text-black font-medium text-sm mb-1 text-left">
                  {t('netIncome')}
                </Label>

                <Input
                  type="number"
                  placeholder={t('placeholderSalary')}
                  value={netSalary}
                  onChange={handleNetSalaryChange}
                  onFocus={handleFocus}
                />
              </div>
              <div className="flex gap-1">
                <div className="flex flex-col justify-start mb-4 border-1 rounded-2xl p-3 border-black">
                  <Label className="text-black font-medium text-sm mb-1 text-left">
                    {t('averageDaysWorkedPerWeek')}
                  </Label>

                  <Input
                    type="number"
                    placeholder={t('placeholderDays')}
                    value={daysWorked}
                    onChange={handleDaysWorkedChange}
                    onFocus={handleFocus}
                  />
                </div>
                <div className="flex flex-col justify-start mb-4 border-1 rounded-2xl p-3 border-black">
                  <Label className="text-black font-medium text-sm mb-1 text-left">
                    {t('averageHoursWorkedPerDay')}
                  </Label>

                  <Input
                    type="number"
                    placeholder={currencyConfig.decimalSeparator === ',' ? "0,00" : "0.00"}
                    value={hoursPerDay}
                    onChange={handleHoursPerDayChange}
                    onFocus={handleFocus}
                  />
                </div>
              </div>
            </div>
            <div className="bg-[#FF5B10] w-full h-16 items-center justify-center flex-col flex rounded-2xl p-5">
              <p className="text-lg text-white font-bold">
                {t('yourHourlyEarningsIs')}
              </p>
              <p className="text-3xl text-white font-black">{currencyConfig.symbol} {hourlyWage}</p>
            </div>
          </TabsContent>

          <TabsContent value="options">
            <div className="flex flex-col justify-start mb-4 border-1 rounded-2xl p-3 border-black">
              <Label className="text-black font-medium text-sm mb-1 text-left">
                {t('language')}
              </Label>
              <Select value={currentLanguage} onValueChange={changeLanguage}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt">{t('portuguese')}</SelectItem>
                  <SelectItem value="en">{t('english')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col justify-start mb-4 border-1 rounded-2xl p-3 border-black">
              <Label className="text-black font-medium text-sm mb-1 text-left">
                {t('currency')}
              </Label>
              <Select value={currency} onValueChange={changeCurrency}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dollar">{t('dollar')}</SelectItem>
                  <SelectItem value="euro">{t('euro')}</SelectItem>
                  <SelectItem value="real">{t('real')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Button className="bg-[#FFDD00] w-full h-[46px] hover:bg-[#e6c400] transition-colors duration-200 cursor-pointer">
                <img src="/bmc.png" />
              </Button>
              <Button 
                className="bg-white w-full h-[46px] text-black font-medium text-sm hover:bg-gray-100 transition-colors duration-200 cursor-pointer"
                onClick={() => {
                  if (typeof chrome !== "undefined" && chrome.tabs) {
                    chrome.tabs.create({ url: "https://custatempo.com.br" });
                  } else {
                    window.open("https://custatempo.com.br", "_blank");
                  }
                }}
              >
                {t('visitWebsite')}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default App;
