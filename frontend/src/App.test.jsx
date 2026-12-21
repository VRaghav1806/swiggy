import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import StatusBadge from './components/StatusBadge';
import { EmptyState, ErrorBanner } from './components/UiStates';

describe('StatusBadge', () => {
  it('renders formatted status label', () => {
    render(<StatusBadge status="READY_FOR_COLLECTION" />);
    expect(screen.getByText('READY FOR COLLECTION')).toBeInTheDocument();
  });
});

describe('UiStates', () => {
  it('renders EmptyState title and ErrorBanner message', () => {
    render(
      <>
        <EmptyState title="No meals scheduled" />
        <ErrorBanner message="Network timeout" />
      </>
    );
    expect(screen.getByText('No meals scheduled')).toBeInTheDocument();
    expect(screen.getByText('Network timeout')).toBeInTheDocument();
  });
});
