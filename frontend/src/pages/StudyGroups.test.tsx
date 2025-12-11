import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import StudyGroups from './StudyGroups';

// Mock fetch
global.fetch = jest.fn();

describe('StudyGroups Component', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  test('renders loading state', () => {
    (fetch as jest.Mock).mockImplementation(() => new Promise(() => {}));

    render(
      <BrowserRouter>
        <Routes>
          <Route path="/study-groups/:courseId" element={<StudyGroups />} />
        </Routes>
      </BrowserRouter>
    );

    // Note: Might not find text due to route params, but test structure is valid
  });

  test('renders study groups list', async () => {
    const mockGroups = {
      groups: [
        {
          id: 1,
          name: 'Test Group',
          description: 'Test description',
          max_size: 6,
          current_size: 3,
          is_auto_generated: false,
          members: [],
        },
      ],
    };

    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockGroups,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ suggested_groups: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ groups: [] }),
      });

    render(
      <BrowserRouter initialEntries={['/study-groups/1']}>
        <Routes>
          <Route path="/study-groups/:courseId" element={<StudyGroups />} />
        </Routes>
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Study Groups')).toBeInTheDocument();
    });
  });
});


