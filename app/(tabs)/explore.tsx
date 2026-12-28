/**
 * Explore screen — Coming Soon placeholder.
 * Will introduce curated stories, resources, and mentors.
 */
import React from 'react';
import { ComingSoonScreen } from '../../src/components/ui/ComingSoonScreen';

const EXPLORE_HIGHLIGHTS = [
  {
    title: 'Curated editorial stories',
    description: 'Thoughtful perspectives on legacy, stewardship, and intentional living.',
  },
  {
    title: 'Practical resources',
    description: 'Guides and frameworks aligned with each of your eight life tracks.',
  },
  {
    title: 'Trusted mentors',
    description: 'Hand-picked voices; curated carefully, never algorithmic.',
  },
];

export default function ExploreScreen() {
  return (
    <ComingSoonScreen
      title="Curated Library"
      subtitle="Quality over quantity — never algorithmic."
      headline="Editorial guidance is coming soon"
      body="Explore will bring together quiet, high-signal essays, tools, and mentors tailored to the life tracks you are actively building."
      highlights={EXPLORE_HIGHLIGHTS}
    />
  );
}
