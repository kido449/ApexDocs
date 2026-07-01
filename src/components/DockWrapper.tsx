'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { MagnificationDock } from './MagnificationDock';
import {
  Home,
  BookOpen,
  Code2,
  Search,
  ExternalLink,
} from 'lucide-react';

export function DockWrapper() {
  const router = useRouter();

  const triggerSearch = () => {
    window.dispatchEvent(new CustomEvent('open-search-modal'));
  };

  const dockItems = [
    {
      icon: <Home size={22} />,
      label: 'Home',
      onClick: () => router.push('/'),
    },
    {
      icon: <BookOpen size={22} />,
      label: 'Documentation',
      onClick: () => router.push('/docs'),
    },
    {
      icon: <Code2 size={22} />,
      label: 'API Reference',
      onClick: () => router.push('/api-ref'),
    },
    {
      icon: <Search size={22} />,
      label: 'Search',
      onClick: triggerSearch,
    },
    {
      icon: <ExternalLink size={22} />,
      label: 'GitHub',
      onClick: () => window.open('https://github.com', '_blank'),
    },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
      <MagnificationDock
        items={dockItems}
        panelHeight={68}
        baseItemSize={50}
        magnification={80}
      />
    </div>
  );
}
