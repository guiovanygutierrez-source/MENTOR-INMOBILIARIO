const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('conserva los once MP4 y añade lectura, notas y subtítulos seleccionables', () => {
  const context = vm.createContext({
    window:{location:{hostname:'localhost'}},
    document:{addEventListener(){}},
    esc:String
  });
  vm.runInContext(fs.readFileSync('videos-modulos.js','utf8'),context);
  assert.equal(vm.runInContext('Object.values(LESSON_VIDEOS).flat().length',context),11);
  for(let i=1;i<=10;i++) {
    const markup=vm.runInContext(`lessonVideoCard(${i})`,context);
    assert.match(markup,/Ten en cuenta al ver el video/);
    assert.match(markup,/Leer en lugar de reproducir/);
    assert.match(markup,/Saltar a un capítulo/);
    assert.equal((markup.match(/Chequeo sin nota/g) || []).length,1);
    const tracks=[...markup.matchAll(/kind="captions" srclang="es"[^>]*src="([^"]+)"/g)];
    assert.equal(tracks.length,i===7?2:1);
    for(const [,track] of tracks) {
      const file=fs.readFileSync('public'+track.split('?')[0],'utf8');
      assert.match(file,/^WEBVTT\b/);
      assert.match(file,/reconocimiento automático/);
      const cues=[...file.matchAll(/(\d{2}:\d{2}:\d{2}\.\d{3}) --> (\d{2}:\d{2}:\d{2}\.\d{3})/g)];
      assert.ok(cues.length>=10);
      for(const [,from,to] of cues) assert.ok(from<to);
    }
  }
});
