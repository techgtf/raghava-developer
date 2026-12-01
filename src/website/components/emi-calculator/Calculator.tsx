"use client";

import useClip from "@/website/hooks/useClip";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";

// Format numbers in Indian Rupee format (e.g. ₹ 1,00,000)
function formatCurrency(amount: number): string {
  const rounded = Math.round(amount);
  return `₹ ${new Intl.NumberFormat("en-IN").format(rounded)}`;
}

// Clean number parse removing non-numeric characters
function parseRawNumber(val: string): number {
  const cleaned = val.replace(/[^0-9.]/g, "");
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

export default function Calculator() {
  const componentId = useId();

  const containerRef = useRef<HTMLDivElement>(null);
  const CalculatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();
    const ctx = gsap.context(() => {
      // Card rises with a soft 3D tilt, blur-to-sharp and a top-down unveil
      gsap.fromTo(
        CalculatorRef.current,
        {
          y: 100,
          opacity: 0,
          rotationX: 12,
          transformPerspective: 1200,
          transformOrigin: "50% 100%",
          filter: "blur(10px)",
          clipPath: "inset(-30px -30px 100% -30px round 24px)",
        },
        {
          y: 0,
          opacity: 1,
          rotationX: 0,
          filter: "blur(0px)",
          clipPath: "inset(-30px -30px -30px -30px round 0px)",
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  // State values matching the design screenshot
  const [loanAmount, setLoanAmount] = useState<number>(100000);
  const [interestRate, setInterestRate] = useState<number>(8.5);
  const [tenureYears, setTenureYears] = useState<number>(10);

  // Focus states for input fields so formatting doesn't interfere while typing
  const [isEditingAmount, setIsEditingAmount] = useState(false);
  const [amountInputVal, setAmountInputVal] = useState("");

  const [isEditingRate, setIsEditingRate] = useState(false);
  const [rateInputVal, setRateInputVal] = useState("");

  const [isEditingTenure, setIsEditingTenure] = useState(false);
  const [tenureInputVal, setTenureInputVal] = useState("");

  // Min / Max configuration
  const minAmount = 100000;
  const maxAmount = 100000000; // 10 Crores
  const stepAmount = 50000;

  const minRate = 1;
  const maxRate = 20;
  const stepRate = 0.1;

  const minTenure = 1;
  const maxTenure = 30;
  const stepTenure = 1;

  // Real-time EMI Amortization calculations
  const {
    emiMonthly,
    principalTotal,
    totalInterest,
    totalAmount,
    principalPercent,
    interestPercent,
  } = useMemo(() => {
    const P = loanAmount;
    const annualR = interestRate;
    const years = tenureYears;

    const monthlyR = annualR / (12 * 100);
    const totalMonths = years * 12;

    let emi = 0;
    if (P > 0 && totalMonths > 0) {
      if (monthlyR === 0) {
        emi = P / totalMonths;
      } else {
        const factor = Math.pow(1 + monthlyR, totalMonths);
        emi = (P * monthlyR * factor) / (factor - 1);
      }
    }

    const totalPayable = emi * totalMonths;
    const interestPayable = Math.max(0, totalPayable - P);

    const pPercent = totalPayable > 0 ? (P / totalPayable) * 100 : 100;
    const iPercent =
      totalPayable > 0 ? (interestPayable / totalPayable) * 100 : 0;

    return {
      emiMonthly: Math.round(emi),
      principalTotal: Math.round(P),
      totalInterest: Math.round(interestPayable),
      totalAmount: Math.round(totalPayable),
      principalPercent: pPercent,
      interestPercent: iPercent,
    };
  }, [loanAmount, interestRate, tenureYears]);

  // Donut chart stroke calculations
  // Radius = 62, Circumference = 2 * PI * 62 = ~389.56
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const principalStrokeLength = (principalPercent / 100) * circumference;
  const interestStrokeLength = (interestPercent / 100) * circumference;

  // Sliders track fill percentages
  const amountPercent =
    ((loanAmount - minAmount) / (maxAmount - minAmount)) * 100;
  const ratePercent = ((interestRate - minRate) / (maxRate - minRate)) * 100;
  const tenurePercent =
    ((tenureYears - minTenure) / (maxTenure - minTenure)) * 100;

  return (
    <div ref={containerRef} className="w-[calc(100%+48px)] -m-6 p-6 overflow-hidden">
      {/* Outer Card Container */}
      <div
        ref={CalculatorRef}
        className="relative bg-[#F5F0E7] border border-[#FFB537] rounded-[28px] sm:rounded-[36px] p-6 sm:p-10 lg:p-14 shadow-[0px_1px_20px_0px_#00000026]"
      >
        {/* Top Section: Inputs & Donut Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Sliders & Values */}
          <div className="lg:col-span-7 space-y-8 sm:space-y-10">
            {/* 1. Loan Amount */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <label
                  htmlFor={`${componentId}-loan-amount`}
                  className="font-ramillas text-primary text-[17px] sm:text-[22px] font-normal tracking-[0.2px]"
                >
                  Loan Amount
                </label>
                <div className="relative min-w-[130px] sm:min-w-[100px] w-40">
                  <input
                    id={`${componentId}-loan-amount`}
                    type="text"
                    value={
                      isEditingAmount
                        ? amountInputVal
                        : formatCurrency(loanAmount)
                    }
                    onFocus={() => {
                      setIsEditingAmount(true);
                      setAmountInputVal(loanAmount.toString());
                    }}
                    onChange={(e) => setAmountInputVal(e.target.value)}
                    onBlur={() => {
                      setIsEditingAmount(false);
                      const parsed = parseRawNumber(amountInputVal);
                      const clamped = Math.min(
                        Math.max(parsed, minAmount),
                        maxAmount,
                      );
                      setLoanAmount(clamped);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        (e.target as HTMLInputElement).blur();
                      }
                    }}
                    className="w-full text-center font-ramillas text-primary text-[15px] sm:text-[16px] py-2 px-3 rounded-lg border border-primary bg-[#1E3A360D] focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>
              <div className="relative flex items-center">
                <input
                  type="range"
                  min={minAmount}
                  max={maxAmount}
                  step={stepAmount}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  aria-label="Loan Amount Slider"
                  style={{
                    background: `linear-gradient(to right, var(--color-primary) ${amountPercent}%, #C5C5C5 ${amountPercent}%)`,
                  }}
                  className="w-full h-[3.56px] appearance-none rounded-lg cursor-pointer bg-[#C5C5C5] accent-[#183C35] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:box-border [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#C9E5E1] [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-[#C9E5E1] [&::-moz-range-thumb]:cursor-pointer"
                />
              </div>
            </div>

            {/* 2. Rate Of Interest (P.A) */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <label
                  htmlFor={`${componentId}-interest-rate`}
                  className="font-ramillas text-primary text-[17px] sm:text-[22px] font-normal tracking-[0.2px]"
                >
                  Rate Of Interest (P.A)
                </label>
                <div className="relative min-w-[130px] sm:min-w-[100px] w-40">
                  <input
                    id={`${componentId}-interest-rate`}
                    type="text"
                    value={isEditingRate ? rateInputVal : `${interestRate}%`}
                    onFocus={() => {
                      setIsEditingRate(true);
                      setRateInputVal(interestRate.toString());
                    }}
                    onChange={(e) => setRateInputVal(e.target.value)}
                    onBlur={() => {
                      setIsEditingRate(false);
                      const parsed = parseRawNumber(rateInputVal);
                      const clamped = Math.min(
                        Math.max(parsed, minRate),
                        maxRate,
                      );
                      setInterestRate(Math.round(clamped * 10) / 10);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        (e.target as HTMLInputElement).blur();
                      }
                    }}
                    className="w-full text-center font-ramillas text-primary text-[15px] sm:text-[16px] py-2 px-3 rounded-lg border border-primary bg-[#1E3A360D] focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>
              <div className="relative flex items-center">
                <input
                  type="range"
                  min={minRate}
                  max={maxRate}
                  step={stepRate}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  aria-label="Interest Rate Slider"
                  style={{
                    background: `linear-gradient(to right, var(--color-primary) ${ratePercent}%, #C5C5C5 ${ratePercent}%)`,
                  }}
                  className="w-full h-[3.56px] appearance-none rounded-lg cursor-pointer bg-[#C5C5C5] accent-[#183C35] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:box-border [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#C9E5E1] [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-[#C9E5E1] [&::-moz-range-thumb]:cursor-pointer"
                />
              </div>
            </div>

            {/* 3. Loan Tenure */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <label
                  htmlFor={`${componentId}-loan-tenure`}
                  className="font-ramillas text-primary text-[17px] sm:text-[22px] font-normal tracking-[0.2px]"
                >
                  Loan Tenure
                </label>
                <div className="relative min-w-[130px] sm:min-w-[100px] w-40">
                  <input
                    id={`${componentId}-loan-tenure`}
                    type="text"
                    value={
                      isEditingTenure ? tenureInputVal : `${tenureYears} Years`
                    }
                    onFocus={() => {
                      setIsEditingTenure(true);
                      setTenureInputVal(tenureYears.toString());
                    }}
                    onChange={(e) => setTenureInputVal(e.target.value)}
                    onBlur={() => {
                      setIsEditingTenure(false);
                      const parsed = parseRawNumber(tenureInputVal);
                      const clamped = Math.min(
                        Math.max(parsed, minTenure),
                        maxTenure,
                      );
                      setTenureYears(Math.round(clamped));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        (e.target as HTMLInputElement).blur();
                      }
                    }}
                    className="w-full text-center font-ramillas text-primary text-[15px] sm:text-[16px] py-2 px-3 rounded-lg border border-primary bg-[#1E3A360D] focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>
              <div className="relative flex items-center">
                <input
                  type="range"
                  min={minTenure}
                  max={maxTenure}
                  step={stepTenure}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  aria-label="Loan Tenure Slider"
                  style={{
                    background: `linear-gradient(to right, var(--color-primary) ${tenurePercent}%, #C5C5C5 ${tenurePercent}%)`,
                  }}
                  className="w-full h-[3.56px] appearance-none rounded-lg cursor-pointer bg-[#C5C5C5] accent-[#183C35] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:box-border [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#C9E5E1] [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-[#C9E5E1] [&::-moz-range-thumb]:cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Donut Chart & Legend */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            {/* SVG Donut Chart */}
            <div className="relative w-[210px] h-[210px] sm:w-[240px] sm:h-[240px] flex items-center justify-center">
              <svg
                viewBox="0 0 160 160"
                className="w-full h-full -rotate-90 transform"
              >
                {/* Background Ring / Principal Amount (Gray) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#D1D0CE"
                  strokeWidth="24"
                />
                {/* Interest Amount Arc (Dark Green) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#183C35"
                  strokeWidth="24"
                  strokeDasharray={`${interestStrokeLength} ${circumference}`}
                  strokeDashoffset="0"
                  className="transition-all duration-300 ease-out"
                />
                {/* Outer & inner borders */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius + 12}
                  fill="none"
                  stroke="#FFB537"
                  strokeWidth="1"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={radius - 12}
                  fill="none"
                  stroke="#FFB537"
                  strokeWidth="1"
                />
              </svg>

              {/* Center Money Bag Icon with Rupee Symbol */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-12 h-12 flex items-center justify-center">
                  <img src={"/common/money.svg"} alt="icon" />
                </div>
              </div>
            </div>

            {/* Legend underneath */}
            <div className="flex items-center gap-6 mt-6 sm:mt-7 select-none">
              {/* Interest Amount */}
              <div className="flex items-center gap-2">
                <span className="w-5 h-2 rounded-full bg-[#183C35]" />
                <span className="font-jost text-[11px] sm:text-[12px] font-medium tracking-[0.08em] text-primary uppercase">
                  Interest Amount
                </span>
              </div>
              {/* Principal Amount */}
              <div className="flex items-center gap-2">
                <span className="w-5 h-2 rounded-full bg-[#D1D0CE]" />
                <span className="font-jost text-[11px] sm:text-[12px] font-medium tracking-[0.08em] text-primary/75 uppercase">
                  Principal Amount
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Summary Bar (Dark Green Card) */}
        <div className="mt-12 sm:mt-14 bg-[#183C35] rounded-[20px] sm:rounded-[24px] pt-8 sm:pt-9 pb-12 sm:pb-20 px-4 sm:px-8 text-white relative">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 text-center">
            {/* 1. EMI/Month */}
            <div className="px-3">
              <span className="block font-ramillas text-base sm:text-[22px] text-[#F9F4EE] font-normal leading-normal lg:leading-[32px]">
                EMI/Month
              </span>
              <p className="font-ramillas text-[24px] text-white font-normal mt-1 tracking-tight">
                {formatCurrency(emiMonthly)}
              </p>
            </div>

            {/* 2. Principal Amount */}
            <div className="px-3 sm:border-l sm:border-solid sm:[border-image:linear-gradient(180deg,rgba(255,255,255,0)_0%,#FFFFFF_49.04%,rgba(255,255,255,0)_100%)_1]">
              <span className="block font-ramillas text-base sm:text-[22px] text-[#F9F4EE] font-normal leading-normal lg:leading-[32px]">
                Principal Amount
              </span>
              <p className="font-ramillas text-[24px] text-white font-normal mt-1 tracking-tight">
                {formatCurrency(principalTotal)}
              </p>
            </div>

            {/* 3. Total Interest */}
            <div className="px-3 sm:border-l sm:border-solid sm:[border-image:linear-gradient(180deg,rgba(255,255,255,0)_0%,#FFFFFF_49.04%,rgba(255,255,255,0)_100%)_1]">
              <span className="block font-ramillas text-base sm:text-[22px] text-[#F9F4EE] font-normal leading-normal lg:leading-[32px]">
                Total Interest
              </span>
              <p className="font-ramillas text-[24px] text-white font-normal mt-1 tracking-tight">
                {formatCurrency(totalInterest)}
              </p>
            </div>
          </div>

          {/* Floating Total Amount Badge (Centered on bottom border) */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <div className="flex items-center gap-3.5  bg-[#FFD284] text-primary px-7 sm:px-9 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border border-[#FFB537]">
              <span className="font-ramillas text-[base] sm:text-[24px] leading-normal lg:leading-[32px]">
                Total Amount
              </span>
              <span className="font-ramillas text-lg sm:text-[24px] font-medium tracking-[-0.5px] leading-normal lg:leading-[32px]">
                {formatCurrency(totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
