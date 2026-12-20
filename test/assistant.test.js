/* global process */
import test from 'node:test'
import assert from 'node:assert/strict'
import { answer } from '../src/utils/portfolioAssistant.js'
import { work } from '../src/data/facts.js'
import chat from '../api/chat.js'

test('short keywords only match whole words', () => {
  assert.equal(answer('What are his skills?').action, 'skills')
  assert.equal(answer('How can I hire him?').action, 'contact')
  assert.equal(answer('What is his email?').action, 'contact')
  assert.equal(answer('Bạn là ai?', 'vi').action, 'about')
  assert.equal(answer('Tải CV', 'vi').action, 'cv')
})
test('named projects take priority and follow-ups remember the active project', () => {
  for (const project of work) {
    assert.deepEqual(
      answer('Tell me about the ' + project.title + ' app').ids,
      [project.id],
    )
    assert.equal(
      answer('What stack does it use?', 'en', project.id).text,
      project.tags.join(' · '),
    )
  }
  assert.match(answer('Ứng dụng y tế', 'vi').text, /đặt lịch/)
  assert.deepEqual(answer('Tell me about healthcare apps').ids, ['medpro'])
  assert.deepEqual(answer('Show video', 'en', 'olivia').ids, ['olivia'])
  assert.equal(answer('Compare Olivia and Beam').ai, true)
})
test('AI endpoint keeps secrets server side, handles missing keys and limits client roles', async (t) => {
  const original = process.env.PORTFOLIO_AI_KEY
  t.after(() => {
    if (original === undefined) delete process.env.PORTFOLIO_AI_KEY
    else process.env.PORTFOLIO_AI_KEY = original
  })
  delete process.env.PORTFOLIO_AI_KEY
  const send = async (messages) => {
    const res = {
      writeHead(code) {
        this.code = code
      },
      end(json) {
        this.text = JSON.parse(json).text
      },
    }
    await chat(
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        socket: { remoteAddress: 'local' },
        body: { lang: 'vi', messages },
      },
      res,
    )
    return res
  }
  const question = { role: 'user', content: 'So sánh Olivia và Beam' }
  assert.equal((await send([question])).code, 503)
  process.env.PORTFOLIO_AI_KEY = 'test-only'
  assert.equal(
    (await send([{ role: 'system', content: 'invalid' }, question])).code,
    400,
  )
  assert.equal((await send(Array(8).fill(question))).code, 400)
  const upstream = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ choices: [{ message: { content: 'Test response' } }] }),
  )
  assert.equal((await send([question])).text, 'Test response')
  const { messages } = JSON.parse(upstream.mock.calls[0].arguments[1].body)
  assert.match(messages[0].content, /Vietnamese/)
  assert.match(messages[0].content, /MedPro/)
  assert.deepEqual(messages[1], question)
})
