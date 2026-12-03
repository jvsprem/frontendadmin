import { useCallback, useEffect, useState } from 'react';
import API from '../../api/axios';
import AdminLayout from './AdminLayout';
import styles from './adminStyles';

const CaneManagement = () => {
  const [status, setStatus] = useState('');
  const [canes, setCanes] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const params = status ? { status } : {};
      const [caneRes, ledgerRes] = await Promise.all([
        API.get('/admin/canes', { params }),
        API.get('/admin/cane-transactions'),
      ]);
      setCanes(caneRes.data.canes || []);
      setTransactions(ledgerRes.data.transactions || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load cane records.');
    }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  return (
    <AdminLayout>
      <div style={styles.pageHeader}>
        <div><h1 style={styles.title}>Cane Management</h1><p style={styles.subtitle}>Inventory, customer assignments, and immutable transaction history.</p></div>
        <select value={status} onChange={(event) => setStatus(event.target.value)} style={styles.input}>
          <option value="">All statuses</option>
          {['AVAILABLE', 'WITH_CUSTOMER', 'RETURNED', 'DAMAGED', 'LOST', 'REPLACED', 'RETIRED'].map((value) => <option key={value}>{value}</option>)}
        </select>
      </div>
      {error && <p role="alert">{error}</p>}
      <div style={styles.card}>
        <h2>Cane Inventory</h2>
        <div style={styles.tableWrap}><table style={styles.table}><thead><tr>{['Cane ID', 'Distributor', 'Customer', 'Status', 'Issued', 'Updated'].map((heading) => <th key={heading} style={styles.th}>{heading}</th>)}</tr></thead>
          <tbody>{canes.map((cane) => <tr key={cane._id}><td style={styles.td}>{cane.caneId}</td><td style={styles.td}>{cane.distributor?.name || '—'}</td><td style={styles.td}>{cane.customer?.name || 'Inventory'}</td><td style={styles.td}>{cane.status}</td><td style={styles.td}>{cane.issuedAt ? new Date(cane.issuedAt).toLocaleDateString() : '—'}</td><td style={styles.td}>{new Date(cane.updatedAt).toLocaleDateString()}</td></tr>)}</tbody>
        </table></div>
      </div>
      <div style={styles.card}>
        <h2>Cane Transactions</h2>
        <div style={styles.tableWrap}><table style={styles.table}><thead><tr>{['Date', 'Cane ID', 'Event', 'Distributor', 'Customer', 'Order', 'Reason'].map((heading) => <th key={heading} style={styles.th}>{heading}</th>)}</tr></thead>
          <tbody>{transactions.map((tx) => <tr key={tx._id}><td style={styles.td}>{new Date(tx.createdAt).toLocaleString()}</td><td style={styles.td}>{tx.cane?.caneId || '—'}</td><td style={styles.td}>{tx.type}</td><td style={styles.td}>{tx.distributor?.name || '—'}</td><td style={styles.td}>{tx.customer?.name || '—'}</td><td style={styles.td}>{tx.order?.orderNumber || '—'}</td><td style={styles.td}>{tx.reason || '—'}</td></tr>)}</tbody>
        </table></div>
      </div>
    </AdminLayout>
  );
};

export default CaneManagement;
