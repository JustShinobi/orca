// @vitest-environment happy-dom

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { BrowserSessionProfile } from '../../../../../../shared/browser-workspace-types'
import { TooltipProvider } from '../../../ui/tooltip'

const mocks = vi.hoisted(() => ({
  deleteBrowserSessionProfile: vi.fn(async () => false),
  clearDefaultSessionCookies: vi.fn(async () => false)
}))

vi.mock('../../../../store/index', () => ({
  useAppStore: Object.assign(
    (selector: (state: { fetchDetectedBrowsers: () => void }) => unknown) =>
      selector({ fetchDetectedBrowsers: () => {} }),
    {
      getState: () => ({
        deleteBrowserSessionProfile: mocks.deleteBrowserSessionProfile,
        clearDefaultSessionCookies: mocks.clearDefaultSessionCookies
      })
    }
  )
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock('../../../BrowserCookieImportMachineNotice', () => ({
  BrowserCookieImportMachineNotice: () => null
}))

import { BrowserProfileRow } from './BrowserProfileRow'

const source = { browserFamily: 'chrome', profileName: 'Default', importedAt: 1 } as const

function renderRow(profile: BrowserSessionProfile, isDefault?: boolean) {
  return render(
    <TooltipProvider>
      <BrowserProfileRow
        profile={profile}
        detectedBrowsers={[]}
        importState={null}
        isActive={false}
        onSelect={() => {}}
        isDefault={isDefault}
      />
    </TooltipProvider>
  )
}

afterEach(cleanup)

describe('BrowserProfileRow icon-only trash controls', () => {
  it('names the remove control after the profile it deletes', () => {
    renderRow({ id: 'work', label: 'Work', partition: 'persist:work', scope: 'isolated', source })

    fireEvent.click(screen.getByRole('button', { name: 'Remove profile "Work"' }))

    expect(mocks.deleteBrowserSessionProfile).toHaveBeenCalledWith('work')
  })

  it('names the default profile clear-cookies control', () => {
    renderRow(
      { id: 'default', label: 'Default', partition: 'persist:default', scope: 'default', source },
      true
    )

    fireEvent.click(screen.getByRole('button', { name: 'Clear default cookies' }))

    expect(mocks.clearDefaultSessionCookies).toHaveBeenCalledTimes(1)
  })
})
