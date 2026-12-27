import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import App from './App';
import { PlannerProvider } from './context/PlannerContext';

describe('Yearly app', () => {
  beforeEach(() => {
    localStorage.clear();
    HTMLElement.prototype.scrollTo = vi.fn();
  });

  it('adds an event through quick add and saves it in browser storage', async () => {
    render(<PlannerProvider><App /></PlannerProvider>);

    expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /quick add/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /calendar event/i }));

    fireEvent.change(screen.getByPlaceholderText('What are you looking forward to?'), { target: { value: 'My test event' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add event' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('My test event')).toBeInTheDocument();
    await waitFor(() => expect(localStorage.getItem('yearly-planner-v1')).toContain('My test event'));
  });

  it('saves and removes a weight check-in', async () => {
    render(<PlannerProvider><App /></PlannerProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Food & wellbeing' }));

    fireEvent.change(screen.getByLabelText('Weight in kilograms'), { target: { value: '70.4' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save weight' }));
    await waitFor(() => {
      const data = JSON.parse(localStorage.getItem('yearly-planner-v1')!);
      expect(data.weightLogs['2027-01-01']).toBe(70.4);
    });

    fireEvent.click(screen.getByRole('button', { name: "Remove this day's entry" }));
    await waitFor(() => {
      const data = JSON.parse(localStorage.getItem('yearly-planner-v1')!);
      expect(data.weightLogs['2027-01-01']).toBeUndefined();
    });
  });

  it('moves between planner sections', () => {
    render(<PlannerProvider><App /></PlannerProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Finance' }));
    expect(screen.getByRole('heading', { name: 'Finance' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Expenses' })).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByRole('tab', { name: 'Investments' }));
    expect(screen.getByText('TOTAL PORTFOLIO VALUE')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Food & wellbeing' }));
    expect(screen.getByRole('heading', { name: 'Food & wellbeing' })).toBeInTheDocument();
    expect(screen.getByText('YOUR DAILY FOOD JOURNAL')).toBeInTheDocument();
  });
});
