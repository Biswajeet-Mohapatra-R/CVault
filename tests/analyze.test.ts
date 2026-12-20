import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze,findSkills,populatedSections,career} from '../lib/analyze.ts';
test('empty sections do not count as populated',()=>{assert.deepEqual(populatedSections('Summary\nDeveloper building tools\nEducation\nSkills\nPython, SQL\nExperience\nProjects\n'),['Summary','Skills']);});
test('skill aliases match without confusing Java and JavaScript',()=>{const s=findSkills('JS, ReactJS, Amazon Web Services, C++');assert.ok(s.includes('JavaScript'));assert.ok(s.includes('React'));assert.ok(s.includes('AWS'));assert.ok(s.includes('C++'));assert.ok(!s.includes('Java'));assert.ok(!s.includes('C'));});
test('matching skills and missing skills are correctly reported',()=>{const a=analyze('Skills\nPython, React, SQL\nEducation\nB.Tech\nProjects\nBuilt a web app','Python React SQL Docker AWS');assert.deepEqual(a.missing,['AWS','Docker']);assert.equal(a.skillMatch,60);assert.ok(a.score>=0&&a.score<=100);assert.ok(a.structure<100);});
test('resume without job description reports null comparison metrics',()=>{const a=analyze('Summary\nA student interested in software engineering\nSkills\nPython, Git','');assert.equal(a.hasJob,false);assert.equal(a.skillMatch,null);assert.equal(a.similarity,null);assert.equal(a.keyword,null);});
test('TF-IDF direct match exceeds unrelated overlap',()=>{const text='Python React Git SQL Docker';assert.ok(analyze(text,text).similarity!>analyze(text,'marketing graphic design communication').similarity!);});
test('career suggestions are sorted and bounded',()=>{const roles=career('Python, SQL, Excel, Pandas, Statistics');assert.equal(roles[0].name,'Data Analyst');assert.ok(roles.every(r=>r.match>=0&&r.match<=100));});
