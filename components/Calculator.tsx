import React, { useState } from 'react';
import { calculateWithAI } from '../services/geminiService';
import { CalculationResult } from '../types';

const LoadingIcon = () => (
    <svg className="animate-spin h-5 w-5 text-emerald-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const WaterDropIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-cyan-400 inline mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM5.5 9.5a.5.5 0 01.5-.5h2.25a.5.5 0 010 1H6a.5.5 0 01-.5-.5zM10 5.5a.5.5 0 01.5.5v5a.5.5 0 01-1 0v-5a.5.5 0 01.5-.5zm4.5 4a.5.5 0 00-.5.5v2.25a.5.5 0 001 0V10a.5.5 0 00-.5-.5z" clipRule="evenodd" />
        <path d="M10 3.5c-3.58 0-6.5 2.92-6.5 6.5s2.92 6.5 6.5 6.5c.98 0 1.91-.22 2.75-.62a.75.75 0 01.5.5v.12a.75.75 0 01-.1.37l-2.25 3.38a.75.75 0 01-1.3-.87l2.25-3.38a.75.75 0 01.5-.5V16c0-3.31-2.69-6-6-6S4 6.69 4 10c0 .41.34.75.75.75s.75-.34.75-.75c0-2.48 2.02-4.5 4.5-4.5s4.5 2.02 4.5 4.5c0 2.48-2.02 4.5-4.5 4.5a.75.75 0 010-1.5c1.65 0 3-1.35 3-3S11.65 7 10 7s-3 1.35-3 3c0 .41-.34.75-.75.75S5.5 10.41 5.5 10C5.5 6.42 7.92 3.5 10 3.5z" />
    </svg>
)

const Calculator: React.FC = () => {
    const [displayValue, setDisplayValue] = useState<string>('0');
    const [isCalculating, setIsCalculating] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [waterUsage, setWaterUsage] = useState<string | null>(null);

    const handleInput = (char: string) => {
        setError(null);
        if (displayValue === '0' || displayValue === 'Error') {
            setDisplayValue(char);
        } else {
            setDisplayValue(prev => prev + char);
        }
    };
    
    const handleOperator = (op: string) => {
        setError(null);
        if (displayValue === 'Error') {
            setDisplayValue(op);
            return;
        }
        const lastChar = displayValue.slice(-1);
        if (['+', '-', '*', '/'].includes(lastChar)) {
            // Replace last operator
            setDisplayValue(prev => prev.slice(0, -1) + op);
        } else {
            setDisplayValue(prev => `${prev} ${op} `);
        }
    }

    const handleClear = () => {
        setDisplayValue('0');
        setError(null);
        setWaterUsage(null);
    };

    const handleEquals = async () => {
        if (isCalculating) return;

        setError(null);
        setWaterUsage(null);
        setIsCalculating(true);
        
        try {
            // Simple validation
            if (/[+\-*/]$/.test(displayValue.trim())) {
                throw new Error("Invalid expression");
            }
            const result: CalculationResult = await calculateWithAI(displayValue);
            setDisplayValue(String(result.result));
            setWaterUsage(result.waterUsage);
        } catch (err: any) {
            setError(err.message || 'Calculation failed');
            setDisplayValue('Error');
        } finally {
            setIsCalculating(false);
        }
    };
    
    const buttons = [
        '7', '8', '9', '/',
        '4', '5', '6', '*',
        '1', '2', '3', '-',
        'C', '0', '=', '+'
    ];

    const getButtonClass = (btn: string) => {
        if (btn === 'C') return 'bg-rose-500 hover:bg-rose-600';
        if (btn === '=') return 'bg-emerald-500 hover:bg-emerald-600 col-span-1';
        if (['/', '*', '-', '+'].includes(btn)) return 'bg-amber-500 hover:bg-amber-600';
        return 'bg-slate-700 hover:bg-slate-600';
    };

    const handleButtonClick = (btn: string) => {
        if (btn === 'C') {
            handleClear();
        } else if (btn === '=') {
            handleEquals();
        } else if (['/', '*', '-', '+'].includes(btn)) {
            handleOperator(btn);
        } else {
            handleInput(btn);
        }
    };

    return (
        <div className="bg-slate-800 rounded-2xl shadow-2xl p-4 md:p-6 border border-slate-700">
            <div className="bg-slate-900/50 rounded-lg p-4 mb-4 text-right min-h-[110px] flex flex-col justify-between border border-slate-700">
                <div className="text-4xl font-mono break-words">{displayValue}</div>
                <div className="h-6 text-sm text-cyan-400 flex items-center justify-end">
                    {isCalculating && <LoadingIcon />}
                    {error && <span className="text-rose-400">{error}</span>}
                    {waterUsage && !error && (
                        <span className="flex items-center">
                            <WaterDropIcon /> {waterUsage}
                        </span>
                    )}
                </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
                {buttons.map(btn => (
                    <button
                        key={btn}
                        onClick={() => handleButtonClick(btn)}
                        className={`text-2xl font-bold p-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 ${getButtonClass(btn)}`}
                    >
                        {btn}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default Calculator;
