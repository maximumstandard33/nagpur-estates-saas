import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmiCalculator } from '@/components/public/EmiCalculator';

describe('EmiCalculator', () => {
  it('updates monthly EMI when down payment slider changes', () => {
    render(<EmiCalculator propertyPrice={10000000} />);
    expect(screen.getByText(/Estimated Monthly EMI/i)).toBeInTheDocument();
    const initialLoan = screen.getByText('₹80 L');
    expect(initialLoan).toBeInTheDocument();

    const downSlider = screen.getByLabelText(/Down payment percentage/i);
    fireEvent.change(downSlider, { target: { value: '40' } });

    expect(screen.getByText('₹60 L')).toBeInTheDocument();
  });
});
