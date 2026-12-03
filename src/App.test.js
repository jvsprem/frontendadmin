import { render, screen } from '@testing-library/react';
import API from './api/axios';
import AccountDeletionRequests from './pages/admin/AccountDeletionRequests';

jest.mock('./api/axios', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

jest.mock('./pages/admin/AdminLayout', () => ({
  __esModule: true,
  default: ({ title, children }) => require('react').createElement('main', null,
    require('react').createElement('h1', null, title), children),
}));

test('shows the account deletion request management page', async () => {
  API.get.mockResolvedValue({ data: { requests: [] } });
  render(<AccountDeletionRequests />);
  expect(screen.getByRole('heading', { level: 2, name: /account deletion management/i })).toBeInTheDocument();
  expect(await screen.findByText(/no account deletion requests found/i)).toBeInTheDocument();
  expect(API.get).toHaveBeenCalledWith('/admin/account-deletion', { params: { q: '', status: undefined } });
});
