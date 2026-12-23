// React is supplied by DSH at runtime. This file owns only presentation.
import React, { useEffect, useRef } from 'react'
import { h } from './dom.js'

// Warm the cover on the host server? No. Native image prefetch lets the dock
// paint before a user opens Settings. Use the validated 640 px URL.
function useMoodpaper(root) {
  const value = React.useSyncExternalStore(root.subscribe, root.snap, root.snap)
  return value
}
const Tag = ({ children }) => h('span', { className: 'mpTag' }, children)
const Icon = ({ name }) => {
  const d = ({
    leaf: 'M20 4C11 4 4 8 4 15c0 2 1 4 3 5 7-1 12-6 13-16ZM4 20c2-5 5-7 9-8',
    sun: 'M12 4V2m0 20v-2m8-8h2M2 12h2m14-6 1-1M5 19l1-1m12 2 1 1M5 5l1 1M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z',
    search: 'M20 20l-4-4m2-6a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    check: 'm5 12 4 4L19 6',
    palette: 'M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3s0-3 2-3h2c3 0 4-2 4-4 0-4-4-8-9-8Zm-5 8h.01M9 6h.01m5-1h.01m4 4h.01',
    shield: 'M12 3 4 6v6c0 4 3 7 8 9 5-2 8-5 8-9V6l-8-3Zm-3 9 2 2 4-5',
  })[name] || ''
  return h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, h('path', { d }))
}
const Art = ({ photo, root, compact = false, pending = false, onClick, label, active = false }) => h('button', {
  type: 'button', className: `mpPhoto${active ? ' is-active' : ''}`, onClick, disabled: pending, 'aria-label': label, 'aria-pressed': active,
}, h('img', { src: photo.thumb, alt: '', loading: 'lazy', decoding: 'async', crossOrigin: 'anonymous', referrerPolicy: 'no-referrer', draggable: false, fetchPriority: compact ? 'low' : 'auto' }),
compact ? h('span', { className: 'mpPhotoCaption' }, h('span', null, root.lang === 'zh' ? photo.title.zh : photo.title.en)) : h('span', { className: 'mpPhotoMeta' }, h('span', null, root.lang === 'zh' ? photo.title.zh : photo.title.en), h('small', null, root.lang === 'zh' ? photo.mood?.zh || photo.credit.name : photo.mood?.en || photo.credit.name)),
pending && h('span', { className: 'mpPhotoLoading' }, '···'))

function PaletteStrip({ photo, root, large = false }) {
  let colors = photo.id === root.snap().env?.today?.id ? root.snap().env.today.colors : photo.colors
  return h('div', { className: 'mpSwatches', 'aria-hidden': true }, ['wash', 'accentLight', 'accentDark', 'inkLight'].map((k, i) => h('i', { key: k, style: { background: colors?.[k] || ['#d8d7ce', '#876c50', '#cfbda5', '#333c43'][i] } })))
}

export function Dock({ root, createPortal }) {
  const snapshot = useMoodpaper(root)
  const enabled = snapshot.state.enabled
  const photo = root.actions.activePhoto(snapshot.state, snapshot.env)
  if (typeof document === 'undefined' || !enabled || !photo) return null
  // Portal inside #root (not body > :not(#root)) so macOS Electron does not
  // mark the full-viewport wallpaper as -webkit-app-region: no-drag over titlebar drag strips.
  const layer = h('div', { className: 'mpDock', 'aria-hidden': 'true', 'data-moodpaper-dock': photo.id },
    h('img', { className: 'mpWallpaper', src: photo.url, alt: '', decoding: 'async', fetchPriority: 'high', crossOrigin: 'anonymous', referrerPolicy: 'no-referrer', draggable: false }),
    h('div', { className: 'mpWash' }))
  const target = document.getElementById('root') || document.body
  return createPortal(layer, target)
}

export function Panel({ root }) {
  const snapshot = useMoodpaper(root)
  const { state, env, phase } = snapshot
  const zh = root.lang === 'zh'
  const t = root.t
  const [tab, setTab] = React.useState('daily')
  const [queryDraft, setQueryDraft] = React.useState(snapshot.query)
  const active = root.actions.activePhoto(state, env)
  const today = env?.today
  const keySet = env?.key?.configured === true
  const busy = snapshot.pendingId != null
  const isPinned = state.source === 'pin'
  const pinnedId = isPinned ? state.pin?.photo?.id : null
  const submitSearch = e => { e.preventDefault(); if (!keySet || !queryDraft.trim()) return; root.actions.setQuery(queryDraft.trim()); root.actions.search(false) }
  useEffect(() => { setQueryDraft(snapshot.query) }, [snapshot.query])
  useEffect(() => { if (tab === 'search' && snapshot.query && snapshot.searchState === 'idle') root.actions.search(false) }, [tab, keySet])

  if (phase === 'loading' && !today) return h('section', { className: 'mpPanel mpSkeleton', 'aria-busy': true, 'aria-label': t('title') }, h('div', { className: 'mpSkelLine' }), h('div', { className: 'mpSkelHero' }))
  if (phase === 'error' || !today) return h('section', { className: 'mpPanel' }, h('h2', { className: 'mpTitle' }, t('title')), h('p', { className: 'mpNotice' }, t('previewError')), h('button', { className: 'mpBtn mpBtnPrimary', onClick: () => location.reload() }, t('retry')))

  // Real photo palette preview is provided for the current pick, and for the
  // curated photos as authored swatches; no pretence of live pixel analysis.
  const chosen = isPinned ? state.pin?.palette : null
  const choosePhoto = photo => { if (photo.id === today.id) root.actions.useDaily(); else root.actions.pinPhoto(photo) }
  const renderPhoto = (photo, activeId, key) => h(Art, { key, photo, root, pending: snapshot.pendingId === photo.id, active: activeId === photo.id, label: `${t('set')}：${zh ? photo.title.zh : photo.title.en}`, onClick: () => choosePhoto(photo) })

  return h('section', { className: 'mpPanel' },
    h('div', { className: 'mpHero' },
      h('div', { className: 'mpHeadCopy' },
        h('p', { className: 'mpKicker' }, h(Icon, { name: 'leaf' }), ' MOODPAPER'),
        h('h2', { className: 'mpTitle' }, t('title')),
        h('p', { className: 'mpSub' }, t('subtitle'))),
      h('div', { className: 'mpToggleArea' },
        h('span', { className: 'mpToggleLabel' }, !state.enabled ? t('off') : isPinned ? t('pinned') : t('daily')),
        h('button', { type: 'button', role: 'switch', 'aria-checked': state.enabled, 'aria-label': t('on'), className: 'mpSwitch', onClick: () => root.actions.toggle(!state.enabled) }, h('i', null)))),
    h('div', { className: 'mpLayout' },
      h('div', { className: 'mpGallery' },
        h('div', { className: 'mpChoiceBar' },
          h('div', { className: 'mpTabs', role: 'tablist', 'aria-label': zh ? '壁纸来源' : 'Wallpaper source' },
            [['daily', 'daily'], ['gallery', 'gallery'], ['search', 'search']].map(([id, label]) => h('button', { type: 'button', role: 'tab', 'aria-selected': tab === id, className: `mpTab${tab === id ? ' selected' : ''}`, key: id, onClick: () => setTab(id) }, t(label)))),
          h('p', { className: 'mpHint' }, h(Icon, { name: 'sun' }), tab === 'daily' ? t('free') : tab === 'gallery' ? t('daily') : t('keyTitle'))),
        tab === 'daily' && h('div', { role: 'tabpanel', className: 'mpDailyWrap' },
          h('button', { type: 'button', className: 'mpDayCard', onClick: () => choosePhoto(today), disabled: busy, 'aria-pressed': active?.id === today.id && state.source === 'daily' },
            h('span', { className: 'mpDayVisual' }, h('img', { src: today.url, alt: '', crossOrigin: 'anonymous', referrerPolicy: 'no-referrer', decoding: 'async', fetchPriority: 'high' }),
              h('span', { className: 'mpDayBadge' }, h(Icon, { name: 'sun' }), t('today')),
              h('span', { className: 'mpDayMood' }, zh ? today.title.zh : today.title.en)),
            h('span', { className: 'mpDayBottom' }, h('span', null, h('b', null, zh ? today.mood.zh : today.mood.en), h('small', null, `${t('set')} · ${today.credit.name}`)), h('span', { className: 'mpRoundArrow' }, h(Icon, { name: 'arrow' })))),
          h('div', { className: 'mpDayFoot' }, h('span', null, t('tomorrow'), ' · ', zh ? env.next?.title?.zh || env.next?.title?.en : env.next?.title?.en || env.next?.title?.zh || ''), h('a', { href: today.credit.url, target: '_blank', rel: 'noopener noreferrer' }, `${t('source')} ↗`))),
        tab === 'gallery' && h('div', { role: 'tabpanel', className: 'mpGrid' }, env.curated.map((p, i) => renderPhoto(p, pinnedId, p.id))),
        tab === 'search' && h('div', { role: 'tabpanel', className: 'mpSearch' },
          h('form', { className: 'mpSearchForm', onSubmit: submitSearch }, h(Icon, { name: 'search' }), h('input', { type: 'search', value: queryDraft, 'aria-label': t('search'), maxLength: 120, placeholder: t('queryPlaceholder'), onChange: e => setQueryDraft(e.target.value) }), h('button', { type: 'submit', className: 'mpBtn mpBtnPrimary', disabled: !keySet || snapshot.searchState === 'loading' || !queryDraft.trim() }, snapshot.searchState === 'loading' ? t('searching') : t('searchButton'))),
          h('p', { className: 'mpHint mpSearchHint' }, t('searchHint')),
          !keySet ? h('div', { className: 'mpNotice' }, t('needKey')) : null,
          snapshot.searchError ? h('div', { className: 'mpError', role: 'alert' }, h('span', null, snapshot.searchError), h('button', { className: 'mpBtn mpBtnGhost', onClick: () => root.actions.retrySearch() }, t('retry'))) : null,
          snapshot.searchState === 'done' && snapshot.results.length === 0 ? h('div', { className: 'mpEmpty' }, t('noResults')) : null,
          snapshot.results.length > 0 ? h('div', { className: 'mpGrid' }, snapshot.results.map(p => renderPhoto(p, pinnedId, p.id))) : null,
          snapshot.hasMore && snapshot.searchState !== 'loading' ? h('button', { className: 'mpBtn mpBtnQuiet mpMore', onClick: () => root.actions.search(true) }, t('next')) : null,
          snapshot.searchState === 'done' && snapshot.results.length > 0 && !snapshot.hasMore ? h('p', { className: 'mpHint mpEnd' }, t('noMore')) : null),
        snapshot.toast && h('div', { className: 'mpToast', role: 'status', 'aria-live': 'polite' }, h(Icon, { name: 'check' }), snapshot.toast)),
      h('aside', { className: 'mpRail' },
        h('article', { className: 'mpCard mpPaletteCard' },
          h('div', { className: 'mpCardHead' }, h('span', { className: 'mpCardIcon' }, h(Icon, { name: 'palette' })), h('h3', null, t('paletteTitle'))),
          h('p', { className: 'mpBody' }, t('paletteBody')),
          h('div', { className: 'mpPalettePreview', 'aria-hidden': true },
            h('i', { className: 'mpMiniBg', style: { background: state.enabled ? 'linear-gradient(135deg, var(--dsw-alias-bg-base), var(--dsw-alias-bg-layer-2))' : undefined } }),
            h('span', { className: 'mpSwatchDots' }, ['--dsw-alias-brand-primary', '--dsw-alias-button-primary-fill', '--dsw-alias-bg-base', '--dsw-alias-bg-layer-2'].map((k, i) => h('b', { key: k, className: `mpDot mpDot${i + 1}` })))),
          h('p', { className: 'mpSampled' }, h('i', { className: 'mpDotStatus' }), state.enabled && snapshot.sampling ? t('waiting') : state.enabled && (chosen || state.source === 'daily') ? t('sampled') : t('pinTip')),
          busy ? h('p', { className: 'mpPending' }, t('rendering')) : null,
          state.enabled && active ? h('div', { className: 'mpCurrent' }, h('img', { src: active.thumb, alt: '', crossOrigin: 'anonymous', referrerPolicy: 'no-referrer' }), h('div', null, h('small', null, t('initialLabel')), h('strong', null, zh ? active.title.zh : active.title.en), h('a', { href: active.credit.url, target: '_blank', rel: 'noopener noreferrer' }, zh ? `摄影 · ${active.credit.name}` : `Photo · ${active.credit.name}`))) : null),
        h('article', { className: 'mpCard mpSurfaceCard' },
          h('div', { className: 'mpCardHead' }, h('span', { className: 'mpCardIcon' }, h(Icon, { name: 'sun' })), h('h3', null, t('surface'))),
          h('label', { className: 'mpRangeLabel' }, h('span', null, t('sidebarOpacity')), h('span', null, `${state.sidebarOpacity}%`)),
          h('input', { type: 'range', className: 'mpRange', min: 15, max: 100, step: 1, value: state.sidebarOpacity, 'aria-label': t('sidebarOpacity'), onChange: e => root.actions.setAtmosphere({ sidebarOpacity: Number(e.target.value) }) }),
          h('div', { className: 'mpScale' }, h('span', null, t('low')), h('span', null, t('high'))),
          h('label', { className: 'mpRangeLabel mpBlurLabel' }, h('span', null, t('chatOpacity')), h('span', null, `${state.chatOpacity}%`)),
          h('input', { type: 'range', className: 'mpRange', min: 15, max: 100, step: 1, value: state.chatOpacity, 'aria-label': t('chatOpacity'), onChange: e => root.actions.setAtmosphere({ chatOpacity: Number(e.target.value) }) }),
          h('div', { className: 'mpScale' }, h('span', null, t('low')), h('span', null, t('high'))),
          h('label', { className: 'mpRangeLabel mpBlurLabel' }, h('span', null, t('blur')), h('span', null, `${state.blur}px`)),
          h('input', { type: 'range', className: 'mpRange', min: 0, max: 10, step: 1, value: state.blur, 'aria-label': t('blur'), onChange: e => root.actions.setAtmosphere({ blur: Number(e.target.value) }) }),
          h('p', { className: 'mpBody mpSmallBody' }, t('veilHint')),
          h('button', { type: 'button', className: 'mpTextBtn', onClick: () => root.actions.resetAppearance() }, t('reset'))),
        h('article', { className: 'mpCard mpKeyCard' },
          h('div', { className: 'mpCardHead' }, h('span', { className: 'mpCardIcon' }, h(Icon, { name: 'shield' })), h('h3', null, t('keyTitle'))),
          h('p', { className: 'mpBody' }, t('keyBody')),
          keySet && h('div', { className: 'mpKeySet' }, h('span', null, h(Icon, { name: 'check' }), t('saved')), h('button', { className: 'mpTextBtn', onClick: () => root.actions.setConfirmRemove(true) }, t('removeKey'))),
          h('form', { className: 'mpKeyForm', onSubmit: e => { e.preventDefault(); root.actions.saveKey() } },
            h('input', { type: 'password', autoComplete: 'off', spellCheck: false, 'aria-label': t('keyTitle'), placeholder: keySet ? '••••••••••••••••••  ' + (zh ? '粘贴新密钥可替换' : 'Paste to replace') : t('keyPlaceholder'), value: snapshot.keyDraft, onChange: e => { root.actions.clearKeyError(); root.actions.setKeyDraft(e.target.value) } }),
            h('button', { type: 'submit', className: 'mpBtn mpBtnPrimary', disabled: !snapshot.keyDraft.trim() }, t('saveKey'))),
          snapshot.keyError ? h('p', { className: 'mpError mpKeyError', role: 'alert' }, snapshot.keyError) : null,
          h('a', { className: 'mpExternal', href: 'https://unsplash.com/developers', target: '_blank', rel: 'noopener noreferrer' }, zh ? '在哪里获取 Access Key ↗' : 'Where to get an Access Key ↗')),
      )),
    h('footer', { className: 'mpFooter' }, h('span', { className: 'mpFooterBrand' }, h(Icon, { name: 'leaf' }), t('unsplash')), h('span', null, t('privacy'))),
    snapshot.confirmRemove && h('div', { className: 'mpModalBackdrop', onMouseDown: e => { if (e.target === e.currentTarget) root.actions.setConfirmRemove(false) } },
      h('div', { className: 'mpModal', role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'mp-confirm-title' },
        h('h3', { id: 'mp-confirm-title' }, t('removeTitle')), h('p', null, t('removeBody')),
        h('div', { className: 'mpModalActions' }, h('button', { className: 'mpBtn mpBtnGhost', onClick: () => root.actions.setConfirmRemove(false) }, t('cancel')), h('button', { className: 'mpBtn mpBtnPrimary', onClick: () => root.actions.removeKey() }, t('confirm'))))))
}
