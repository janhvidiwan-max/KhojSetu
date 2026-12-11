import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { AppShell } from './App';

export interface RouteSeoMeta {
  title: string;
  description: string;
  path: string;
}

export const PUBLIC_ROUTES: RouteSeoMeta[] = [
  {
    path: '/',
    title: 'ReturnHome — Reconnecting Loved Ones (From Missing to Found)',
    description:
      'Independent missing-person investigation support platform. Every AI match is a lead for human verification, never an identification. Not affiliated with police or government.'
  },
  {
    path: '/about',
    title: 'About & Affiliation Statement | ReturnHome',
    description:
      'Learn about ReturnHome, our human-in-the-loop face-matching principles, consent rules, error-rate testing, and independent non-government, non-police status.'
  },
  {
    path: '/privacy',
    title: 'Privacy Policy & Biometric Photo Consent | ReturnHome',
    description:
      'Read ReturnHome Privacy Policy covering missing-person data collection, facial embedding usage, consent requirements, retention, and photo removal requests.'
  },
  {
    path: '/terms',
    title: 'Terms of Service & Responsible Use | ReturnHome',
    description:
      'ReturnHome Terms of Service governing lead-only face matching, human verification obligations, consent warranties, and non-affiliation with law enforcement.'
  },
  {
    path: '/contact',
    title: 'Contact Support, Privacy & Misuse Reporting | ReturnHome',
    description:
      'Contact the independent ReturnHome team for technical support, photo consent withdrawal, privacy requests, or misuse reporting.'
  },
  {
    path: '/public-report',
    title: 'Public Missing Person Report Portal | ReturnHome',
    description:
      'Submit a consent-verified missing-person report or track status using your reference code on ReturnHome.'
  },
  {
    path: '/login',
    title: 'Investigator & Portal Sign In | ReturnHome',
    description:
      'Sign in to ReturnHome to manage missing-person cases, review candidate leads, and audit evidence.'
  },
  {
    path: '/register',
    title: 'Create ReturnHome Account | ReturnHome',
    description:
      'Register an investigator, analyst, or reporter account on the ReturnHome missing-person support platform.'
  }
];

export function render(url: string) {
  const html = renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <AppShell />
      </StaticRouter>
    </React.StrictMode>
  );

  const meta =
    PUBLIC_ROUTES.find((route) => route.path === url) || PUBLIC_ROUTES[0];

  return {
    html,
    meta
  };
}
