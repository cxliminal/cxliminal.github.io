import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS, RADAR_AXES, SKILLS } from '../data/portfolioData';
import {
  filterProjects,
  filterSkills,
  getAdjacentProjectId,
  validateContactForm,
} from './portfolioLogic';

test('filterProjects filters by FDE category, search query, and linked project IDs', () => {
  assert.equal(filterProjects(PROJECTS, { category: 'all' }).length, PROJECTS.length);
  assert.equal(PROJECTS.length, 7);

  const agentAigc = filterProjects(PROJECTS, { category: 'agent-aigc' });
  assert.equal(agentAigc.length, 2);
  assert.ok(agentAigc.every((p) => p.category === 'agent-aigc'));

  const gameMatches = filterProjects(PROJECTS, {
    category: 'all',
    searchQuery: '小游戏',
  });
  assert.ok(gameMatches.length >= 1);
  assert.ok(gameMatches.some((p) => p.id === 'starfall-game'));

  const linkedMatches = filterProjects(PROJECTS, {
    category: 'all',
    projectIds: ['qingzhou-miniapp', 'starfall-game'],
  });
  assert.deepEqual(
    linkedMatches.map((p) => p.id),
    ['starfall-game', 'qingzhou-miniapp']
  );
});

test('filterSkills covers all 7 FDE disciplines and filters cleanly by domain', () => {
  assert.equal(RADAR_AXES.length, 7);
  assert.equal(filterSkills(SKILLS, 'all').length, 7);

  const gameSkills = filterSkills(SKILLS, 'game-dev');
  assert.equal(gameSkills.length, 1);
  assert.equal(gameSkills[0].id, 'skill-game');

  const agentSkills = filterSkills(SKILLS, 'agent-aigc');
  assert.equal(agentSkills.length, 2);
});

test('getAdjacentProjectId wraps smoothly at list boundaries', () => {
  const firstId = PROJECTS[0].id;
  const lastId = PROJECTS[PROJECTS.length - 1].id;

  assert.equal(getAdjacentProjectId(PROJECTS, firstId, 'prev'), lastId);
  assert.equal(getAdjacentProjectId(PROJECTS, lastId, 'next'), firstId);
  assert.equal(getAdjacentProjectId(PROJECTS, firstId, 'next'), PROJECTS[1].id);
  assert.equal(getAdjacentProjectId([], 'missing', 'next'), null);
});

test('validateContactForm enforces all required fields and email format', () => {
  const emptyResult = validateContactForm({
    name: '',
    email: '',
    projectType: '',
    message: '',
  });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.projectType);
  assert.ok(emptyResult.errors.message);

  const badEmailResult = validateContactForm({
    name: '陈默',
    email: 'invalid-email',
    projectType: 'AI Agent 智能体定制与一线部署',
    message: '需要定制企业级多 Agent 智能体与小程序端集成，预计周期 6 周。',
  });
  assert.equal(badEmailResult.valid, false);
  assert.ok(badEmailResult.errors.email);

  const validResult = validateContactForm({
    name: '陈默',
    email: 'chenmo@studio.io',
    projectType: 'AI Agent 智能体定制与一线部署',
    message: '需要定制企业级多 Agent 智能体与小程序端集成，预计周期 6 周。',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});
});
