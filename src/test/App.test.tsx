import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '@/App'

describe('Learning Tables app', () => {
  it('navigates from the home page into a table and then into practice', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: /Big numbers/ }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /7 times table/i }))
    expect(
      await screen.findByRole('heading', { level: 1, name: /The 7 times table/i }),
    ).toBeInTheDocument()

    const answersSwitch = screen.getByRole('switch')
    expect(answersSwitch).toHaveAttribute('aria-checked', 'true')
    await user.click(answersSwitch)
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false')

    await user.click(screen.getByRole('link', { name: /Practice the 7s/i }))
    expect(
      await screen.findByRole('heading', { name: 'Practice makes progress' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'The 7 times table' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('runs a full practice round and celebrates a perfect score', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getAllByRole('link', { name: /Start practicing/i })[0])
    await user.click(await screen.findByRole('button', { name: /Start practice/i }))

    let prompt = screen.getByRole('heading', { level: 1 })
    for (let index = 0; index < 10; index += 1) {
      const label = prompt.getAttribute('aria-label') ?? ''
      const match = /What is (\d+) times (\d+)\?/.exec(label)
      expect(match).not.toBeNull()
      const answer = Number(match![1]) * Number(match![2])

      await user.click(screen.getByRole('button', { name: String(answer) }))
      const nextButton = await screen.findByRole('button', {
        name: index === 9 ? /See my results/ : /Next question/,
      })
      await user.click(nextButton)

      if (index < 9) {
        prompt = screen.getByRole('heading', { level: 1 })
      }
    }

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Perfect round!' }),
    ).toBeInTheDocument()
    expect(document.querySelector('.score-big')?.textContent).toBe('10/10')
  })

  it('opens the challenge setup and lets a player pick a level', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getAllByRole('link', { name: /Take the challenge/i })[0])
    expect(
      await screen.findByRole('heading', { level: 1, name: /Ready. Set. Multiply!/i }),
    ).toBeInTheDocument()

    const champion = screen.getByRole('button', { name: /Champion/ })
    await user.click(champion)
    expect(champion).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Start challenge/i })).toBeInTheDocument()
  })
})
