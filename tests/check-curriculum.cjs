const assert=require('node:assert/strict');
global.window={};
require('../docs/course.js');
require('../docs/deepen.js');
const lessons=window.lessons;
assert.equal(lessons.length,30);
assert.equal(window.deepLessons.length,30);
assert.equal(lessons.reduce((n,l)=>n+l.quiz.length,0),184);
for (const [i,l] of lessons.entries()){
 const d=l.deep, label='lesson '+(i+1);
 assert.ok(d.goals.length>=3,label+' learning goals');
 assert.ok(d.deep.length>=4,label+' technical explanations');
 assert.ok(d.visual.length>=5,label+' flow diagram');
 assert.ok(d.compare.length>=5&&d.compare.slice(2).every(row=>row.includes('｜')),label+' comparison');
 assert.ok(d.worked[1].length>=4,label+' worked case');
 assert.equal(d.steps.length,4,label+' guided practice');
 assert.ok(d.prompt.length>20&&d.expected.length>20,label+' prompt and expected result');
 assert.ok(d.recall.length>=3,label+' recap');
 assert.ok(d.sources.length>=1&&d.sources.every(s=>Array.isArray(s)&&s.length===2&&s[1].startsWith('https://')),label+' references');
 assert.ok(l.quiz.length>=6,label+' quiz');
 assert.ok(l.quiz.every(q=>q.q&&q.o.length>=2&&Number.isInteger(q.a)&&q.a>=0&&q.a<q.o.length&&q.e),label+' quiz answers');
 assert.equal(new Set(l.quiz.map(q=>q.q)).size,l.quiz.length,label+' unique questions');
}
console.log('PASS: 30 deep lessons, 184 questions, all required learning components and answer keys.');
