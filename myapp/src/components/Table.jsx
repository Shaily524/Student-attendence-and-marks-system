export default function Table({ columns, data, loading, emptyMessage = 'No records found' }) {
  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key || col.label}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr className="loading-row">
              <td colSpan={columns.length}>
                <div style={{ display: 'flex', justifyContent: 'center', padding: '30px' }}>
                  <div className="spinner" style={{ width: 32, height: 32 }} />
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr className="empty-row">
              <td colSpan={columns.length}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
                <div>{emptyMessage}</div>
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr key={row._id || row.id || i}>
                {columns.map(col => (
                  <td key={col.key || col.label}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
