import React from 'react';
import { ScreenView } from '../types/bloom';

interface BottomNavBarProps {
  currentScreen: ScreenView;
  onNavigate: (screen: ScreenView) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentScreen,
  onNavigate,
}) => {
  const items: { id: 'today' | 'plan' | 'progress'; label: string; icon: string }[] = [
    { id: 'today', label: 'Today', icon: 'today' },
    { id: 'plan', label: '12-Week Plan', icon: 'calendar_month' },
    { id: 'progress', label: 'Progress', icon: 'insights' },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant/60 px-2 py-1.5 flex justify-around items-center shadow-sm"
    >
      {items.map((item) => {
        const active = currentScreen === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
            className={`min-h-[44px] flex flex-col items-center justify-center rounded-full px-4 py-1.5 active:scale-95 transition-all duration-150 ${
              active
                ? 'bg-primary-container text-on-primary-container'
                : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[21px] ${
                active ? 'material-symbols-filled' : ''
              }`}
            >
              {item.icon}
            </span>
            <span className="text-[11px] leading-[14px] font-medium tracking-[0.04em] mt-0.5 whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
