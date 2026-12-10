import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import IdleView from './IdleView.vue'

describe('IdleView', () => {
  it('shows a Start button', () => {
    const wrapper = mount(IdleView)
    expect(wrapper.get('button').text()).toBe('Start')
  })
})
