import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: '3D Museum Gallery',
  description:
    'Explore the interactive 3D Cryptography Museum with Classical, Historical, and Modern wings and cipher workbenches.',
  alternates: {
    canonical: '/3d',
  },
};

export default function ThreeDMuseumLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
