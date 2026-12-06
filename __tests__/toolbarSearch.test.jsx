import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import MaterialTable from '../src';

const columns = [{ title: 'Name', field: 'name' }];
const rows = [{ id: 1, name: 'hello' }];
const options = { debounceInterval: 100, searchDebounceDelay: 10 };

test.each(['local', 'remote'])(
  'debounces %s searches across a toolbar rerender',
  async (mode) => {
    vi.useFakeTimers();
    try {
      const onSearchChange = vi.fn();
      const data =
        mode === 'local'
          ? rows
          : () => Promise.resolve({ data: rows, page: 0, totalCount: 1 });

      const table = (title) => (
        <MaterialTable
          title={title}
          columns={columns}
          data={data}
          options={options}
          onSearchChange={onSearchChange}
        />
      );

      const { rerender } = render(table('Before'));
      await act(async () => {});

      fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), {
        target: { value: 'h' }
      });
      await act(() => vi.advanceTimersByTimeAsync(10));
      expect(onSearchChange).not.toHaveBeenCalled();

      rerender(table('After'));
      fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), {
        target: { value: 'he' }
      });
      await act(() => vi.advanceTimersByTimeAsync(110));

      expect(onSearchChange).toHaveBeenCalledTimes(1);
      expect(onSearchChange).toHaveBeenCalledWith('he');
    } finally {
      vi.useRealTimers();
    }
  }
);
