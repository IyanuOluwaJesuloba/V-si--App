/**
 * Root index route ("/" / "visio:///") — renders the Vīsiō wordmark
 * while the root navigator resolves auth and onboarding routing.
 */
import React from 'react';
import { WordmarkLoader } from '../src/components/ui/WordmarkLoader';

export default function IndexScreen() {
  return <WordmarkLoader />;
}
