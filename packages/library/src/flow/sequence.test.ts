import { range } from 'lodash'

import { Component } from '../core'
import { Status } from '../base/component'
import { Sequence } from './sequence'
import { Screen as HTMLScreen } from '../html'
import { Screen as CanvasScreen } from '../canvas'

import { setupTestingContext } from '../core/test/helpers'

setupTestingContext()

it('Can rerun content multiple times', async () => {
  const a = new Component({ id: 'a', skip: true })
  const b = new Component({ id: 'b' })
  const c = new Component({ id: 'c' })

  const s = new Sequence({
    id: 's',
    content: [a, b, c],
  })

  await s.run()

  for (const i in range(10)) {
    // Run as ususal
    expect(s.internals.controller.currentLeaf).toEqual(b)
    await b.end()
    expect(s.internals.controller.currentLeaf).toEqual(c)

    // Now restart once
    await s.internals.controller.jump('rerun', { sender: s })
    expect(s.internals.controller.currentLeaf).toEqual(b)
  }
})

it('Supports rerunning top level in multiply nested content', async () => {
  const a = new Component({ id: 'a', skip: true })
  const b = new Component({ id: 'b' })
  const c = new Component({ id: 'c' })

  const s_nested = new Sequence({
    id: 's',
    content: [a, b, c],
  })
  const t = new Component()

  const s = new Sequence({
    content: [t, s_nested],
  })

  await s.run()

  // Run as usual
  expect(s.internals.controller.currentLeaf).toEqual(t)
  await t.end()
  expect(s.internals.controller.currentLeaf).toEqual(b)

  // Now restart once
  await s.internals.controller.jump('rerun', { sender: s })
  expect(s.internals.controller.currentLeaf).toEqual(t)

  // Try jumping a second time
  await t.end()
  expect(s.internals.controller.currentLeaf).toEqual(b)
  await s.internals.controller.jump('rerun', { sender: s })
  expect(s.internals.controller.currentLeaf).toEqual(t)
})

it('Supports rerunning nested level in multiply nested content', async () => {
  const a = new Component({ id: 'a', skip: true })
  const b = new Component({ id: 'b' })
  const c = new Component({ id: 'c' })

  const s_nested = new Sequence({
    id: 's_nested',
    content: [a, b, c],
  })
  const t = new Component({ id: 't' })

  const s = new Sequence({
    id: 's',
    content: [t, s_nested],
  })

  await s.run()

  // Run as usual
  expect(s.internals.controller.currentLeaf).toEqual(t)
  await t.end()
  expect(s.internals.controller.currentLeaf).toEqual(b)
  await b.end()
  expect(s.internals.controller.currentLeaf).toEqual(c)

  // Now restart once
  await s.internals.controller.jump('rerun', { sender: s_nested })
  expect(s.internals.controller.currentLeaf).toEqual(b)
  await b.end()
  expect(s.internals.controller.currentLeaf).toEqual(c)

  // Try jumping a second time
  await s.internals.controller.jump('rerun', { sender: s_nested })
  expect(s.internals.controller.currentLeaf).toEqual(b)
})

it('Can rerun HTML content multiple times', async () => {
  const a = new HTMLScreen({ id: 'a', skip: true })
  const b = new HTMLScreen({ id: 'b' })
  const c = new HTMLScreen({ id: 'c' })

  const s = new Sequence({
    id: 's',
    content: [a, b, c],
  })

  await s.run()

  for (const i in range(10)) {
    // Run as ususal
    expect(s.internals.controller.currentLeaf).toEqual(b)
    await b.end()
    expect(s.internals.controller.currentLeaf).toEqual(c)

    // Now restart once
    await s.internals.controller.jump('rerun', { sender: s })
    expect(s.internals.controller.currentLeaf).toEqual(b)
  }
})

it('Moves on if a screen is answered before its first frame', async () => {
  const a = new HTMLScreen({ id: 'a', content: 'a' })
  const b = new HTMLScreen({
    id: 'b',
    content: 'b',
    responses: { 'keypress(f)': 'f' },
  })
  const c = new HTMLScreen({ id: 'c', content: 'c' })

  const s = new Sequence({
    id: 's',
    content: [a, b, c],
  })

  await s.run()

  // End a as a timeout does: the flip to b then waits for
  // the next animation frame to render b
  await a.end('timeout', { timestamp: performance.now(), frameSynced: true })
  expect(s.internals.controller.currentLeaf.id).toEqual('b')
  expect(b.status).toEqual(Status.running)

  // Answer b before that frame
  const flip = s.internals.controller.waitFor('flip')
  document
    .querySelector('[data-labjs-section="main"]')!
    .dispatchEvent(new KeyboardEvent('keypress', { key: 'f', bubbles: true }))
  await Promise.race([flip, new Promise(resolve => setTimeout(resolve, 500))])

  // The study has moved on, and a and b are both logged
  expect(s.internals.controller.currentLeaf.id).toEqual('c')
  expect(a.status).toEqual(Status.locked)
  expect(b.data.response).toEqual('f')
  expect(
    s.internals.controller.global.datastore.data.map(row => row.sender_id),
  ).toEqual(['a', 'b'])
})
