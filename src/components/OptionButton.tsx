import { Icon } from '@/components/Icon'

interface OptionButtonProps {
  option: number
  index: number
  selected: number | null
  answer: number
  disabled: boolean
  onSelect: (option: number) => void
}

export function OptionButton({
  option,
  index,
  selected,
  answer,
  disabled,
  onSelect,
}: OptionButtonProps) {
  const chosen = selected === option
  const showAnswer = selected !== null
  const isCorrect = showAnswer && option === answer
  const isWrong = showAnswer && chosen && option !== answer

  let status = ''
  if (isCorrect) status = chosen ? 'Correct answer' : 'Correct answer, not chosen'
  else if (isWrong) status = 'Your answer was not correct'

  const classes = [
    'option-btn',
    chosen && 'is-chosen',
    isCorrect && 'is-answer',
    isWrong && 'is-wrong',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={classes}
      onClick={() => onSelect(option)}
      disabled={disabled}
      aria-pressed={chosen}
      aria-label={`${option}${status ? `. ${status}` : ''}`}
    >
      <kbd aria-hidden="true">{index + 1}</kbd>
      <span className="option-value">{option}</span>
      <span className="option-status" aria-hidden="true">
        {isCorrect ? <Icon name="check" size={20} /> : null}
        {isWrong ? <Icon name="x" size={20} /> : null}
      </span>
    </button>
  )
}
