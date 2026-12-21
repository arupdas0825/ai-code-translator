const test = require('node:test')
const assert = require('node:assert/strict')
const { runCloud, models } = require('../build/test/cloud.js')
const { LANGUAGE_LABELS, LANGUAGE_EXTENSIONS } = require('../build/test/prompts.js')
const input = {code:'fn main() {}',sourceLang:'rust',targetLang:'cpp',model:models[0],eli5:false}
function provider(content) {
  return {auth:{isSignedIn:()=>true},ai:{chat: async () => ({message:{content}})}}
}
test('15 languages and the three native download extensions', () => {
  assert.equal(Object.keys(LANGUAGE_LABELS).length-1,15)
  assert.deepEqual(['rust','r','cpp'].map(x=>LANGUAGE_EXTENSIONS[x]),['rs','R','cpp'])
})
test('all six language pairs request their actual source and target',async () => {
  for(const sourceLang of ['rust','cpp','r']) for(const targetLang of ['rust','cpp','r']) {
    if(sourceLang===targetLang) continue
    const engine = provider('')
    engine.ai.chat = async (prompt, options) => {
      assert.ok(prompt.includes('from '+LANGUAGE_LABELS[sourceLang]+' to '+LANGUAGE_LABELS[targetLang]))
      assert.equal(options.model,input.model)
      return {message:{content:'```code\ntranslated\n```'}}
    }
    assert.equal((await runCloud('translate',{...input,sourceLang,targetLang},engine)).result,'translated')
  }
})
test('detection normalizes results and rejects unsupported languages',async () => {
  for(const [value,id] of [['C++','cpp'],['R','r'],['Rust','rust']])
    assert.equal((await runCloud('detect',input,provider(value))).result,id)
  await assert.rejects(runCloud('detect',input,provider('unknown')), /manually/)
})
test('preserve markdown, reject blank responses, invalid input and cancelled sign-in',async () => {
  assert.equal((await runCloud('explain',input,provider('## Example'))).result,'## Example')
  await assert.rejects(runCloud('comment',input,provider(' ')),/Incomplete/)
  await assert.rejects(runCloud('translate',{...input,targetLang:'rust'},provider('')), /different/)
  await assert.rejects(runCloud('translate',{...input,code:'x'.repeat(15001)},provider('')), /15,000/)
  await assert.rejects(runCloud('translate',input,{...provider(''),auth:{isSignedIn:()=>false,signIn:async()=>{}}}), /Sign in/)
})

test('provider text blocks and interrupted authentication', async () => {
  const response = await runCloud('translate', input, provider([{type:'text',text:'int main() {}'}]))
  assert.equal(response.result, 'int main() {}')
  const controller = new AbortController()
  let calls = 0
  const engine = {
    auth:{isSignedIn:()=>false,signIn:()=>new Promise(()=>{})},
    ai:{chat:()=>{calls++}}
  }
  const pending = runCloud('translate',input,engine,controller.signal)
  controller.abort()
  await assert.rejects(pending, /Stopped waiting/)
  assert.equal(calls,0)
})
