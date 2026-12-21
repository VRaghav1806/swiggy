import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import StatusBadge from './components/StatusBadge';

describe('StatusBadge', () => {
  it('renders formatted status label', () => {
    render(<StatusBadge status="READY_FOR_COLLECTION" />);
    expect(screen.getByText('READY FOR COLLECTION')).toBeInTheDocument();
  });
});

