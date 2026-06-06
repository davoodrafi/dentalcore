/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Doctor } from '../types';
import { ChevronDown, SlidersHorizontal, UserCheck } from 'lucide-react';

interface DoctorFilterProps {
  doctors: Doctor[];
  selectedDoctorId: string | 'all';
  onSelect: (id: string | 'all') => void;
}

export const DoctorFilter: React.FC<DoctorFilterProps> = ({
  doctors,
  selectedDoctorId,
  onSelect
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedDoctor = selectedDoctorId === 'all'
    ? null
    : doctors.find(doc => doc.id === selectedDoctorId);

  return (
    <div className="relative inline-block text-right w-full">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-11 px-3.5 bg-white border border-[#E5E4DE] hover:border-[#A5A29A] rounded-xl flex items-center justify-between text-right text-sm text-slate-700 font-medium shadow-xs transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/20"
      >
        <div className="flex items-center gap-2">
          {selectedDoctor ? (
            <>
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: selectedDoctor.color }}
              />
              <div className="flex flex-col text-right">
                <span className="font-semibold text-slate-800 text-xs sm:text-sm">
                  {selectedDoctor.name}
                </span>
                <span className="text-[10px] text-slate-400 font-normal leading-none mt-0.5">
                  {selectedDoctor.specialty}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="w-6 h-6 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
                <UserCheck className="w-3.5 h-3.5" />
              </div>
              <span className="font-semibold text-slate-700 text-sm">پزشکان کلینیک بهسا</span>
            </>
          )}
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 left-0 mt-1.5 bg-white border border-[#E5E4DE] rounded-xl shadow-lg z-20 overflow-hidden divide-y divide-slate-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <button
              onClick={() => {
                onSelect('all');
                setIsOpen(false);
              }}
              className={`w-full px-4 py-3 text-right text-xs sm:text-sm flex items-center justify-between hover:bg-[#F2F0E9]/50 transition-colors cursor-pointer
                ${selectedDoctorId === 'all' ? 'bg-[#F2F0E9]/30 font-semibold text-brand-700' : 'text-slate-600'}
              `}
            >
              <span>پزشکان متخصص</span>
              {selectedDoctorId === 'all' && (
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
              )}
            </button>

            {doctors.map((doc) => {
              const isSelected = doc.id === selectedDoctorId;
              return (
                <button
                  key={doc.id}
                  onClick={() => {
                    onSelect(doc.id);
                    setIsOpen(false);
                  }}
                  className={`w-full px-4 py-2.5 text-right flex items-center justify-between hover:bg-[#F2F0E9]/50 transition-colors cursor-pointer
                    ${isSelected ? 'bg-[#F2F0E9]/30 font-semibold' : ''}
                  `}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: doc.color }}
                    />
                    <div className="flex flex-col">
                      <span className="text-slate-800 text-xs sm:text-sm font-semibold">{doc.name}</span>
                      <span className="text-[10px] text-slate-400 font-normal mt-0.5">{doc.specialty}</span>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
