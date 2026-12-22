// Moodpaper Web client. DSH provides React and the theme/slot/locale services;
// we bundle only our own code and CSS. No network script, tracker or font.
import * as React from 'react'
import { createPortal } from 'react-dom'
import { mount } from './mount.js'
import { Panel, Dock } from './panel.jsx'

export function apply(ctx) {
  const root = mount(ctx)
  ctx.effect(() => () => root.dispose(), 'moodpaper: renderer')
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section', id: 'moodpaper', order: 32,
    label: () => root.t('nav'), inject: () => ({ t: root.t }),
  }, props => React.createElement(Panel, { ...props, root })))
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'moodpaper-atmosphere', order: -100 }, () => React.createElement(Dock, { root, createPortal })))
}
