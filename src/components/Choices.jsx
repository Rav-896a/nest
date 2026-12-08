// 分類切換按鈕
export default function Choices({ label, options, value, onChange }) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.id} type="button" aria-pressed={option.id === value} onClick={() => onChange(option.id)}>
          {option.name}
        </button>
      ))}
    </div>
  )
}
