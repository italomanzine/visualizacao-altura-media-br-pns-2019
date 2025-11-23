import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import FilterPanel from '../components/FilterPanel';

const mockMeta = {
  regions: ['Norte', 'Sul'],
  ufs: ['AM', 'RS'],
  sexes: ['Masculino', 'Feminino']
};

const mockSelected = {
  region: [],
  uf: [],
  sex: []
};

describe('FilterPanel', () => {
  it('renders all filters correctly', () => {
    const onChange = jest.fn();
    render(<FilterPanel meta={mockMeta} selected={mockSelected} onChange={onChange} />);

    expect(screen.getByText('Filtros')).toBeInTheDocument();
    expect(screen.getByText('Norte')).toBeInTheDocument();
    expect(screen.getByText('Sul')).toBeInTheDocument();
    expect(screen.getByText('Masculino')).toBeInTheDocument();
  });

  it('calls onChange when a checkbox is clicked', () => {
    const onChange = jest.fn();
    render(<FilterPanel meta={mockMeta} selected={mockSelected} onChange={onChange} />);

    const checkbox = screen.getByLabelText('Norte');
    fireEvent.click(checkbox);

    expect(onChange).toHaveBeenCalledWith('region', 'Norte');
  });
});

