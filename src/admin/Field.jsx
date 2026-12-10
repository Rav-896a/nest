import { compressPhoto } from './photo.js'

function Photo({ value, onChange, onError }) {
  async function pick(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    try {
      onChange(await compressPhoto(file))
    } catch {
      onError('這張圖片無法使用，請換一張 PNG 或 JPG。')
    }
  }

  return (
    <div className="photo-field">
      {value ? <img src={value} alt="目前的截圖" /> : <p>尚未上傳，前台會顯示植物插圖。</p>}
      <div className="admin-actions">
        <label className="button">
          {value ? '更換圖片' : '選擇圖片'}
          <input type="file" accept="image/*" className="sr-only" onChange={pick} />
        </label>
        {value && <button type="button" className="text-button" onClick={() => onChange('')}>移除截圖</button>}
      </div>
    </div>
  )
}

export default function Field({ field, value, options, onChange, onError }) {
  const hint = field.hint && <small>{field.hint}</small>

  if (field.type === 'bool') {
    return (
      <label className="check">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        {field.label}{hint}
      </label>
    )
  }
  if (field.type === 'photo') {
    return (
      <fieldset>
        <legend>{field.label}</legend>
        <Photo value={value} onChange={onChange} onError={onError} />
      </fieldset>
    )
  }

  let input
  if (field.type === 'textarea') {
    input = <textarea rows={4} required={field.required} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  } else if (field.type === 'select') {
    input = (
      <select required={field.required} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        {!options.some((o) => o.id === value) && <option value={value ?? ''}>請選擇</option>}
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    )
  } else {
    input = (
      <input
        type={field.type === 'number' ? 'number' : 'text'} required={field.required}
        value={field.type === 'number' ? (Number.isFinite(value) ? value : '') : value ?? ''}
        onChange={(e) => onChange(field.type === 'number' ? e.target.valueAsNumber : e.target.value)}
      />
    )
  }
  return <label>{field.label}{input}{hint}</label>
}
