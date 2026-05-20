export default function ServiceRow({ service, index, onChange, onRemove }) {
  const handleField = (field, value) => onChange(index, { ...service, [field]: value });

  return (
    <div className="service-row">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <input
          type="text"
          placeholder="Description"
          value={service.desc}
          onChange={e => handleField('desc', e.target.value)}
          style={{ padding: '7px 10px', border: '1.5px solid var(--border)', borderRadius: 6, fontSize: '12.5px', fontFamily: 'inherit' }}
        />
        <input
          type="text"
          placeholder="Sub-description (optional)"
          value={service.subdesc}
          onChange={e => handleField('subdesc', e.target.value)}
          style={{ padding: '6px 10px', border: '1.5px solid #e0efef', borderRadius: 6, fontSize: '11.5px', fontFamily: 'inherit', color: 'var(--muted)' }}
        />
      </div>
      <input
        type="text"
        placeholder="Therapist"
        value={service.therapist}
        onChange={e => handleField('therapist', e.target.value)}
        style={{ padding: '7px 10px', border: '1.5px solid var(--border)', borderRadius: 6, fontSize: '12.5px', fontFamily: 'inherit' }}
      />
      <input
        type="text"
        placeholder="Duration"
        value={service.duration}
        onChange={e => handleField('duration', e.target.value)}
        style={{ padding: '7px 10px', border: '1.5px solid var(--border)', borderRadius: 6, fontSize: '12.5px', fontFamily: 'inherit' }}
      />
      <input
        type="number"
        placeholder="Amount"
        value={service.amount}
        onChange={e => handleField('amount', parseFloat(e.target.value) || 0)}
        style={{ padding: '7px 10px', border: '1.5px solid var(--border)', borderRadius: 6, fontSize: '12.5px', fontFamily: 'inherit' }}
      />
      <button className="rm-btn" onClick={() => onRemove(index)}>✕</button>
    </div>
  );
}
