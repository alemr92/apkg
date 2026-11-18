import React from 'react';

export const GitInfoBadge: React.FC<{
  git: { branch?: string; commit?: string; author?: string; timestamp?: string };
}>;
