/**
 * Community screen — Coming Soon placeholder.
 * Will introduce calm, invite-only circles with privacy as the default.
 */
import React from 'react';
import { ComingSoonScreen } from '../../src/components/ui/ComingSoonScreen';

const COMMUNITY_HIGHLIGHTS = [
  {
    title: 'Private, invite-only circles',
    description: 'Small accountability groups centered around shared life tracks.',
  },
  {
    title: 'Calm weekly check-ins',
    description: 'Thoughtful reflections without public like counts or noisy feeds.',
  },
  {
    title: 'Privacy by default',
    description: 'Your vision and goals remain yours unless you choose to share.',
  },
];

export default function CommunityScreen() {
  return (
    <ComingSoonScreen
      title="Circles"
      subtitle="Quiet accountability, never social noise."
      headline="Shared focus is on the way"
      body="We are crafting calm, private spaces where trusted peers can encourage each other without metrics, feeds, or distractions."
      highlights={COMMUNITY_HIGHLIGHTS}
    />
  );
}
